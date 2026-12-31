-- Core: spaces, people, invites, files and activity, plus the helpers every
-- module uses. Read supabase/README.md before adding a table.

-- Not exposed by the API. Holds helpers only, never data.
create schema private;
grant usage on schema private to authenticated, service_role;

-- New tables are closed until private.setup_table() opens them.
alter default privileges in schema public revoke all on tables from anon, authenticated;

create type public.space_kind as enum ('home', 'company');
create type public.person_role as enum ('owner', 'adult', 'child', 'accountant');
create type public.visibility as enum ('space', 'private');

create function private.is_time_zone(name text) returns boolean
language plpgsql immutable set search_path = '' as $$
begin
  -- Named zones only. A fixed offset such as "UTC+3" ignores clock changes.
  if name <> 'UTC' and name !~ '^[A-Za-z_]+/[A-Za-z_/+0-9-]+$' then
    return false;
  end if;
  perform timestamptz '2026-01-01 00:00Z' at time zone name;
  return true;
exception when invalid_parameter_value then
  return false;
end $$;

---------------------------------------------------------------- tables

create table public.spaces (
  id uuid primary key default gen_random_uuid(),
  kind public.space_kind not null default 'home',
  name text not null check (length(trim(name)) between 1 and 100),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  time_zone text not null check (private.is_time_zone(time_zone)),
  plan text not null default 'free',
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
comment on column public.spaces.plan is 'What the space pays for. Written by the server only.';

create table public.people (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  user_id uuid references auth.users on delete set null,
  role public.person_role not null,
  name text not null check (length(trim(name)) between 1 and 100),
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (space_id, id)
);
comment on column public.people.user_id is
  'The login, if this person has one. Set only by create_space and accept_invite.';
create unique index people_one_login_per_space on public.people (user_id, space_id)
  include (role) where deleted_at is null;

create table public.invites (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  person_id uuid not null,
  token_hash bytea not null unique,
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  foreign key (space_id, person_id) references public.people (space_id, id) on delete cascade
);
create index on public.invites (space_id, person_id);

create table public.files (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  name text not null check (length(name) between 1 and 255),
  mime_type text not null check (
    mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf')),
  size_bytes bigint not null check (size_bytes between 1 and 20971520),
  path text not null generated always as (space_id::text || '/' || id::text) stored unique,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (space_id, id)
);
comment on table public.files is
  'Has no visibility of its own: a file is seen by its uploader and by whoever can see a record that uses it.';

create table public.activity (
  id bigint generated always as identity primary key,
  space_id uuid not null references public.spaces on delete cascade,
  table_name text not null,
  record_id uuid not null,
  action text not null check (action in ('insert', 'update', 'delete', 'restore')),
  changed text[] not null default '{}',
  action_id uuid,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default clock_timestamp()
);
comment on table public.activity is
  'Who changed what. Holds column names, never values. Written by triggers only.';
comment on column public.activity.action_id is 'The x-action-id header of the request.';
create index on public.activity (space_id, created_at desc);
create index on public.activity (table_name, record_id);

---------------------------------------------------------------- helpers

create type private.area as enum ('core', 'money', 'documents', 'calendar', 'shopping');
create type private.action as enum ('read', 'write', 'tick', 'manage');

-- THE membership check, and the only place that says what each role may do.
-- Every access rule uses it, always written as
--   space_id = any (array(select private.my_space_ids('money', 'read')))
-- so Postgres runs it once per query, not once per row, and can use the space_id index.
-- "in (select ...)" looks the same but reads every home's rows when rules are nested.
create function private.my_space_ids(area private.area, action private.action)
returns setof uuid
language sql stable security definer set search_path = '' as $$
  select p.space_id from public.people p
  where p.user_id = (select auth.uid()) and p.deleted_at is null
    and case p.role
      when 'owner' then true
      when 'adult' then action <> 'manage'
      when 'child' then (action = 'read' and area in ('core', 'calendar', 'shopping'))
        or (action = 'tick' and area = 'shopping')
      when 'accountant' then action = 'read' and area in ('core', 'money', 'documents')
    end
$$;

create function private.touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  -- Always moves forward, so "where updated_at = <what I last saw>" detects every change.
  new.updated_at := greatest(clock_timestamp(), old.updated_at + interval '1 microsecond');
  return new;
end $$;

create function private.log_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  now_row jsonb := to_jsonb(new);
  old_row jsonb;
  what text := 'insert';
  cols text[] := '{}';
  header text := nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-action-id';
begin
  -- Background work by the server is not somebody's change.
  if auth.uid() is null then
    return null;
  end if;
  if tg_op = 'UPDATE' then
    old_row := to_jsonb(old);
    select coalesce(array_agg(key order by key), '{}') into cols
    from jsonb_each(now_row)
    where key <> 'updated_at' and value is distinct from old_row -> key;
    if cols = '{}' then
      return null;
    end if;
    what := case
      when 'deleted_at' = any (cols) and old.deleted_at is null then 'delete'
      when 'deleted_at' = any (cols) and new.deleted_at is null then 'restore'
      else 'update' end;
  end if;
  insert into public.activity (space_id, table_name, record_id, action, changed, action_id)
  values (
    coalesce(now_row ->> 'space_id', now_row ->> 'id')::uuid,
    tg_table_name, new.id, what, cols,
    case when header ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then header::uuid end
  );
  return null;
end $$;

-- Call once for every new table, and again after adding a column. It turns on
-- access rules, gives signed-in people the columns they may write, and adds the
-- updated_at and activity triggers. Columns in server_columns can be read by the
-- app but written only by the server. Policies are still yours to write.
create function private.setup_table(tbl regclass, server_columns text[] default '{}')
returns void language plpgsql set search_path = '' as $$
declare
  fixed text[] := array['created_by', 'created_at', 'updated_at'] || server_columns;
  can_insert text;
  can_update text;
begin
  select
    string_agg(quote_ident(attname), ', ') filter (where attname <> 'deleted_at'),
    string_agg(quote_ident(attname), ', ') filter (where attname not in ('id', 'space_id'))
  into can_insert, can_update
  from pg_catalog.pg_attribute
  where attrelid = tbl and attnum > 0 and not attisdropped
    and attgenerated = '' and attname <> all (fixed);

  execute format('alter table %s enable row level security', tbl);
  execute format('revoke all on %s from anon, authenticated', tbl);
  execute format('grant select, update (%s) on %s to authenticated', can_update, tbl);
  if can_insert is not null then
    execute format('grant insert (%s) on %s to authenticated', can_insert, tbl);
  end if;
  execute format('grant all on %s to service_role', tbl);
  execute format('create or replace trigger touch before update on %s
    for each row execute function private.touch()', tbl);
  execute format('create or replace trigger log_activity after insert or update on %s
    for each row execute function private.log_activity()', tbl);
end $$;

-- Runs as the caller, so it answers "can I see this record right now?" with the
-- record's own access rules.
create function private.can_read_record(tbl text, record uuid) returns boolean
language plpgsql stable set search_path = '' as $$
declare
  found_it boolean;
begin
  execute format('select exists (select 1 from public.%I where id = $1)', tbl)
    into found_it using record;
  return found_it;
end $$;

-- For tables with a file_id. Seeing a record shows its file, so nobody may
-- attach a file they can't already see.
create function private.check_file_link() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.file_id is not null
    and (tg_op = 'INSERT' or new.file_id is distinct from old.file_id)
    and not exists (select 1 from public.files f where f.id = new.file_id) then
    raise exception 'file_not_found' using errcode = '42501';
  end if;
  return new;
end $$;

-- A space must always keep an owner who can sign in.
create function private.keep_an_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Account deletion runs on the server, which hands over or deletes the space itself.
  if auth.uid() is null
    or old.role <> 'owner' or old.user_id is null or old.deleted_at is not null
    or (new.role = 'owner' and new.user_id is not null and new.deleted_at is null) then
    return new;
  end if;
  -- The lock stops two owners from stepping down at the same moment.
  perform 1 from public.spaces where id = old.space_id for update;
  if not exists (
    select 1 from public.people
    where space_id = old.space_id and id <> old.id
      and role = 'owner' and user_id is not null and deleted_at is null
  ) then
    raise exception 'space_needs_an_owner' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger keep_an_owner before update on public.people
  for each row execute function private.keep_an_owner();

revoke execute on all functions in schema private from public;
grant execute on function private.my_space_ids, private.can_read_record, private.is_time_zone
  to authenticated, service_role;

---------------------------------------------------------------- access rules

select private.setup_table('public.spaces', '{id,kind,plan}');
revoke insert on public.spaces from authenticated; -- create_space() is the way in
create policy "members read" on public.spaces for select to authenticated
  using (id = any (array(select private.my_space_ids('core', 'read'))));
create policy "owners change" on public.spaces for update to authenticated
  using (id = any (array(select private.my_space_ids('core', 'manage'))))
  with check (id = any (array(select private.my_space_ids('core', 'manage'))));

select private.setup_table('public.people', '{user_id}');
create policy "members read" on public.people for select to authenticated
  using (space_id = any (array(select private.my_space_ids('core', 'read'))));
create policy "adults add, only owners add owners and accountants" on public.people
  for insert to authenticated
  with check (
    space_id = any (array(select private.my_space_ids('core', 'write')))
    and (role in ('adult', 'child')
      or space_id = any (array(select private.my_space_ids('core', 'manage'))))
  );
create policy "owners change" on public.people for update to authenticated
  using (space_id = any (array(select private.my_space_ids('core', 'manage'))))
  with check (space_id = any (array(select private.my_space_ids('core', 'manage'))));

select private.setup_table('public.invites',
  '{id,space_id,person_id,token_hash,expires_at,accepted_at}');
create policy "owners read" on public.invites for select to authenticated
  using (space_id = any (array(select private.my_space_ids('core', 'manage'))));
create policy "owners cancel" on public.invites for update to authenticated
  using (space_id = any (array(select private.my_space_ids('core', 'manage'))))
  with check (space_id = any (array(select private.my_space_ids('core', 'manage'))));

-- The rule that limits files to people who can see a record using them is in
-- 20261231090800_files_access.sql, because it needs the module tables.
select private.setup_table('public.files');
revoke update on public.files from authenticated;
grant update (name, deleted_at) on public.files to authenticated;
create policy "members read" on public.files for select to authenticated
  using (space_id = any (array(select private.my_space_ids('core', 'read'))));
create policy "adults add" on public.files for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('core', 'write'))));
create policy "adults change" on public.files for update to authenticated
  using (space_id = any (array(select private.my_space_ids('core', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('core', 'write'))));

alter table public.activity enable row level security;
revoke all on public.activity from anon, authenticated;
grant select on public.activity to authenticated;
grant all on public.activity to service_role;
create policy "whoever can read the record" on public.activity for select to authenticated
  using (
    space_id = any (array(select private.my_space_ids('core', 'read')))
    and private.can_read_record(table_name, record_id)
  );

---------------------------------------------------------------- functions the app calls

-- The phone makes both ids, so sending this twice creates one space.
create function public.create_space(
  id uuid, person_id uuid, name text, person_name text, currency text, time_zone text,
  kind public.space_kind default 'home'
) returns public.spaces
language plpgsql security definer set search_path = '' as $$
declare
  result public.spaces;
begin
  if auth.uid() is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  insert into public.spaces (id, kind, name, currency, time_zone)
  values (create_space.id, create_space.kind, create_space.name,
    create_space.currency, create_space.time_zone)
  on conflict do nothing returning * into result;
  if not found then
    select * into result from public.spaces s
    where s.id = create_space.id and s.created_by = auth.uid();
    if not found then
      raise exception 'id_taken' using errcode = '23505';
    end if;
    return result;
  end if;
  insert into public.people (id, space_id, user_id, role, name)
  values (create_space.person_id, result.id, auth.uid(), 'owner', create_space.person_name);
  return result;
end $$;

-- Returns the secret for the link. Only its hash is stored, so it can't be shown again.
create function public.create_invite(person_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  person public.people;
  token text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  select p.* into person from public.people p
  where p.id = create_invite.person_id and p.deleted_at is null
    and p.space_id = any (array(select private.my_space_ids('core', 'manage')));
  if not found then
    raise exception 'person_not_found' using errcode = '42501';
  end if;
  if person.user_id is not null then
    raise exception 'person_has_login' using errcode = 'P0001';
  end if;
  -- Child and accountant logins are designed and tested, but not switched on yet.
  if person.role not in ('owner', 'adult') then
    raise exception 'role_cannot_sign_in_yet' using errcode = 'P0001';
  end if;
  if (select count(*) from public.invites i
      where i.space_id = person.space_id and i.created_at > now() - interval '1 day') >= 20 then
    raise exception 'too_many_invites' using errcode = 'P0001';
  end if;
  -- A new link replaces the person's older ones.
  update public.invites i set deleted_at = now()
  where i.space_id = person.space_id and i.person_id = person.id
    and i.accepted_at is null and i.deleted_at is null;
  insert into public.invites (space_id, person_id, token_hash)
  values (person.space_id, person.id, sha256(convert_to(token, 'UTF8')));
  return token;
end $$;

create function public.accept_invite(token text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  invite public.invites;
begin
  if auth.uid() is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  select i.* into invite from public.invites i
  where i.token_hash = sha256(convert_to(accept_invite.token, 'UTF8'))
    and i.accepted_at is null and i.deleted_at is null and i.expires_at > now()
  for update;
  if not found then
    raise exception 'invite_invalid' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.people p where p.space_id = invite.space_id
      and p.user_id = auth.uid() and p.deleted_at is null) then
    raise exception 'already_a_member' using errcode = 'P0001';
  end if;
  update public.people p set user_id = auth.uid()
  where p.id = invite.person_id and p.user_id is null and p.deleted_at is null
    and p.role in ('owner', 'adult')
    and exists (select 1 from public.spaces s where s.id = p.space_id and s.deleted_at is null);
  if not found then
    raise exception 'invite_invalid' using errcode = 'P0001';
  end if;
  update public.invites i set accepted_at = now() where i.id = invite.id;
  return invite.space_id;
end $$;

create function public.leave_space(space_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.people p set deleted_at = now()
  where p.space_id = leave_space.space_id and p.user_id = auth.uid() and p.deleted_at is null
$$;

revoke execute on function public.create_space, public.create_invite,
  public.accept_invite, public.leave_space from public, anon;
grant execute on function public.create_space, public.create_invite,
  public.accept_invite, public.leave_space to authenticated;
