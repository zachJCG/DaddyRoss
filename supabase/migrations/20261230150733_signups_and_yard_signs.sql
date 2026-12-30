-- Signups and yard signs get their own pages, where Ross can also add a sign request
-- by hand. File imports are gone: everything is entered in the admin.

-- ---------------------------------------------------------------------------
-- No more imports
-- ---------------------------------------------------------------------------

drop function public.import_contacts(jsonb, text);
drop function public.import_donations(jsonb);

-- Only ActBlue's file filled these in.
alter table public.donations drop column external_id, drop column recurring;
alter table public.contact_notes alter column author set default (auth.jwt() ->> 'email');

/**
 * Adds a gift by typing who it's from. Finds them in contacts, or adds them. The same
 * person giving the same amount the same way on the same day is the same gift.
 */
create function public.add_donation(gift jsonb) returns json
language plpgsql security invoker set search_path = '' as $$
declare
  saved record;
  cents int := (gift ->> 'amount_cents')::int;
  given date := (gift ->> 'donated_on')::date;
  how text := gift ->> 'method';
begin
  select * into saved from private.save_contact(gift, 'Donation');
  if exists (
    select 1 from public.donations d
    where d.contact_id = saved.contact_id and d.amount_cents = cents and d.donated_on = given and d.method = how
  ) then
    return json_build_object('added', false, 'new_contact', saved.was_new);
  end if;
  insert into public.donations (contact_id, amount_cents, donated_on, method, note)
  values (saved.contact_id, cents, given, how, nullif(btrim(gift ->> 'note'), ''));
  return json_build_object('added', true, 'new_contact', saved.was_new);
end;
$$;
revoke all on function public.add_donation(jsonb) from public, anon;
grant execute on function public.add_donation(jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Signups and yard signs
-- ---------------------------------------------------------------------------

-- A yard sign request goes: asked for, delivered (handled_at), picked up.
alter table public.signups
  add column signs smallint not null default 1 check (signs between 1 and 100),
  add column picked_up_at timestamptz,
  -- Who typed it in. Null when it came from the website; the form isn't allowed to set it.
  add column added_by text default (auth.jwt() ->> 'email') check (length(added_by) <= 200),
  add constraint signups_picked_up_after_delivery check (picked_up_at is null or handled_at is not null),
  drop constraint signups_first_name_check,
  drop constraint signups_last_name_check,
  drop constraint signups_check,
  add constraint signups_first_name_check check (length(first_name) <= 100),
  add constraint signups_last_name_check check (length(last_name) <= 100),
  -- Someone Ross met at the door might only have a first name.
  add constraint signups_website_complete check (
    added_by is not null
    or (btrim(first_name) <> '' and btrim(last_name) <> '' and (email is not null or phone is not null))
  ),
  -- Deleting a person deletes what they sent, so a request to be forgotten is one step.
  drop constraint signups_contact_id_fkey,
  add constraint signups_contact_id_fkey foreign key (contact_id) references public.contacts on delete cascade;

/**
 * Links each signup to a person. Runs with full rights because the website form
 * itself has none. Someone already in contacts only gets a tag when a stranger signs
 * them up: what was typed is shown with the signup and never changes their details.
 * When an admin types it, blanks in their details get filled in too.
 */
create or replace function private.link_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  r jsonb := to_jsonb(new);
  tag text := case new.type when 'volunteer' then 'Volunteer' when 'yard-sign' then 'Yard Sign'
                            when 'host' then 'Host' else 'Updates' end;
begin
  if new.contact_id is null and new.added_by is null then
    new.contact_id := private.find_contact(r);
  end if;
  if new.contact_id is null then
    select s.contact_id into new.contact_id
      from private.save_contact(r || jsonb_build_object('tags', jsonb_build_array(tag)),
                                case when new.added_by is null then 'Website' else 'Yard sign request' end) s;
  else
    update public.contacts set
      tags = case when tag = any (tags) then tags else tags || tag end,
      address = coalesce(address, case when new.added_by is not null then new.address end)
    where id = new.contact_id;
  end if;
  return new;
end;
$$;

/** The numbers on the admin overview. Zeros for anyone who isn't an admin. */
create or replace function public.admin_totals() returns json
language sql stable security invoker set search_path = '' as $$
  select json_build_object(
    'contacts', (select count(*) from public.contacts),
    'raised_cents', (select coalesce(sum(amount_cents), 0) from public.donations where not refunded),
    'donors', (select count(distinct contact_id) from public.donations where not refunded),
    'unthanked', (select count(*) from public.donations where not refunded and thanked_at is null),
    'open_tasks', (select count(*) from public.tasks t join public.board_columns b on b.id = t.column_id where not b.is_done),
    'new_signups', (select count(*) from public.signups where type <> 'yard-sign' and handled_at is null),
    'signs_to_deliver', (select coalesce(sum(signs), 0) from public.signups where type = 'yard-sign' and handled_at is null),
    'signs_out', (select coalesce(sum(signs), 0) from public.signups
                  where type = 'yard-sign' and handled_at is not null and picked_up_at is null)
  );
$$;
