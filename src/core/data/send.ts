import type { SupabaseClient } from '@supabase/supabase-js';

import { DataError, toDataError } from './errors';
import type { AnyRow, Write } from './types';

/**
 * Sends one change. Sending the same change twice is harmless: when an answer got lost on the way, the second try
 * finds that the work is already done and succeeds.
 */
export async function sendWrite(client: SupabaseClient, write: Write): Promise<AnyRow | null> {
  const header = ['x-action-id', write.actionId] as const;

  if (write.op === 'call') {
    const result = await client.rpc(write.fn, write.args).setHeader(...header);
    if (result.error) throw toDataError(result);
    return null;
  }

  const { table, id, spaceId, values } = write;
  const findCurrent = async () => {
    const columns = [...new Set([...write.columns.split(','), ...Object.keys(values), 'deleted_at'])].join(',');
    const result = await client.from(table).select(columns).eq('id', id).eq('space_id', spaceId).maybeSingle();
    if (result.error) throw toDataError(result);
    return result.data as AnyRow | null;
  };

  if (write.op === 'insert') {
    const row = { ...values, id, space_id: spaceId };
    const result = await client.from(table).insert(row).select(write.columns).setHeader(...header).single();
    if (!result.error) return result.data as unknown as AnyRow;
    const existing = result.error.code === '23505' ? await findCurrent() : null;
    if (existing) return existing;
    throw toDataError(result);
  }

  let update = client.from(table).update(values).eq('id', id).eq('space_id', spaceId).is('deleted_at', null);
  if (write.base !== null) update = update.eq('updated_at', write.base);

  const result = await update.select(write.columns).setHeader(...header).maybeSingle();
  if (result.error) throw toDataError(result);
  if (result.data) return result.data as unknown as AnyRow;

  // Nothing matched: it was deleted, someone else changed it first, or this is a second try of a change that worked.
  const current = await findCurrent();
  if (write.op === 'remove' && (!current || current.deleted_at)) return null;
  if (!current || current.deleted_at) throw new DataError('gone');
  if (hasValues(current, values)) return current;
  throw new DataError('conflict', undefined, current);
}

function hasValues(row: AnyRow, values: Record<string, unknown>) {
  return Object.entries(values).every(([key, value]) => JSON.stringify(row[key]) === JSON.stringify(value));
}
