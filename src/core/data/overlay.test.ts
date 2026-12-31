import { withUnsent } from './overlay';
import type { Write } from './types';

const rows = [
  { id: '1', name: 'Milk', done: false, updated_at: 't1' },
  { id: '2', name: 'Bread', done: false, updated_at: 't2' },
];
const write = (actionId: string, op: 'insert' | 'update' | 'remove', id: string, values: Record<string, unknown>): Write =>
  ({ v: 1, op, actionId, at: 'now', spaceId: 's', table: 'items', id, columns: 'id', values, base: null }) as Write;

test('shows added, changed and removed records before they are sent', () => {
  const result = withUnsent(
    rows,
    [write('a', 'insert', '3', { name: 'Eggs' }), write('b', 'update', '1', { done: true }), write('c', 'remove', '2', {})],
    'items',
    {},
  );
  expect(result).toMatchObject([
    { id: '3', name: 'Eggs', updated_at: 'local:a' },
    { id: '1', name: 'Milk', done: true, updated_at: 'local:b' },
  ]);
});

test('a record that no longer fits the list leaves it', () => {
  expect(withUnsent(rows, [write('a', 'update', '1', { done: true })], 'items', { done: false }).map((r) => r.id)).toEqual(['2']);
});

test('an added record can be changed and removed before it is sent', () => {
  const add = write('a', 'insert', '3', { name: 'Eggs' });
  expect(withUnsent([], [add, write('b', 'update', '3', { name: '12 eggs' })], 'items', {})).toMatchObject([{ name: '12 eggs' }]);
  expect(withUnsent([], [add, write('b', 'remove', '3', {})], 'items', {})).toEqual([]);
});

test('ignores other tables, and a sent insert is not shown twice', () => {
  expect(withUnsent(rows, [write('a', 'insert', '9', {})], 'other', {})).toHaveLength(2);
  expect(withUnsent(rows, [write('a', 'insert', '1', {})], 'items', {})).toHaveLength(2);
});

test('a function call can show its result before it is sent, without touching updated_at', () => {
  const tick: Write = {
    v: 1, op: 'call', actionId: 'a', at: 'now', spaceId: 's', fn: 'tick_item', args: {},
    shows: { table: 'items', id: '1', values: { done: true } },
  };
  expect(withUnsent(rows, [tick], 'items', {})[0]).toEqual({ ...rows[0], done: true });
});
