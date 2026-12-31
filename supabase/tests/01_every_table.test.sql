-- Every table against every role: read, add and change, on shared and private records.
-- To cover a new table, add its records to "records" and one line to "expected".
begin;
\ir fixtures.psql
select no_plan();

-- One record that everyone in the home may know about, and one private to the owner.
-- "Private" for a detail row means that it hangs on a private record.
create table tests.records (tbl text, kind text, body jsonb, n serial);
insert into tests.records (tbl, kind, body) values
  ('spaces', 'space', '{}'),
  ('people', 'space', '{"role":"child","name":"Grandchild"}'),
  ('invites', 'space', jsonb_build_object('person_id', tests.id('people space'),
    'token_hash', '\x01', 'expires_at', now() + interval '1 day')),
  ('files', 'space', '{"name":"rent.pdf","mime_type":"application/pdf","size_bytes":1}'),
  ('files', 'private', '{"name":"salary.pdf","mime_type":"application/pdf","size_bytes":1}'),
  ('categories', 'space', '{"name":"Housing","direction":"out"}'),
  ('bills', 'space', '{"title":"Rent","direction":"out","currency":"TRY","starts_on":"2026-01-31","repeat_unit":"month","repeat_every":1}'),
  ('bills', 'private', '{"title":"Salary","direction":"in","currency":"TRY","starts_on":"2026-01-31","repeat_unit":"month","repeat_every":1}'),
  ('bill_changes', 'space', jsonb_build_object('bill_id', tests.id('bills space'), 'original_on', '2026-02-28', 'skipped', true)),
  ('bill_changes', 'private', jsonb_build_object('bill_id', tests.id('bills private'), 'original_on', '2026-02-28', 'skipped', true)),
  ('entries', 'space', jsonb_build_object('title', 'Rent', 'direction', 'out', 'amount_minor', 100, 'currency', 'TRY', 'occurred_on', '2026-01-31',
    'file_id', tests.id('files space'))),
  ('entries', 'private', jsonb_build_object('title', 'Salary', 'direction', 'in', 'amount_minor', 100, 'currency', 'TRY', 'occurred_on', '2026-01-31',
    'file_id', tests.id('files private'))),
  ('documents', 'space', '{"title":"Lease","type":"contract"}'),
  ('documents', 'private', '{"title":"Payslip","type":"other"}'),
  ('events', 'space', '{"title":"Dentist","kind":"appointment","starts_on":"2026-01-10","repeat_every":1}'),
  ('events', 'private', '{"title":"Surprise","kind":"other","starts_on":"2026-01-10","repeat_every":1}'),
  ('event_changes', 'space', jsonb_build_object('event_id', tests.id('events space'), 'original_on', '2026-01-10', 'skipped', true)),
  ('event_changes', 'private', jsonb_build_object('event_id', tests.id('events private'), 'original_on', '2026-01-10', 'skipped', true)),
  ('checklist_items', 'space', jsonb_build_object('event_id', tests.id('events space'), 'title', 'ID card', 'position', 0)),
  ('checklist_items', 'private', jsonb_build_object('event_id', tests.id('events private'), 'title', 'Gift', 'position', 0)),
  ('reminders', 'space', jsonb_build_object('event_id', tests.id('events space'), 'person_id', tests.id('person adult'), 'minutes_before', 60)),
  ('reminders', 'private', jsonb_build_object('bill_id', tests.id('bills private'), 'person_id', tests.id('person owner'), 'minutes_before', 60)),
  ('lists', 'space', '{"name":"Groceries"}'),
  ('lists', 'private', '{"name":"Presents"}'),
  ('list_items', 'space', jsonb_build_object('list_id', tests.id('lists space'), 'name', 'Milk', 'position', 0)),
  ('list_items', 'private', jsonb_build_object('list_id', tests.id('lists private'), 'name', 'Watch', 'position', 0)),
  ('scans', 'space', '{"kind":"receipt"}'),
  ('scans', 'private', '{"kind":"receipt"}'),
  ('purchases', 'space', jsonb_build_object('scan_id', tests.id('scans space'), 'name', 'Milk', 'quantity', 1, 'total_minor', 100, 'currency', 'TRY', 'bought_on', '2026-01-10')),
  ('purchases', 'private', jsonb_build_object('scan_id', tests.id('scans private'), 'name', 'Watch', 'quantity', 1, 'total_minor', 100, 'currency', 'TRY', 'bought_on', '2026-01-10'));

