-- Campaign admin: contacts, donations, notes, a task board and website signups.
--
-- Who gets in: only people in private.admins, matched to a confirmed login. The
-- list isn't reachable through the API and isn't seeded here, because this repo is
-- public. See supabase/README.md.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------

create table private.admins (
  email text primary key check (email = lower(btrim(email)) and email like '%_@_%'),
  name text not null check (btrim(name) <> ''),
  created_at timestamptz not null default now()
);
alter table private.admins enable row level security;

-- Reads the live login, not the token, so removing someone takes effect right away.
create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from auth.users u
    join private.admins a on a.email = lower(u.email)
    where u.id = (select auth.uid())
      and u.email_confirmed_at is not null
      and u.deleted_at is null
      and (u.banned_until is null or u.banned_until < now())
  );
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

create function private.list_admins() returns table (email text, name text, is_me boolean)
language sql stable security definer set search_path = '' as $$
  select a.email, a.name,
         a.email = (select lower(u.email) from auth.users u where u.id = (select auth.uid()))
  from private.admins a
  where (select private.is_admin())
  order by a.created_at, a.name;
$$;
revoke all on function private.list_admins() from public, anon;
grant execute on function private.list_admins() to authenticated;

/** Everyone with admin access, or nothing if the caller isn't one of them. */
create function public.admins() returns table (email text, name text, is_me boolean)
language sql stable security invoker set search_path = '' as $$
  select * from private.list_admins();
$$;
revoke all on function public.admins() from public, anon;
grant execute on function public.admins() to authenticated;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  first_name text not null default '' check (length(first_name) <= 100),
  last_name text not null default '' check (length(last_name) <= 100),
  email text check (length(email) <= 200),
  phone text check (length(phone) <= 50),
  address text check (length(address) <= 300),
  city text check (length(city) <= 100),
  state text check (length(state) <= 50),
  zip text check (length(zip) <= 20),
  occupation text check (length(occupation) <= 200),
  employer text check (length(employer) <= 200),
  support text check (support in ('strong', 'leaning', 'undecided', 'opposed')),
  tags text[] not null default '{}',
  do_not_contact boolean not null default false,
  source text not null default 'Added by hand' check (length(source) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search text generated always as (
    lower(first_name || ' ' || last_name || ' ' || coalesce(email, '') || ' ' || coalesce(phone, '') || ' ' ||
          regexp_replace(coalesce(phone, ''), '[^0-9]', '', 'g') || ' ' || coalesce(address, '') || ' ' || coalesce(city, ''))
  ) stored,
  constraint contacts_not_blank check (
    first_name <> '' or last_name <> '' or email is not null or phone is not null
  )
);
create index contacts_email_idx on public.contacts (lower(email));
create index contacts_name_idx on public.contacts (lower(last_name), lower(first_name));
create index contacts_tags_idx on public.contacts using gin (tags);
create trigger contacts_touch before update on public.contacts
  for each row execute function private.touch_updated_at();

create table public.contact_notes (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts on delete cascade,
  kind text not null default 'note' check (kind in ('note', 'call', 'text', 'email', 'door', 'meeting')),
  body text not null check (btrim(body) <> '' and length(body) <= 5000),
  author text not null default coalesce(auth.jwt() ->> 'email', 'import'),
  created_at timestamptz not null default now()
);
create index contact_notes_contact_idx on public.contact_notes (contact_id, created_at desc);

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  -- A person with donations can't be deleted: the campaign has to keep the record.
  contact_id uuid not null references public.contacts on delete restrict,
  amount_cents integer not null check (amount_cents > 0),
  donated_on date not null,
  method text not null default 'ActBlue' check (method in ('ActBlue', 'Check', 'Cash', 'In-kind', 'Other')),
  -- ActBlue's receipt ID, so importing the same file twice adds nothing.
  external_id text unique check (length(external_id) <= 100),
  recurring boolean not null default false,
  refunded boolean not null default false,
  thanked_at timestamptz,
  note text check (length(note) <= 1000),
  created_at timestamptz not null default now()
);
create index donations_contact_idx on public.donations (contact_id);
create index donations_date_idx on public.donations (donated_on desc);

create table public.board_columns (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> '' and length(name) <= 60),
  position double precision not null,
  -- Cards here count as finished.
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  column_id uuid not null references public.board_columns on delete restrict,
  title text not null check (btrim(title) <> '' and length(title) <= 300),
  details text check (length(details) <= 20000),
  due_on date,
  assignee text check (length(assignee) <= 200),
  contact_id uuid references public.contacts on delete set null,
  position double precision not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tasks_column_idx on public.tasks (column_id, position);
create index tasks_contact_idx on public.tasks (contact_id);
create trigger tasks_touch before update on public.tasks
  for each row execute function private.touch_updated_at();

