-- Documents: official papers. Supermarket receipts are scans, in the shopping module.

create type public.document_type as enum (
  'bill', 'receipt', 'invoice', 'contract', 'tax', 'insurance', 'identity', 'medical', 'other');

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  visibility public.visibility not null default 'space',
  type public.document_type not null default 'other',
  title text not null check (length(trim(title)) between 1 and 200),
  sender text check (length(sender) <= 200),
  issued_on date,
  period_start date,
  period_end date,
  amount_minor bigint check (amount_minor >= 0),
  currency text check (currency ~ '^[A-Z]{3}$'),
  file_id uuid,
  entry_id uuid,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (space_id, id),
  check (amount_minor is null or currency is not null),
  check (period_end >= period_start),
  foreign key (space_id, file_id) references public.files (space_id, id)
    on delete set null (file_id),
  foreign key (space_id, entry_id) references public.entries (space_id, id)
    on delete set null (entry_id)
);
comment on column public.documents.entry_id is 'The payment this paper proves.';
create index on public.documents (space_id, created_at desc);
create index on public.documents (space_id, file_id);
create index on public.documents (space_id, entry_id);
create trigger check_file_link before insert or update on public.documents
  for each row execute function private.check_file_link();

select private.setup_table('public.documents');
create policy "adults and accountants read" on public.documents for select to authenticated
  using (space_id = any (array(select private.my_space_ids('documents', 'read'))));
create policy "adults add" on public.documents for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('documents', 'write'))));
create policy "adults change" on public.documents for update to authenticated
  using (space_id = any (array(select private.my_space_ids('documents', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('documents', 'write'))));
-- Proof of a private payment is hidden even if the document itself was left visible to the space.
create policy "private stays private" on public.documents as restrictive for all to authenticated
  using (
    created_by = (select auth.uid())
    or (visibility = 'space'
      and (entry_id is null or exists (select 1 from public.entries e where e.id = entry_id)))
  );