-- Who may do what with records of the space.
--   r = read, a = add, c = change (which includes deleting, a change of deleted_at).
-- Private records: the owner, who made them, keeps their rights and nobody else has any.
create table tests.expected (tbl text primary key, owner text, adult text, child text, accountant text);
insert into tests.expected values
  ('spaces',          'rc',  'r',   'r', 'r'),
  ('people',          'rac', 'ra',  'r', 'r'),
  ('invites',         'rc',  '',    '',  ''),
  ('files',           'rac', 'rac', '',  'r'), -- the file of a shared entry
  ('activity',        'r',   'r',   'r', 'r'), -- each sees what they can see: 02_privacy
  ('categories',      'rac', 'rac', '',  'r'),
  ('bills',           'rac', 'rac', '',  'r'),
  ('bill_changes',    'rac', 'rac', '',  'r'),
  ('entries',         'rac', 'rac', '',  'r'),
  ('documents',       'rac', 'rac', '',  'r'),
  ('events',          'rac', 'rac', 'r', ''),
  ('event_changes',   'rac', 'rac', 'r', ''),
  ('checklist_items', 'rac', 'rac', 'r', ''),
  ('reminders',       'rac', 'rac', 'r', ''),
  ('lists',           'rac', 'rac', 'r', ''),
  ('list_items',      'rac', 'rac', 'r', ''),
  ('scans',           'rac', 'rac', '',  'r'),
  ('purchases',       'rac', 'rac', '',  'r');

-- A record with its own visibility is private by itself. A detail row follows its parent.
create view tests.own_visibility as
  select table_name::text as tbl from information_schema.columns
  where table_schema = 'public' and column_name = 'visibility'
  union all select 'files'; -- follows the records that use it, and starts out private

update tests.records r set body = body
  || jsonb_build_object('id', tests.id(tbl || ' ' || kind), 'space_id', tests.id('home'))
  || case when tbl in (select tbl from tests.own_visibility) and tbl <> 'files'
    then jsonb_build_object('visibility', kind) else '{}' end;

create function tests.add(tbl text, body jsonb) returns void language plpgsql as $$
begin
  execute (
    select format('insert into public.%1$I (%2$s) select %2$s from jsonb_populate_record(null::public.%1$I, $1)',
      tbl, string_agg(quote_ident(k), ', '))
    from jsonb_object_keys(body) k) using body;
end $$;

select tests.add(tbl, body || jsonb_build_object('created_by', tests.uid('owner')))
from (select * from tests.records where tbl <> 'spaces' order by n) r;

-- What someone can really do with one record, found by trying it.
create function tests.try_all(who text, the_table text, the_kind text) returns text
language plpgsql as $$
declare
  body jsonb;
  record_id uuid;
  before_it timestamptz;
  after_it timestamptz;
  n int;
  result text := '';
begin
  select r.body into body from tests.records r where r.tbl = the_table and r.kind = the_kind;
  record_id := body ->> 'id';
  if the_table = 'spaces' then
    record_id := tests.id('home');
    body := '{"name":"x","currency":"TRY","time_zone":"UTC"}';
  end if;
  body := (body - 'file_id') || jsonb_build_object('id', gen_random_uuid());
  if body ? 'original_on' then
    body := body || jsonb_build_object('original_on', -- a new date each time
      date '2030-01-01' + (select count(*)::int from public.activity));
  end if;

  perform tests.become(who);
  begin
    execute format('select count(*) from public.%I where id = $1', the_table) into n using record_id;
    if n = 1 then result := result || 'r'; end if;
  exception when insufficient_privilege then null;
  end;
  begin
    perform tests.add(the_table, body);
    result := result || 'a';
  exception when insufficient_privilege then null;
  end;
  begin
    execute format('update public.%I set deleted_at = now() where id = $1', the_table) using record_id;
    get diagnostics n = row_count;
    if n = 1 then result := result || 'c'; end if;
  exception when insufficient_privilege then null;
  end;
  begin
    execute format('delete from public.%I where id = $1', the_table) using record_id;
    result := result || ' ERASED';
  exception when insufficient_privilege then null;
  end;

  -- An update without a filter must not reach hidden records either.
  perform tests.become(null);
  execute format('select updated_at from public.%I where id = $1', the_table) into before_it using record_id;
  perform tests.become(who);
  begin
    execute format('update public.%I set deleted_at = null', the_table);
  exception when insufficient_privilege then null;
  end;
  perform tests.become(null);
  execute format('select updated_at from public.%I where id = $1', the_table) into after_it using record_id;
  if after_it <> before_it and result not like '%c%' then
    result := result || ' CHANGED UNSEEN';
  end if;
  return result;