insert into public.board_columns (name, position, is_done) values
  ('To Do', 1, false), ('In Progress', 2, false), ('Waiting On', 3, false), ('Done', 4, true);

-- What people sent through the Get Involved form, exactly as they typed it.
create table public.signups (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('volunteer', 'yard-sign', 'host', 'updates')),
  first_name text not null check (btrim(first_name) <> '' and length(first_name) <= 80),
  last_name text not null check (btrim(last_name) <> '' and length(last_name) <= 80),
  email text check (length(email) <= 200),
  phone text check (length(phone) <= 50),
  address text check (length(address) <= 300),
  zip text check (length(zip) <= 10),
  message text check (length(message) <= 2000),
  contact_id uuid references public.contacts on delete set null,
  handled_at timestamptz,
  created_at timestamptz not null default now(),
  check (email is not null or phone is not null)
);
create index signups_open_idx on public.signups (created_at desc) where handled_at is null;
create index signups_contact_idx on public.signups (contact_id);

-- ---------------------------------------------------------------------------
-- Access: admins do everything; the website may only add a signup
-- ---------------------------------------------------------------------------

alter table public.contacts enable row level security;
alter table public.contact_notes enable row level security;
alter table public.donations enable row level security;
alter table public.board_columns enable row level security;
alter table public.tasks enable row level security;
alter table public.signups enable row level security;

revoke all on public.contacts, public.contact_notes, public.donations, public.board_columns, public.tasks, public.signups
  from anon, authenticated;
grant select, insert, update, delete
  on public.contacts, public.contact_notes, public.donations, public.board_columns, public.tasks, public.signups
  to authenticated;

