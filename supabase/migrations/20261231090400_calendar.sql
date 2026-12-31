-- Calendar: events, changes to one date of a repeating event, checklists and reminders.

create type public.event_kind as enum ('appointment', 'birthday', 'anniversary', 'other');

create table public.events (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  visibility public.visibility not null default 'space',
  kind public.event_kind not null default 'appointment',
  title text not null check (length(trim(title)) between 1 and 200),
  person_id uuid,
  starts_on date not null,
  starts_time time,
  ends_on date check (ends_on >= starts_on),
  ends_time time,
  time_zone text check (private.is_time_zone(time_zone)),
  repeat_unit public.repeat_unit,
  repeat_every smallint not null default 1 check (repeat_every between 1 and 366),
  repeat_until date check (repeat_until >= starts_on),
  location text check (length(location) <= 500),
  notes text check (length(notes) <= 5000),
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (space_id, id),
  check ((starts_time is null) = (time_zone is null)),
  check (ends_time is null or starts_time is not null),
  check (ends_time is null or coalesce(ends_on, starts_on) > starts_on or ends_time >= starts_time),
  foreign key (space_id, person_id) references public.people (space_id, id)
    on delete set null (person_id)
);
comment on column public.events.starts_time is
  'Local time in time_zone, so it does not shift when someone travels. Empty for a plain date such as a birthday.';
comment on column public.events.person_id is 'Who it is for. Empty means everyone.';
comment on column public.events.repeat_unit is 'Empty means it happens once.';
create index on public.events (space_id, starts_on);
create index on public.events (space_id, person_id);

create table public.event_changes (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  event_id uuid not null,
  original_on date not null,
  skipped boolean not null default false,
  moved_to_on date,
  moved_to_time time,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (skipped = (moved_to_on is null)),
  check (moved_to_time is null or moved_to_on is not null),
  foreign key (space_id, event_id) references public.events (space_id, id) on delete cascade
);
comment on table public.event_changes is 'One date of a repeating event that was moved or skipped.';
create unique index event_changes_one_per_date on public.event_changes (event_id, original_on)
  where deleted_at is null;
create index on public.event_changes (space_id, event_id);

create table public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  event_id uuid not null,
  document_id uuid,
  title text not null check (length(trim(title)) between 1 and 200),
  done_at timestamptz,
  position integer not null default 0,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  foreign key (space_id, event_id) references public.events (space_id, id) on delete cascade,
  foreign key (space_id, document_id) references public.documents (space_id, id)
    on delete set null (document_id)
);
comment on table public.checklist_items is 'What to bring to an event.';
create index on public.checklist_items (space_id, event_id);
create index on public.checklist_items (space_id, document_id);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  event_id uuid,
  bill_id uuid,
  person_id uuid not null,
  minutes_before integer not null default 1440 check (minutes_before between 0 and 527040),
  next_at timestamptz,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (num_nonnulls(event_id, bill_id) = 1),
  foreign key (space_id, event_id) references public.events (space_id, id) on delete cascade,
  foreign key (space_id, bill_id) references public.bills (space_id, id) on delete cascade,
  foreign key (space_id, person_id) references public.people (space_id, id) on delete cascade
);
comment on column public.reminders.person_id is 'Who gets it.';
comment on column public.reminders.next_at is
  'Next time to send. Worked out by the server, so it follows the event when somebody moves it.';
create index on public.reminders (next_at) where deleted_at is null;
create index on public.reminders (space_id, event_id);
create index on public.reminders (space_id, bill_id);
create index on public.reminders (space_id, person_id);

select private.setup_table('public.events');
create policy "family reads" on public.events for select to authenticated
  using (space_id = any (array(select private.my_space_ids('calendar', 'read'))));
create policy "adults add" on public.events for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('calendar', 'write'))));
create policy "adults change" on public.events for update to authenticated
  using (space_id = any (array(select private.my_space_ids('calendar', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('calendar', 'write'))));
create policy "private stays private" on public.events as restrictive for all to authenticated
  using (visibility = 'space' or created_by = (select auth.uid()));

select private.setup_table('public.event_changes');
create policy "family reads" on public.event_changes for select to authenticated
  using (space_id = any (array(select private.my_space_ids('calendar', 'read'))));
create policy "adults add" on public.event_changes for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('calendar', 'write'))));
create policy "adults change" on public.event_changes for update to authenticated
  using (space_id = any (array(select private.my_space_ids('calendar', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('calendar', 'write'))));
create policy "follows its event" on public.event_changes as restrictive for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id));

select private.setup_table('public.checklist_items');
create policy "family reads" on public.checklist_items for select to authenticated
  using (space_id = any (array(select private.my_space_ids('calendar', 'read'))));
create policy "adults add" on public.checklist_items for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('calendar', 'write'))));
create policy "adults change" on public.checklist_items for update to authenticated
  using (space_id = any (array(select private.my_space_ids('calendar', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('calendar', 'write'))));
create policy "follows its event" on public.checklist_items as restrictive for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id));

select private.setup_table('public.reminders', '{next_at}');
create policy "family reads" on public.reminders for select to authenticated
  using (space_id = any (array(select private.my_space_ids('calendar', 'read'))));
create policy "adults add" on public.reminders for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('calendar', 'write'))));
create policy "adults change" on public.reminders for update to authenticated
  using (space_id = any (array(select private.my_space_ids('calendar', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('calendar', 'write'))));
create policy "follows its event or bill" on public.reminders as restrictive for all to authenticated
  using (
    exists (select 1 from public.events e where e.id = event_id)
    or exists (select 1 from public.bills b where b.id = bill_id)
  );
