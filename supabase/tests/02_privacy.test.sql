-- Private means private everywhere: linked records, files, activity, and other homes.
begin;
\ir fixtures.psql
select no_plan();

---------------------------------------------------------------- records linked to private ones
select tests.become('owner');
insert into bills (id, space_id, visibility, title, currency, starts_on, direction)
values (tests.id('salary'), tests.id('home'), 'private', 'Salary', 'TRY', '2026-01-31', 'in');
insert into files (id, space_id, name, mime_type, size_bytes)
values (tests.id('payslip file'), tests.id('home'), 'payslip.pdf', 'application/pdf', 1);
-- Left visible to the space by mistake, as an app bug would do.
insert into entries (id, space_id, title, amount_minor, currency, occurred_on, bill_id, bill_date)
values (tests.id('salary paid'), tests.id('home'), 'Salary', 1, 'TRY', '2026-01-31', tests.id('salary'), '2026-01-31');
insert into documents (id, space_id, title, file_id, entry_id)
values (tests.id('payslip'), tests.id('home'), 'Payslip', tests.id('payslip file'), tests.id('salary paid'));
insert into purchases (id, space_id, name, total_minor, currency, bought_on, entry_id)
values (tests.id('bought'), tests.id('home'), 'Watch', 1, 'TRY', '2026-01-31', tests.id('salary paid'));
insert into reminders (space_id, bill_id, person_id)
values (tests.id('home'), tests.id('salary'), tests.id('person owner'));
select is((select count(*)::int from documents), 1, 'the owner sees their own payslip');

select tests.become('adult');
select is_empty('select id from entries', 'the payment of a private bill is hidden');
select is_empty('select id from documents', 'the proof of a hidden payment is hidden');
select is_empty('select id from files', 'its file is hidden');
select is_empty('select id from purchases', 'what it bought is hidden');
select is_empty('select id from reminders', 'its reminder is hidden');
select is_empty('select id from activity where table_name <> ''people''', 'and nothing shows in the activity');

---------------------------------------------------------------- files
select throws_ok(
  $$ insert into documents (space_id, title, file_id)
     values (tests.id('home'), 'Mine now', tests.id('payslip file')) $$,
  '42501', 'file_not_found', 'attaching a file you cannot see does not open it');

select tests.become('owner');
insert into storage.objects (bucket_id, name)
values ('files', tests.id('home') || '/' || tests.id('payslip file'));
select is((select count(*)::int from storage.objects), 1, 'the uploader can upload and open the file');
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('files', tests.id('home') || '/other') $$,
  '42501', null, 'an upload needs a files row');

select tests.become('adult');
select is_empty('select id from storage.objects', 'the photo itself is hidden too');
select throws_ok(
  $$ insert into storage.objects (bucket_id, name)
     values ('files', tests.id('home') || '/' || tests.id('payslip file')) $$,
  '42501', null, 'nobody can upload over someone else''s file');

select tests.become('owner');
update bills set visibility = 'space' where id = tests.id('salary');
select tests.become('adult');
select is((select count(*)::int from storage.objects), 1, 'sharing the bill shows its payment, paper and photo');
select tests.become('accountant');
select is((select count(*)::int from storage.objects), 1, 'the accountant can download it');
select tests.become('child');
select is_empty('select id from storage.objects', 'a child cannot');
select tests.become('outsider');
select is_empty('select id from storage.objects', 'another home cannot');
select tests.become('anon');
select is_empty('select id from storage.objects', 'a visitor cannot');

---------------------------------------------------------------- who may make a record private
select tests.become('adult');
select throws_ok(
  $$ update bills set visibility = 'private' where id = tests.id('salary') $$,
  '42501', null, 'only the person who made a record can make it private');

---------------------------------------------------------------- fixed columns
select throws_ok($$ update bills set space_id = tests.id('other home') $$,
  '42501', null, 'a record cannot move to another home');
select throws_ok($$ update bills set created_by = tests.uid('adult') $$,
  '42501', null, 'nobody can change who made a record');
select throws_ok(
  $$ insert into lists (space_id, name, created_by) values (tests.id('home'), 'x', tests.uid('owner')) $$,
  '42501', null, 'nobody can add a record in someone else''s name');
select throws_ok($$ update spaces set plan = 'paid' $$,
  '42501', null, 'the app cannot change the plan');
select throws_ok($$ update people set user_id = tests.uid('outsider') $$,
  '42501', null, 'the app cannot connect a login to a person');
select throws_ok(
  $$ insert into people (space_id, role, name) values (tests.id('home'), 'owner', 'x') $$,
  '42501', null, 'an adult cannot add an owner');

---------------------------------------------------------------- two homes
select tests.become(null);
insert into people (space_id, user_id, role, name)
values (tests.id('other home'), tests.uid('adult'), 'child', 'Guest');
insert into categories (id, space_id, name) values
  (tests.id('theirs'), tests.id('other home'), 'Theirs');
select tests.become('adult');
select is((select count(*)::int from spaces), 2, 'one login can be in two homes');
select throws_ok(
  $$ insert into lists (space_id, name) values (tests.id('other home'), 'x') $$,
  '42501', null, 'rights in one home do not carry over to the other');
select throws_ok(
  $$ insert into bills (space_id, title, currency, starts_on, category_id)
     values (tests.id('home'), 'x', 'TRY', '2026-01-01', tests.id('theirs')) $$,
  '23503', null, 'a record cannot point into another home');

---------------------------------------------------------------- saving from the phone
select lives_ok(
  $$ insert into lists (id, space_id, name) values (tests.id('l'), tests.id('home'), 'Food')
     returning * $$, 'a new record can be read back in the same request');
select lives_ok(
  $$ insert into lists (id, space_id, name) values (tests.id('l'), tests.id('home'), 'Food')
     on conflict (id) do nothing $$, 'sending it twice is harmless');
select results_eq(
  $$ update lists set deleted_at = now() where id = tests.id('l') returning (deleted_at is not null) $$,
  'values (true)', 'a deleted record can be read back');
select lives_ok($$ update lists set deleted_at = null where id = tests.id('l') $$, 'and restored');
create temp table seen as select updated_at from lists where id = tests.id('l');
update lists set name = 'Groceries' where id = tests.id('l');
select is_empty(
  $$ update lists set name = 'Late' where id = tests.id('l')
       and updated_at = (select updated_at from seen) returning id $$,
  'an edit based on an old version changes nothing');

---------------------------------------------------------------- activity
select set_config('request.headers', '{"x-action-id":"7d9f5ee6-3c1c-4d3e-9d54-6f0d52a1f0aa"}', true);
update lists set name = 'Market' where id = tests.id('l');
select results_eq(
  $$ select action, changed, action_id::text, created_by from activity
     where record_id = tests.id('l') order by id desc limit 1 $$,
  $$ values ('update', '{name}'::text[], '7d9f5ee6-3c1c-4d3e-9d54-6f0d52a1f0aa', tests.uid('adult')) $$,
  'activity says who changed which field, in which action');
select set_config('request.headers', '{"x-action-id":"nonsense"}', true);
select lives_ok($$ update lists set name = 'Shop' where id = tests.id('l') $$,
  'a bad action id does not stop a save');
select is((select count(*)::int from activity where record_id = tests.id('l') and action in ('delete', 'restore')),
  2, 'deleting and restoring are recorded as such');

select * from finish();
rollback;
