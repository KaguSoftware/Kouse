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
    if (write.op === 'call' || write.table !== table) continue;
    const stamp = localStamp(write.actionId);

    if (write.op === 'insert') {
      if (result.has(write.id)) continue;
      const row = { ...write.values, id: write.id, space_id: write.spaceId, created_at: write.at, updated_at: stamp };
      if (matches(row, filter)) added.unshift(row);
      continue;
    }

    const index = added.findIndex((row) => row.id === write.id);
    const before = index >= 0 ? added[index] : result.get(write.id);
    if (!before) continue;
    const after = { ...before, ...write.values, updated_at: stamp };
    const stays = write.op === 'update' && matches(after, filter);
    if (index >= 0) added.splice(index, 1, ...(stays ? [after] : []));
    else if (stays) result.set(write.id, after);
    else result.delete(write.id);
  }

  return [...added, ...result.values()];
}
