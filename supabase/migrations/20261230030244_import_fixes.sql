-- Import fixes: rows with only a first or last name (or a short phone number) no longer
-- add the same person again, and "do not contact", refunded and thanked carry over, so the
-- admin's own exports can be imported back.

/** Last 10 digits, so (330) 555-0100 and +1 330 555 0100 match. Null if there are none. */
create or replace function private.phone_key(t text) returns text
language sql immutable set search_path = '' as $$
  select nullif(right(regexp_replace(t, '[^0-9]', '', 'g'), 10), '');
$$;

/**
 * Finds the person a row describes. Same email and first name, or the same phone and
 * name, or the same name and street address. Couples often share an email or a
 * phone, so neither is enough alone, unless one side has no first name to compare.
 */
create or replace function private.find_contact(r jsonb) returns uuid
language sql stable security invoker set search_path = '' as $$
  with q as (
    select lower(btrim(coalesce(r ->> 'first_name', ''))) as first,
           lower(btrim(coalesce(r ->> 'last_name', ''))) as last,
           lower(nullif(btrim(r ->> 'email'), '')) as email,
           private.phone_key(r ->> 'phone') as phone,
           lower(nullif(btrim(r ->> 'address'), '')) as address
  )
  select c.id
  from public.contacts c, q
  where (lower(c.email) = q.email and (q.first = '' or c.first_name = '' or lower(c.first_name) = q.first))
     or (private.phone_key(c.phone) = q.phone and lower(c.last_name) = q.last
         and (q.first = '' or c.first_name = '' or lower(c.first_name) = q.first))
     or ((q.first <> '' or q.last <> '') and lower(c.first_name) = q.first and lower(c.last_name) = q.last
         and (lower(c.address) = q.address
              -- A bare name matches only if it has nothing that says it's someone else.
              or (q.email is null and q.phone is null and q.address is null)))
  order by (lower(c.email) = q.email) desc nulls last, c.created_at
  limit 1;
$$;

/**
 * Adds one person from an import. Someone already here only gets blanks filled in and
 * tags added. "Do not contact" can be turned on by an import, never off.
 */
create or replace function private.save_contact(r jsonb, src text, out contact_id uuid, out was_new boolean)
language plpgsql security invoker set search_path = '' as $$
declare
  f text := left(btrim(coalesce(r ->> 'first_name', '')), 100);
  l text := left(btrim(coalesce(r ->> 'last_name', '')), 100);
  new_tags text[] := private.json_tags(r);
  no_contact boolean := coalesce((r ->> 'do_not_contact')::boolean, false);
begin
  contact_id := private.find_contact(r);
  was_new := contact_id is null;
  if was_new then
    insert into public.contacts (first_name, last_name, email, phone, address, city, state, zip, occupation, employer, support, tags, do_not_contact, source)
    values (f, l,
            nullif(btrim(r ->> 'email'), ''), nullif(btrim(r ->> 'phone'), ''), nullif(btrim(r ->> 'address'), ''),
            nullif(btrim(r ->> 'city'), ''), nullif(btrim(r ->> 'state'), ''), nullif(btrim(r ->> 'zip'), ''),
            nullif(btrim(r ->> 'occupation'), ''), nullif(btrim(r ->> 'employer'), ''),
            nullif(r ->> 'support', ''), new_tags, no_contact, src)
    returning id into contact_id;
  else
    update public.contacts c set
      first_name = coalesce(nullif(c.first_name, ''), f),
      last_name = coalesce(nullif(c.last_name, ''), l),
      email = coalesce(c.email, nullif(btrim(r ->> 'email'), '')),
      phone = coalesce(c.phone, nullif(btrim(r ->> 'phone'), '')),
      address = coalesce(c.address, nullif(btrim(r ->> 'address'), '')),
      city = coalesce(c.city, nullif(btrim(r ->> 'city'), '')),
      state = coalesce(c.state, nullif(btrim(r ->> 'state'), '')),
      zip = coalesce(c.zip, nullif(btrim(r ->> 'zip'), '')),
      occupation = coalesce(c.occupation, nullif(btrim(r ->> 'occupation'), '')),
      employer = coalesce(c.employer, nullif(btrim(r ->> 'employer'), '')),
      support = coalesce(c.support, nullif(r ->> 'support', '')),
      tags = c.tags || array(select t from unnest(new_tags) t where t <> all (c.tags)),
      do_not_contact = c.do_not_contact or no_contact
    where c.id = contact_id;
  end if;
end;
$$;

/** Imports donations, adding the donor as a contact if they're new. Skips gifts already here. */
create or replace function public.import_donations(rows jsonb) returns json
language plpgsql security invoker set search_path = '' as $$
declare
  r jsonb;
  saved record;
  added int := 0;
  skipped int := 0;
  people int := 0;
  receipt text;
  how text;
  gift int;
  given date;
  found_id uuid;
begin
  for r in select * from jsonb_array_elements(rows) loop
    receipt := nullif(btrim(r ->> 'external_id'), '');
    how := coalesce(nullif(r ->> 'method', ''), 'ActBlue');
    gift := (r ->> 'amount_cents')::int;
    given := (r ->> 'donated_on')::date;

    if receipt is not null and exists (select 1 from public.donations where external_id = receipt) then
      skipped := skipped + 1;
      continue;
    end if;

    select * into saved from private.save_contact(r, how);
    if saved.was_new then people := people + 1; end if;

    -- Without a receipt ID, the same person giving the same amount the same day is the same gift.
    -- With one, a matching gift typed in by hand picks up the receipt instead of doubling.
    select id into found_id from public.donations d
      where d.contact_id = saved.contact_id and d.amount_cents = gift and d.donated_on = given and d.method = how
        and (receipt is null or d.external_id is null)
      limit 1;
    if found_id is not null then
      if receipt is not null then
        update public.donations set external_id = receipt where id = found_id;
      end if;
      skipped := skipped + 1;
      continue;
    end if;

    insert into public.donations (contact_id, amount_cents, donated_on, method, external_id, recurring, refunded, thanked_at, note)
    values (saved.contact_id, gift, given, how, receipt, coalesce((r ->> 'recurring')::boolean, false),
            coalesce((r ->> 'refunded')::boolean, false), (r ->> 'thanked_at')::timestamptz, nullif(btrim(r ->> 'note'), ''));
    added := added + 1;
  end loop;
  return json_build_object('added', added, 'skipped', skipped, 'people', people);
end;
$$;
