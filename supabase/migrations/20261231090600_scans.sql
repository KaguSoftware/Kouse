-- Scans: photos of receipts and documents waiting to be read. Shared by the shopping
-- and documents modules. Uses the money area, because receipts show prices.

create type public.scan_kind as enum ('receipt', 'document');
create type public.scan_status as enum ('waiting', 'reading', 'ready', 'failed', 'confirmed', 'discarded');

create table public.scans (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  visibility public.visibility not null default 'space',
  kind public.scan_kind not null default 'receipt',
  file_id uuid,
  list_id uuid,
  status public.scan_status not null default 'waiting',
  attempts smallint not null default 0,
  result jsonb,
  error text,
  model text,
  input_tokens integer,
  output_tokens integer,
  cost_micros bigint check (cost_micros >= 0),
  entry_id uuid,
  document_id uuid,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (space_id, id),
  foreign key (space_id, file_id) references public.files (space_id, id)
    on delete set null (file_id),
  foreign key (space_id, list_id) references public.lists (space_id, id)
    on delete set null (list_id),
  foreign key (space_id, entry_id) references public.entries (space_id, id)
    on delete set null (entry_id),
  foreign key (space_id, document_id) references public.documents (space_id, id)
    on delete set null (document_id)
);
comment on table public.scans is
  'A photo being read. The row is the queue: the app adds it as "waiting" and the server does the rest.';
comment on column public.scans.cost_micros is 'What reading it cost, in millionths of a US dollar.';
create index on public.scans (created_at) where status in ('waiting', 'reading');
create index on public.scans (space_id, created_at desc);
create index on public.scans (space_id, file_id);
create index on public.scans (space_id, list_id);
create index on public.scans (space_id, entry_id);
create index on public.scans (space_id, document_id);
create trigger check_file_link before insert or update on public.scans
  for each row execute function private.check_file_link();

select private.setup_table('public.scans',
  '{status,attempts,result,error,model,input_tokens,output_tokens,cost_micros,entry_id,document_id}');
create policy "adults and accountants read" on public.scans for select to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'read'))));
create policy "adults add" on public.scans for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('money', 'write'))));
create policy "adults change" on public.scans for update to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('money', 'write'))));
create policy "private stays private" on public.scans as restrictive for all to authenticated
  using (
    created_by = (select auth.uid())
    or (visibility = 'space'
      and (entry_id is null or exists (select 1 from public.entries e where e.id = entry_id))
      and (document_id is null
        or exists (select 1 from public.documents d where d.id = document_id)))
  );