create policy "Admins only" on public.contacts for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins only" on public.contact_notes for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins only" on public.donations for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins only" on public.board_columns for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins only" on public.tasks for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins only" on public.signups for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- The form can add a row and nothing else: it can't read one back, link it or mark it handled.
-- (contact_id isn't checked here because the signups_link trigger fills it in first.)
grant insert (type, first_name, last_name, email, phone, address, zip, message) on public.signups to anon;
create policy "Website form can add" on public.signups for insert to anon
  with check (handled_at is null);

-- ---------------------------------------------------------------------------
-- Totals per person
-- ---------------------------------------------------------------------------

create view public.contact_list with (security_invoker = true) as
select
  c.*,
  coalesce(d.total_cents, 0)::bigint as total_cents,
  coalesce(d.gifts, 0)::int as gifts,
  d.last_gift_on,
  coalesce(d.unthanked, 0)::int as unthanked
from public.contacts c
left join lateral (
  select sum(amount_cents) as total_cents, count(*) as gifts, max(donated_on) as last_gift_on,
         count(*) filter (where thanked_at is null) as unthanked
  from public.donations
  where contact_id = c.id and not refunded
) d on true;
revoke all on public.contact_list from anon, authenticated;
grant select on public.contact_list to authenticated;

/** The numbers on the admin overview. Zeros for anyone who isn't an admin. */
create function public.admin_totals() returns json
language sql stable security invoker set search_path = '' as $$
  select json_build_object(
    'contacts', (select count(*) from public.contacts),
    'raised_cents', (select coalesce(sum(amount_cents), 0) from public.donations where not refunded),
    'donors', (select count(distinct contact_id) from public.donations where not refunded),
    'unthanked', (select count(*) from public.donations where not refunded and thanked_at is null),
    'open_tasks', (select count(*) from public.tasks t join public.board_columns b on b.id = t.column_id where not b.is_done),
    'new_signups', (select count(*) from public.signups where handled_at is null)
  );
$$;
revoke all on function public.admin_totals() from public, anon;
grant execute on function public.admin_totals() to authenticated;

/** Every tag in use, most common first. */
create function public.contact_tags() returns table (tag text, uses bigint)
language sql stable security invoker set search_path = '' as $$
  select t, count(*) from public.contacts, unnest(tags) t group by t order by count(*) desc, t;
$$;
revoke all on function public.contact_tags() from public, anon;
grant execute on function public.contact_tags() to authenticated;

-- ---------------------------------------------------------------------------
-- Matching people, so a signup or an import doesn't create the same person twice
-- ---------------------------------------------------------------------------

/** Last 10 digits, so (330) 555-0100 and +1 330 555 0100 match. Null if there aren't 10. */
create function private.phone_key(t text) returns text
language sql immutable set search_path = '' as $$
  select case when length(regexp_replace(t, '[^0-9]', '', 'g')) >= 10
              then right(regexp_replace(t, '[^0-9]', '', 'g'), 10) end;
$$;

/**
 * Finds the person a row describes. Same email and first name, or the same phone and
 * name, or the same full name and street address. Couples often share an email or a
 * phone, so neither is enough alone, unless one side has no first name to compare.
 */
create function private.find_contact(r jsonb) returns uuid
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
     or (q.first <> '' and q.last <> '' and lower(c.first_name) = q.first and lower(c.last_name) = q.last
         and (lower(c.address) = q.address
              -- A bare name matches only if it has nothing that says it's someone else.
              or (q.email is null and q.phone is null and q.address is null)))
  order by (lower(c.email) = q.email) desc nulls last, c.created_at
  limit 1;
$$;

create function private.json_tags(r jsonb) returns text[]
language sql immutable set search_path = '' as $$
  select coalesce(array_agg(distinct left(btrim(t), 40)) filter (where btrim(t) <> ''), '{}')
  from jsonb_array_elements_text(case when jsonb_typeof(r -> 'tags') = 'array' then r -> 'tags' else '[]' end) t;
$$;

/** Adds one person from an import. Someone already here only gets blanks filled in and tags added. */
create function private.save_contact(r jsonb, src text, out contact_id uuid, out was_new boolean)
language plpgsql security invoker set search_path = '' as $$
declare
  f text := left(btrim(coalesce(r ->> 'first_name', '')), 100);
  l text := left(btrim(coalesce(r ->> 'last_name', '')), 100);
  new_tags text[] := private.json_tags(r);
begin
  contact_id := private.find_contact(r);
  was_new := contact_id is null;
  if was_new then
    insert into public.contacts (first_name, last_name, email, phone, address, city, state, zip, occupation, employer, support, tags, source)
    values (f, l,
            nullif(btrim(r ->> 'email'), ''), nullif(btrim(r ->> 'phone'), ''), nullif(btrim(r ->> 'address'), ''),
            nullif(btrim(r ->> 'city'), ''), nullif(btrim(r ->> 'state'), ''), nullif(btrim(r ->> 'zip'), ''),
            nullif(btrim(r ->> 'occupation'), ''), nullif(btrim(r ->> 'employer'), ''),
            nullif(r ->> 'support', ''), new_tags, src)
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
      tags = c.tags || array(select t from unnest(new_tags) t where t <> all (c.tags))
    where c.id = contact_id;
  end if;
end;
$$;

/** Imports people from a spreadsheet. A "note" is added to the person's history once. */
create function public.import_contacts(rows jsonb, src text default 'Spreadsheet') returns json
language plpgsql security invoker set search_path = '' as $$
declare
  r jsonb;
  saved record;
  note_body text;
  added int := 0;
  matched int := 0;
begin
  for r in select * from jsonb_array_elements(rows) loop
    select * into saved from private.save_contact(r, src);
    if saved.was_new then added := added + 1; else matched := matched + 1; end if;
    note_body := left(nullif(btrim(r ->> 'note'), ''), 5000);
    if note_body is not null and not exists (
      select 1 from public.contact_notes n where n.contact_id = saved.contact_id and n.body = note_body
    ) then
      insert into public.contact_notes (contact_id, body) values (saved.contact_id, note_body);
    end if;
  end loop;
  return json_build_object('added', added, 'matched', matched);
end;
$$;

/** Imports donations, adding the donor as a contact if they're new. Skips gifts already here. */
create function public.import_donations(rows jsonb) returns json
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

    insert into public.donations (contact_id, amount_cents, donated_on, method, external_id, recurring, note)
    values (saved.contact_id, gift, given, how, receipt, coalesce((r ->> 'recurring')::boolean, false), nullif(btrim(r ->> 'note'), ''));
    added := added + 1;
  end loop;
  return json_build_object('added', added, 'skipped', skipped, 'people', people);
end;
$$;

revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;
revoke all on function public.import_contacts(jsonb, text), public.import_donations(jsonb) from public, anon;
grant execute on function public.import_contacts(jsonb, text), public.import_donations(jsonb) to authenticated;

/**
 * Links each website signup to a person. Runs with full rights because the form
 * itself has none. Someone already in contacts only gets a tag: what a stranger
 * typed never changes their details, it's just shown with the signup.
 */
create function private.link_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  r jsonb := to_jsonb(new) - 'id';
  tag text := case new.type when 'volunteer' then 'Volunteer' when 'yard-sign' then 'Yard Sign'
                            when 'host' then 'Host' else 'Updates' end;
begin
  new.contact_id := private.find_contact(r);
  if new.contact_id is null then
    select s.contact_id into new.contact_id
      from private.save_contact(r || jsonb_build_object('tags', jsonb_build_array(tag)), 'Website') s;
  else
    update public.contacts set tags = tags || tag where id = new.contact_id and tag <> all (tags);
  end if;
  return new;
end;
$$;
revoke all on function private.link_signup() from public, anon, authenticated;
create trigger signups_link before insert on public.signups
  for each row execute function private.link_signup();
