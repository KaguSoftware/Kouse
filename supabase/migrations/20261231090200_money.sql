-- Money: categories, bills, moved or skipped bill dates, and entries.
-- Amounts are whole numbers in the smallest unit (kuruş, cents), always next to a currency.

create type public.money_direction as enum ('in', 'out');
create type public.repeat_unit as enum ('day', 'week', 'month', 'year');

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  name text not null check (length(trim(name)) between 1 and 100),
  direction public.money_direction not null default 'out',
  icon text check (length(icon) <= 50),
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (space_id, id)
);

create table public.bills (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  visibility public.visibility not null default 'space',
  title text not null check (length(trim(title)) between 1 and 200),
  direction public.money_direction not null default 'out',
  amount_minor bigint check (amount_minor >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  category_id uuid,
  person_id uuid,
  starts_on date not null,
  repeat_unit public.repeat_unit not null default 'month',
  repeat_every smallint not null default 1 check (repeat_every between 1 and 366),
  repeat_until date check (repeat_until >= starts_on),
  notes text check (length(notes) <= 5000),
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (space_id, id),
  foreign key (space_id, category_id) references public.categories (space_id, id)
    on delete set null (category_id),
  foreign key (space_id, person_id) references public.people (space_id, id)
    on delete set null (person_id)
);
comment on table public.bills is 'What repeats, in or out: rent, salary, tax. Dates are worked out from the rule, never stored.';
comment on column public.bills.amount_minor is 'Empty when it changes every time, such as electricity.';
comment on column public.bills.starts_on is
  'First due date. Later dates count from this one, so a bill on the 31st uses the last day of shorter months and returns to the 31st.';
create index on public.bills (space_id, category_id);
create index on public.bills (space_id, person_id);

create table public.bill_changes (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  bill_id uuid not null,
  original_on date not null,
  skipped boolean not null default false,
  moved_to_on date,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (skipped = (moved_to_on is null)),
  foreign key (space_id, bill_id) references public.bills (space_id, id) on delete cascade
);
comment on table public.bill_changes is 'One due date of a bill that was moved or skipped.';
create unique index bill_changes_one_per_date on public.bill_changes (bill_id, original_on)
  where deleted_at is null;
create index on public.bill_changes (space_id, bill_id);

create table public.entries (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  visibility public.visibility not null default 'space',
  title text not null check (length(trim(title)) between 1 and 200),
  direction public.money_direction not null default 'out',
  amount_minor bigint not null check (amount_minor >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  occurred_on date not null,
  category_id uuid,
  paid_by uuid,
  bill_id uuid,
  bill_date date,
  file_id uuid,
  notes text check (length(notes) <= 5000),
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (space_id, id),
  check (bill_id is null or bill_date is not null),
  foreign key (space_id, category_id) references public.categories (space_id, id)
    on delete set null (category_id),
  foreign key (space_id, paid_by) references public.people (space_id, id)
    on delete set null (paid_by),
  foreign key (space_id, bill_id) references public.bills (space_id, id)
    on delete set null (bill_id),
  foreign key (space_id, file_id) references public.files (space_id, id)
    on delete set null (file_id)
);
comment on table public.entries is 'Real money in or out.';
comment on column public.entries.bill_date is
  'Which due date of the bill this entry settles: the original date, even if it was moved.';
create unique index entries_one_per_bill_date on public.entries (bill_id, bill_date)
  where deleted_at is null;
create index on public.entries (space_id, occurred_on desc);
create index on public.entries (space_id, category_id);
create index on public.entries (space_id, paid_by);
create index on public.entries (space_id, bill_id);
create index on public.entries (space_id, file_id);
create trigger check_file_link before insert or update on public.entries
  for each row execute function private.check_file_link();

select private.setup_table('public.categories');
create policy "adults and accountants read" on public.categories for select to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'read'))));
create policy "adults add" on public.categories for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('money', 'write'))));
create policy "adults change" on public.categories for update to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('money', 'write'))));

select private.setup_table('public.bills');
create policy "adults and accountants read" on public.bills for select to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'read'))));
create policy "adults add" on public.bills for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('money', 'write'))));
create policy "adults change" on public.bills for update to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('money', 'write'))));
create policy "private stays private" on public.bills as restrictive for all to authenticated
  using (visibility = 'space' or created_by = (select auth.uid()));

select private.setup_table('public.bill_changes');
create policy "adults and accountants read" on public.bill_changes for select to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'read'))));
create policy "adults add" on public.bill_changes for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('money', 'write'))));
create policy "adults change" on public.bill_changes for update to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('money', 'write'))));
create policy "follows its bill" on public.bill_changes as restrictive for all to authenticated
  using (exists (select 1 from public.bills b where b.id = bill_id));

select private.setup_table('public.entries');
create policy "adults and accountants read" on public.entries for select to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'read'))));
create policy "adults add" on public.entries for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('money', 'write'))));
create policy "adults change" on public.entries for update to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('money', 'write'))));
-- An entry of a private bill is hidden even if the entry itself was left visible to the space.
create policy "private stays private" on public.entries as restrictive for all to authenticated
  using (
    created_by = (select auth.uid())
    or (visibility = 'space'
      and (bill_id is null or exists (select 1 from public.bills b where b.id = bill_id)))
  );