end $$;
grant execute on all functions in schema tests to authenticated, anon;

create view tests.cases as
  select r.n, r.tbl, r.kind, w.who, w.allowed,
    r.tbl in (select tbl from tests.own_visibility) as own_visibility
  from tests.records r join tests.expected e using (tbl)
  cross join lateral (values ('owner', e.owner), ('adult', e.adult), ('child', e.child),
    ('accountant', e.accountant), ('outsider', ''), ('anon', '')) w (who, allowed);

select is(tests.try_all(who, tbl, kind), allowed, format('%s, visible to the space: %s', tbl, who))
from tests.cases where kind = 'space' order by n, who;

-- Others may add a private record of their own to the same table. They may not read or
-- change the owner's, or add details to it.
select is(tests.try_all(who, tbl, kind),
  case when who = 'owner' then allowed
    when own_visibility and allowed like '%a%' then 'a' else '' end,
  format('%s, private to the owner: %s', tbl, who))
from tests.cases where kind = 'private' order by n, who;

---------------------------------------------------------------- nothing is forgotten

select is_empty($$ select tablename from pg_tables where schemaname = 'public'
    and tablename not in (select tbl from tests.expected) $$,
  'every table is in this test');
select is_empty($$ select tablename from pg_tables where schemaname = 'public' and not rowsecurity $$,
  'every table has access rules turned on');
select is_empty($$ select tablename from pg_tables t where schemaname = 'public'
    and not exists (select 1 from pg_policies p where p.schemaname = 'public'
      and p.tablename = t.tablename and p.permissive = 'PERMISSIVE') $$,
  'every table has an access rule');
select is_empty($$ select table_name, column_name from information_schema.columns c
    where table_schema = 'public' and column_name = 'visibility'
      and not exists (select 1 from pg_policies p where p.schemaname = 'public'
        and p.tablename = c.table_name and p.permissive = 'RESTRICTIVE' and p.cmd = 'ALL'
        and p.qual like '%visibility%') $$,
  'every table with a visibility enforces it');
select is_empty($$ select table_name, privilege_type from information_schema.role_table_grants
    where table_schema = 'public' and grantee in ('anon', 'PUBLIC') $$,
  'visitors who are not signed in have no rights on any table');
select is_empty($$ select viewname from pg_views v where schemaname = 'public'
    and not coalesce((select 'security_invoker=true' = any (reloptions) from pg_class
      where oid = format('public.%I', viewname)::regclass), false) $$,
  'every view follows the access rules');
select set_eq(
  $$ select proname::text from pg_proc where pronamespace = 'public'::regnamespace and prosecdef $$,
  '{create_space,create_invite,accept_invite,leave_space,tick_item}'::text[],
  'only these public functions skip the access rules');
select is_empty($$ select proname from pg_proc where pronamespace = 'public'::regnamespace
    and has_function_privilege('anon', oid, 'execute') $$,
  'visitors who are not signed in can call nothing');
select is_empty($$ select proname from pg_proc where pronamespace in ('public'::regnamespace, 'private'::regnamespace)
    and prosecdef and not coalesce('search_path=""' = any (proconfig), false) $$,
  'functions that skip the rules have a fixed search path');
select is_empty($$ select conrelid::regclass, conname from pg_constraint c
    where contype = 'f' and connamespace = 'public'::regnamespace
      and confrelid not in ('auth.users'::regclass, 'public.spaces'::regclass)
      and not exists (select 1 from pg_attribute a where a.attrelid = conrelid
        and a.attnum = any (conkey) and a.attname = 'space_id') $$,
  'every link between tables includes the space');
select is_empty($$ select conrelid::regclass, conname from pg_constraint c
    where contype = 'f' and connamespace = 'public'::regnamespace and confrelid <> 'auth.users'::regclass
      and conrelid <> 'public.people'::regclass
      and not exists (select 1 from pg_index i where i.indrelid = conrelid
        and (string_to_array(i.indkey::text, ' ')::int2[])[1:cardinality(conkey)] @> conkey) $$,
  'every link has an index');

select * from finish();
rollback;
