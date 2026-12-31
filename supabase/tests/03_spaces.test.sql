-- Creating a home, inviting, leaving, ticking, and deleting an account.
begin;
\ir fixtures.psql
select no_plan();

---------------------------------------------------------------- create a home
select tests.become('outsider');
select lives_ok(
  $$ select create_space(tests.id('new'), tests.id('me'), 'New', 'Me', 'TRY', 'Europe/Istanbul') $$,
  'anyone signed in can create a home');
select lives_ok(
  $$ select create_space(tests.id('new'), tests.id('me'), 'New', 'Me', 'TRY', 'Europe/Istanbul') $$,
  'sending it twice is harmless');
select results_eq(
  $$ select role::text, user_id from people where space_id = tests.id('new') $$,
  $$ values ('owner', tests.uid('outsider')) $$, 'and makes them its only owner');
select throws_ok(
  $$ select create_space(tests.id('home'), tests.id('me2'), 'x', 'Me', 'TRY', 'UTC') $$,
  '23505', 'id_taken', 'an existing home cannot be taken over');
select throws_ok(
  $$ select create_space(gen_random_uuid(), gen_random_uuid(), 'x', 'Me', 'TRY', 'UTC+3') $$,
  '23514', null, 'a fixed offset is not a time zone');

---------------------------------------------------------------- invites
select tests.become('adult');
select throws_ok($$ select create_invite(tests.id('person child')) $$,
  '42501', 'person_not_found', 'only owners invite');

select tests.become('owner');
insert into people (id, space_id, role, name) values
  (tests.id('grandma'), tests.id('home'), 'adult', 'Grandma'),
  (tests.id('kid'), tests.id('home'), 'child', 'Kid');
select throws_ok($$ select create_invite(tests.id('kid')) $$,
  'P0001', 'role_cannot_sign_in_yet', 'child logins are not switched on');
select throws_ok($$ select create_invite(tests.id('person adult')) $$,
  'P0001', 'person_has_login', 'someone who can sign in needs no invite');
create temp table links (name text, token text);
grant all on links to authenticated;
insert into links values ('replaced', create_invite(tests.id('grandma')));
insert into links values ('good', create_invite(tests.id('grandma')));

select tests.become('outsider');
select throws_ok($$ select accept_invite('guess') $$, 'P0001', 'invite_invalid', 'a guess is refused');
select throws_ok($$ select accept_invite(token) from links where name = 'replaced' $$,
  'P0001', 'invite_invalid', 'a newer link replaces the older one');

select tests.become(null);
update invites set expires_at = now() - interval '1 second' where deleted_at is null;
select tests.become('outsider');
select throws_ok($$ select accept_invite(token) from links where name = 'good' $$,
  'P0001', 'invite_invalid', 'an expired link is refused');
select tests.become(null);
update invites set expires_at = now() + interval '1 day' where deleted_at is null;

select tests.become('adult');
select throws_ok($$ select accept_invite(token) from links where name = 'good' $$,
  'P0001', 'already_a_member', 'a member cannot take a second place');
select tests.become('outsider');
select is((select accept_invite(token) from links where name = 'good'), tests.id('home'),
  'a good link lets the person in');
select is((select role::text from people where id = tests.id('grandma') and user_id = tests.uid('outsider')),
  'adult', 'as the person the owner had listed');
select throws_ok($$ select accept_invite(token) from links where name = 'good' $$,
  'P0001', 'invite_invalid', 'a link works once');

---------------------------------------------------------------- ticking
select tests.become('owner');
insert into lists (id, space_id, name, visibility) values
  (tests.id('food'), tests.id('home'), 'Food', 'space'),
  (tests.id('gifts'), tests.id('home'), 'Gifts', 'private');
insert into list_items (id, space_id, list_id, name) values
  (tests.id('milk'), tests.id('home'), tests.id('food'), 'Milk'),
  (tests.id('watch'), tests.id('home'), tests.id('gifts'), 'Watch');
select tests.become('child');
select ok((tick_item(tests.id('milk'), true)).ticked_at is not null, 'a child can tick');
select ok((tick_item(tests.id('milk'), false)).ticked_at is null, 'and untick');
select throws_ok($$ select tick_item(tests.id('watch'), true) $$,
  '42501', 'item_not_found', 'but not on a private list');
select tests.become('accountant');
select throws_ok($$ select tick_item(tests.id('milk'), true) $$,
  '42501', 'item_not_found', 'an accountant cannot tick');

---------------------------------------------------------------- leaving
select tests.become('owner');
select throws_ok($$ select leave_space(tests.id('home')) $$,
  'P0001', 'space_needs_an_owner', 'the last owner cannot leave');
select throws_ok($$ update people set role = 'adult' where id = tests.id('person owner') $$,
  'P0001', 'space_needs_an_owner', 'or step down');
update people set role = 'owner' where id = tests.id('person adult');
select lives_ok($$ select leave_space(tests.id('home')) $$, 'with a second owner they can');
select is_empty('select id from spaces', 'and then see nothing of it');
select is_empty('select id from lists', 'not even what they made');

---------------------------------------------------------------- one payment per bill date
select tests.become('adult');
insert into bills (id, space_id, title, currency, starts_on)
values (tests.id('rent'), tests.id('home'), 'Rent', 'TRY', '2026-01-31');
insert into entries (space_id, title, amount_minor, currency, occurred_on, bill_id, bill_date)
values (tests.id('home'), 'Rent', 1, 'TRY', '2026-01-31', tests.id('rent'), '2026-01-31');
select throws_ok(
  $$ insert into entries (space_id, title, amount_minor, currency, occurred_on, bill_id, bill_date)
     values (tests.id('home'), 'Rent', 1, 'TRY', '2026-02-01', tests.id('rent'), '2026-01-31') $$,
  '23505', null, 'the same bill date cannot be paid twice');

---------------------------------------------------------------- erasing
select tests.become(null);
select lives_ok($$ delete from auth.users where id = tests.uid('adult') $$,
  'a login can be deleted by the server');
select is((select count(*)::int from entries where created_by is null), 1, 'shared records stay');
select lives_ok($$ delete from spaces where id = tests.id('home') $$,
  'erasing a home erases everything in it');
select is((select count(*)::int from entries), 0, 'and leaves nothing behind');

select * from finish();
rollback;
