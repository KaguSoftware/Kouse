-- Purchases: what was bought, at what price. Uses the money area: children see lists, not prices.

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  scan_id uuid,
  entry_id uuid,
  list_item_id uuid,
  name text not null check (length(trim(name)) between 1 and 200),
  quantity numeric(12, 3) not null default 1 check (quantity > 0),
  unit text check (length(unit) <= 20),
  total_minor bigint not null,
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  shop text check (length(shop) <= 200),
  bought_on date not null,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  foreign key (space_id, scan_id) references public.scans (space_id, id)
    on delete set null (scan_id),
  foreign key (space_id, entry_id) references public.entries (space_id, id)
    on delete set null (entry_id),
  foreign key (space_id, list_item_id) references public.list_items (space_id, id)
    on delete set null (list_item_id)
);
comment on table public.purchases is 'Confirmed items and prices, one row per line of a receipt.';
comment on column public.purchases.total_minor is 'For the whole line. Negative for a discount.';
create index on public.purchases (space_id, bought_on desc);
create index on public.purchases (space_id, scan_id);
create index on public.purchases (space_id, entry_id);
create index on public.purchases (space_id, list_item_id);

select private.setup_table('public.purchases');
create policy "adults and accountants read" on public.purchases for select to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'read'))));
create policy "adults add" on public.purchases for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('money', 'write'))));
create policy "adults change" on public.purchases for update to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('money', 'write'))));
create policy "follows its scan and entry" on public.purchases
  as restrictive for all to authenticated
  using (
    (scan_id is null or exists (select 1 from public.scans s where s.id = scan_id))
    and (entry_id is null or exists (select 1 from public.entries e where e.id = entry_id))
  );
