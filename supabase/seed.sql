-- Made-up data for local development. Loaded by `npm run db:reset`, never on a real project.
-- Sign in as deniz@example.com, ece@example.com or ayse@example.com with the password "password".
-- Deniz runs a home with Ece and helps with their mother Ayşe's home.
create function pg_temp.id(what text) returns uuid language sql immutable as
  $$ select md5(what)::uuid $$;

insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new)
select '00000000-0000-0000-0000-000000000000', pg_temp.id(who), 'authenticated', 'authenticated',
  who || '@example.com', extensions.crypt('password', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
from unnest('{deniz,ece,ayse}'::text[]) who;
insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select id::text, id, jsonb_build_object('sub', id, 'email', email), 'email', now(), now(), now()
from auth.users;

insert into public.spaces (id, name, currency, time_zone, created_by) values
  (pg_temp.id('home'), 'Home', 'TRY', 'Europe/Istanbul', pg_temp.id('deniz')),
  (pg_temp.id('parents'), 'Parents'' home', 'TRY', 'Europe/Istanbul', pg_temp.id('ayse'));
insert into public.people (id, space_id, user_id, role, name, created_by) values
  (pg_temp.id('home deniz'), pg_temp.id('home'), pg_temp.id('deniz'), 'owner', 'Deniz', pg_temp.id('deniz')),
  (pg_temp.id('home ece'), pg_temp.id('home'), pg_temp.id('ece'), 'adult', 'Ece', pg_temp.id('deniz')),
  (pg_temp.id('home can'), pg_temp.id('home'), null, 'child', 'Can', pg_temp.id('deniz')),
  (pg_temp.id('parents ayse'), pg_temp.id('parents'), pg_temp.id('ayse'), 'owner', 'Ayşe', pg_temp.id('ayse')),
  (pg_temp.id('parents deniz'), pg_temp.id('parents'), pg_temp.id('deniz'), 'adult', 'Deniz', pg_temp.id('ayse'));

insert into public.categories (id, space_id, name, direction, created_by) values
  (pg_temp.id('housing'), pg_temp.id('home'), 'Housing', 'out', pg_temp.id('deniz')),
  (pg_temp.id('food'), pg_temp.id('home'), 'Food', 'out', pg_temp.id('deniz')),
  (pg_temp.id('pay'), pg_temp.id('home'), 'Pay', 'in', pg_temp.id('deniz'));
insert into public.bills (id, space_id, visibility, title, direction, amount_minor, currency, category_id, person_id, starts_on, created_by) values
  (pg_temp.id('rent'), pg_temp.id('home'), 'space', 'Rent', 'out', 3500000, 'TRY', pg_temp.id('housing'), null, '2026-01-31', pg_temp.id('deniz')),
  (pg_temp.id('salary'), pg_temp.id('home'), 'private', 'Deniz''s salary', 'in', 9000000, 'TRY', pg_temp.id('pay'), pg_temp.id('home deniz'), '2026-01-15', pg_temp.id('deniz')),
  (pg_temp.id('power'), pg_temp.id('parents'), 'space', 'Electricity', 'out', null, 'TRY', null, null, '2026-01-20', pg_temp.id('deniz'));
insert into public.entries (id, space_id, title, amount_minor, currency, occurred_on, category_id, paid_by, bill_id, bill_date, created_by) values
  (pg_temp.id('rent paid'), pg_temp.id('home'), 'Rent', 3500000, 'TRY', '2026-01-30', pg_temp.id('housing'), pg_temp.id('home deniz'), pg_temp.id('rent'), '2026-01-31', pg_temp.id('deniz')),
  (gen_random_uuid(), pg_temp.id('home'), 'Weekly shop', 184550, 'TRY', '2026-01-24', pg_temp.id('food'), pg_temp.id('home ece'), null, null, pg_temp.id('ece'));
insert into public.documents (space_id, type, title, sender, issued_on, amount_minor, currency, entry_id, created_by) values
  (pg_temp.id('home'), 'receipt', 'Rent receipt, January', 'Landlord', '2026-01-30', 3500000, 'TRY', pg_temp.id('rent paid'), pg_temp.id('deniz'));

insert into public.events (id, space_id, kind, title, person_id, starts_on, starts_time, time_zone, repeat_unit, created_by) values
  (pg_temp.id('visa'), pg_temp.id('home'), 'appointment', 'Visa interview', pg_temp.id('home ece'), '2027-02-10', '10:30', 'Europe/Istanbul', null, pg_temp.id('ece')),
  (gen_random_uuid(), pg_temp.id('home'), 'birthday', 'Can''s birthday', pg_temp.id('home can'), '2018-05-04', null, null, 'year', pg_temp.id('deniz')),
  (gen_random_uuid(), pg_temp.id('parents'), 'appointment', 'Dentist', pg_temp.id('parents ayse'), '2027-01-18', '14:30', 'Europe/Istanbul', null, pg_temp.id('deniz'));
insert into public.checklist_items (space_id, event_id, title, position, created_by) values
  (pg_temp.id('home'), pg_temp.id('visa'), 'Passport', 1, pg_temp.id('ece')),
  (pg_temp.id('home'), pg_temp.id('visa'), 'Bank statement', 2, pg_temp.id('ece'));
insert into public.reminders (space_id, event_id, person_id, minutes_before, created_by) values
  (pg_temp.id('home'), pg_temp.id('visa'), pg_temp.id('home ece'), 1440, pg_temp.id('ece'));

insert into public.lists (id, space_id, visibility, name, created_by) values
  (pg_temp.id('groceries'), pg_temp.id('home'), 'space', 'Groceries', pg_temp.id('deniz')),
  (pg_temp.id('presents'), pg_temp.id('home'), 'private', 'Presents for Ece', pg_temp.id('deniz'));
insert into public.list_items (space_id, list_id, name, quantity, unit, position, created_by) values
  (pg_temp.id('home'), pg_temp.id('groceries'), 'Milk', 2, 'l', 1, pg_temp.id('deniz')),
  (pg_temp.id('home'), pg_temp.id('groceries'), 'Bread', 1, null, 2, pg_temp.id('ece')),
  (pg_temp.id('home'), pg_temp.id('presents'), 'Watch', 1, null, 1, pg_temp.id('deniz'));
