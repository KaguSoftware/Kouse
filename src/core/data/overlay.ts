import { localStamp } from './outbox';
import type { AnyRow, Write } from './types';

export type Filter = Record<string, string | number | boolean | null>;

export const matches = (row: Record<string, unknown>, filter: Filter) =>
  Object.entries(filter).every(([key, value]) => (row[key] ?? null) === value);

/** What the person should see: the saved copy with their unsent changes on top. */
export function withUnsent(rows: readonly AnyRow[], writes: readonly Write[], table: string, filter: Filter): AnyRow[] {
  const result = new Map(rows.map((row) => [row.id, row]));
  const added: AnyRow[] = [];

  for (const write of writes) {
    const change = write.op === 'call' ? write.shows && { ...write.shows, op: 'update' } : write;
    if (change?.table !== table) continue;
    const stamp = localStamp(write.actionId);

    if (change.op === 'insert') {
      if (result.has(change.id)) continue;
      const row = { ...change.values, id: change.id, space_id: write.spaceId, created_at: write.at, updated_at: stamp };
      if (matches(row, filter)) added.unshift(row);
      continue;
    }

    const index = added.findIndex((row) => row.id === change.id);
    const before = index >= 0 ? added[index] : result.get(change.id);
    if (!before) continue;
    const after = {
      ...before,
      ...change.values,
      // A function doesn't return the new `updated_at`, so an edit on top of it keeps the old one.
      updated_at: write.op === 'call' ? before.updated_at : stamp,
    };
    const stays = change.op === 'update' && matches(after, filter);
    if (index >= 0) added.splice(index, 1, ...(stays ? [after] : []));
    else if (stays) result.set(change.id, after);
    else result.delete(change.id);
  }

  return [...added, ...result.values()];
}
