/**
 * Runs the app's way of saving against the real local database. Needs `npm run db:start`.
 * The unit tests use a stand-in for the server; this proves that the stand-in tells the truth.
 */
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { fetchPage, PAGE_SIZE } from '@/core/data/fetch-page';
import { sendWrite } from '@/core/data/send';
import type { AnyRow, Write } from '@/core/data/types';

const local = JSON.parse(execFileSync('npx', ['supabase', 'status', '-o', 'json'], { encoding: 'utf8' })) as {
  API_URL: string;
  PUBLISHABLE_KEY: string;
};

async function newPerson() {
  const client = createClient(local.API_URL, local.PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await client.auth.signUp({ email: `${randomUUID()}@example.com`, password: randomUUID() });
  if (error) throw error;
  return client;
}

let owner: SupabaseClient;
let outsider: SupabaseClient;
const spaceId = randomUUID();

const base = (table: string, columns: string) => ({ v: 1, actionId: randomUUID(), at: new Date().toISOString(), spaceId, table, columns }) as const;
const entry = 'id,space_id,created_at,updated_at,title,amount_minor';
const insertEntry = (id: string): Write => ({
  ...base('entries', entry), op: 'insert', id, values: { title: 'Rent', amount_minor: 2500000, currency: 'TRY', occurred_on: '2027-01-01' },
});
const changeEntry = (row: AnyRow, amount: number): Write => ({
  ...base('entries', entry), op: 'update', id: row.id, values: { amount_minor: amount }, base: row.updated_at,
});

beforeAll(async () => {
  [owner, outsider] = await Promise.all([newPerson(), newPerson()]);
  await sendWrite(owner, {
    ...base('', ''), op: 'call', fn: 'create_space',
    args: { id: spaceId, person_id: randomUUID(), name: 'Home', person_name: 'Test', currency: 'TRY', time_zone: 'Europe/Istanbul' },
  });
});

test('an insert sent twice makes one record', async () => {
  const write = insertEntry(randomUUID());
  const first = await sendWrite(owner, write);
  await expect(sendWrite(owner, write)).resolves.toMatchObject(first ?? {});
});

test('an update works, can be sent again, and a change on the old version is a conflict', async () => {
  const row = (await sendWrite(owner, insertEntry(randomUUID()))) as AnyRow;
  const change = changeEntry(row, 1);
  const changed = await sendWrite(owner, change);
  expect(changed).toMatchObject({ amount_minor: 1 });
  expect(changed?.updated_at).not.toBe(row.updated_at);
  await expect(sendWrite(owner, change)).resolves.toMatchObject({ amount_minor: 1 });
  await expect(sendWrite(owner, changeEntry(row, 2))).rejects.toMatchObject({ kind: 'conflict', current: { amount_minor: 1 } });
});

test('removing works, also twice, and a later change finds it gone', async () => {
  const row = (await sendWrite(owner, insertEntry(randomUUID()))) as AnyRow;
  const remove: Write = { ...base('entries', entry), op: 'remove', id: row.id, values: { deleted_at: new Date().toISOString() }, base: row.updated_at };
  await sendWrite(owner, remove);
  await expect(sendWrite(owner, remove)).resolves.toBeNull();
  await expect(sendWrite(owner, changeEntry(row, 2))).rejects.toMatchObject({ kind: 'gone' });
  await expect(sendWrite(owner, { ...changeEntry(row, 2), base: null } as Write)).rejects.toMatchObject({ kind: 'gone' });
});

test('a list, its item and a tick go through, and ticking twice is harmless', async () => {
  const [listId, itemId] = [randomUUID(), randomUUID()];
  await sendWrite(owner, { ...base('lists', 'id,updated_at,name'), op: 'insert', id: listId, values: { name: 'Shop' } });
  await sendWrite(owner, { ...base('list_items', 'id,updated_at,name'), op: 'insert', id: itemId, values: { list_id: listId, name: 'Milk' } });
  const tick: Write = { ...base('', ''), op: 'call', fn: 'tick_item', args: { item_id: itemId, ticked: true } };
  await sendWrite(owner, tick);
  await sendWrite(owner, tick);
  const { data } = await owner.from('list_items').select('ticked_at').eq('id', itemId).single();
  expect(data?.ticked_at).toBeTruthy();
});

test('someone outside the space can neither add nor change', async () => {
  const row = (await sendWrite(owner, insertEntry(randomUUID()))) as AnyRow;
  await expect(sendWrite(outsider, insertEntry(randomUUID()))).rejects.toMatchObject({ kind: 'denied' });
  await expect(sendWrite(outsider, changeEntry(row, 1))).rejects.toMatchObject({ kind: 'gone' });
});

test('the action id reaches the database log', async () => {
  const write = insertEntry(randomUUID());
  await sendWrite(owner, write);
  const { data, error } = await owner.from('activity').select('*').eq('record_id', write.op === 'insert' ? write.id : '');
  expect(error).toBeNull();
  expect(JSON.stringify(data)).toContain(write.actionId);
});

test('a list comes a page at a time, filtered, and only for people in the space', async () => {
  await Promise.all(Array.from({ length: PAGE_SIZE + 5 }, () => sendWrite(owner, insertEntry(randomUUID()))));
  const request = {
    table: 'entries', columns: entry, spaceId, orderBy: 'created_at', ascending: false,
    filter: { currency: 'TRY', bill_id: null },
  };
  const { signal } = new AbortController();
  const first = await fetchPage(owner, request, 0, signal);
  const second = await fetchPage(owner, request, 1, signal);
  expect(first).toHaveLength(PAGE_SIZE);
  expect(second.length).toBeGreaterThanOrEqual(5);
  expect(new Set([...first, ...second].map((row) => row.id)).size).toBe(first.length + second.length);
  await expect(fetchPage(outsider, request, 0, signal)).resolves.toEqual([]);
});
