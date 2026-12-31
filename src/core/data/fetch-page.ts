import type { SupabaseClient } from '@supabase/supabase-js';

import { toDataError } from './errors';
import type { Filter } from './overlay';
import type { AnyRow } from './types';

export const PAGE_SIZE = 50;

export type PageRequest = { table: string; columns: string; spaceId: string; filter: Filter; orderBy: string; ascending: boolean };

export async function fetchPage(client: SupabaseClient, request: PageRequest, page: number, signal: AbortSignal) {
  const { table, columns, spaceId, filter, orderBy, ascending } = request;
  let query = client.from(table).select(columns).eq('space_id', spaceId).is('deleted_at', null);
  for (const [column, value] of Object.entries(filter)) {
    query = value === null ? query.is(column, null) : query.eq(column, value);
  }
  const from = page * PAGE_SIZE;
  const result = await query
    .order(orderBy, { ascending })
    // A second order makes pages stable when two rows are equal.
    .order('id')
    .range(from, from + PAGE_SIZE - 1)
    .abortSignal(signal);
  if (result.error) throw toDataError(result);
  return result.data as unknown as AnyRow[];
}
