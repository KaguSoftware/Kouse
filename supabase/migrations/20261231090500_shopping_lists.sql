-- Shopping lists. One row per item, so two people can tick different things freely.

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  visibility public.visibility not null default 'space',
  name text not null check (length(trim(name)) between 1 and 100),
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (space_id, id)
);

create table public.list_items (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces on delete cascade,
  list_id uuid not null,
  name text not null check (length(trim(name)) between 1 and 200),
  quantity numeric(12, 3) check (quantity > 0),
  unit text check (length(unit) <= 20),
  notes text check (length(notes) <= 1000),
  ticked_at timestamptz,
  position integer not null default 0,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (space_id, id),
  foreign key (space_id, list_id) references public.lists (space_id, id) on delete cascade
);
create index on public.list_items (space_id, list_id);

select private.setup_table('public.lists');
create policy "family reads" on public.lists for select to authenticated
  using (space_id = any (array(select private.my_space_ids('shopping', 'read'))));
create policy "adults add" on public.lists for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('shopping', 'write'))));
create policy "adults change" on public.lists for update to authenticated
  using (space_id = any (array(select private.my_space_ids('shopping', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('shopping', 'write'))));
create policy "private stays private" on public.lists as restrictive for all to authenticated
  using (visibility = 'space' or created_by = (select auth.uid()));

select private.setup_table('public.list_items');
create policy "family reads" on public.list_items for select to authenticated
  using (space_id = any (array(select private.my_space_ids('shopping', 'read'))));
create policy "adults add" on public.list_items for insert to authenticated
  with check (space_id = any (array(select private.my_space_ids('shopping', 'write'))));
create policy "adults change" on public.list_items for update to authenticated
  using (space_id = any (array(select private.my_space_ids('shopping', 'write'))))
  with check (space_id = any (array(select private.my_space_ids('shopping', 'write'))));
create policy "follows its list" on public.list_items as restrictive for all to authenticated
  using (exists (select 1 from public.lists l where l.id = list_id));

-- Everyone ticks through this, because a policy can't limit a child to one column.
create function public.tick_item(item_id uuid, ticked boolean) returns public.list_items
language plpgsql security definer set search_path = '' as $$
declare
  result public.list_items;
begin
  update public.list_items i
  set ticked_at = case when ticked then coalesce(i.ticked_at, now()) end
  from public.lists l
  where i.id = tick_item.item_id and l.id = i.list_id
    and i.space_id = any (array(select private.my_space_ids('shopping', 'tick')))
    and (l.visibility = 'space' or l.created_by = auth.uid())
  returning i.* into result;
  if not found then
    raise exception 'item_not_found' using errcode = '42501';
  end if;
  return result;
end $$;
revoke execute on function public.tick_item from public, anon;
grant execute on function public.tick_item to authenticated;
