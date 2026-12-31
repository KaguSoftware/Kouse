import { createClient } from '@supabase/supabase-js';

import { sendWrite } from './send';
import type { Write } from './types';

type Call = { method: string; url: URL; headers: Headers; body: unknown };

/** A stand-in for the server: gives the listed answers in order and remembers what was asked. */
function server(...answers: { status: number; body?: unknown }[]) {
  const calls: Call[] = [];
  const client = createClient('http://localhost', 'key', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async (input, init) => {
        calls.push({
          method: init?.method ?? 'GET',
          url: new URL(String(input)),
          headers: new Headers(init?.headers),
          body: init?.body ? JSON.parse(String(init.body)) : null,
        });
        const answer = answers.shift();
        if (!answer) throw new TypeError('Network request failed');
        return new Response(JSON.stringify(answer.body ?? null), {
          status: answer.status,
          headers: { 'content-type': 'application/json' },
        });
      },
    },
  });
  return { client, calls };
}

const common = { v: 1, actionId: 'action', at: '2027-01-01T00:00:00Z', spaceId: 's', table: 'entries', id: 'r', columns: 'id,amount,updated_at' } as const;
const insert: Write = { ...common, op: 'insert', values: { amount: 5 } };
const update: Write = { ...common, op: 'update', values: { amount: 7 }, base: '2027-01-01T00:00:00.123456+00:00' };
const remove: Write = { ...common, op: 'remove', values: { deleted_at: 'now' }, base: null };
const row = { id: 'r', amount: 5, updated_at: 't1' };

test('an insert carries its id, space and action id', async () => {
  const { client, calls } = server({ status: 201, body: row });
  await expect(sendWrite(client, insert)).resolves.toEqual(row);
  expect(calls[0]).toMatchObject({ method: 'POST', body: { id: 'r', space_id: 's', amount: 5 } });
  expect(calls[0]?.headers.get('x-action-id')).toBe('action');
});

test('an insert whose first answer was lost succeeds the second time', async () => {
  const { client } = server({ status: 409, body: { code: '23505', message: '' } }, { status: 200, body: [row] });
  await expect(sendWrite(client, insert)).resolves.toEqual(row);
});

test('an update only matches the version the person saw, microseconds included', async () => {
  const { client, calls } = server({ status: 200, body: [{ ...row, amount: 7 }] });
  await sendWrite(client, update);
  expect(calls[0]?.url.searchParams.get('updated_at')).toBe('eq.2027-01-01T00:00:00.123456+00:00');
});

test('an update that was already applied is not a conflict', async () => {
  const applied = { ...row, amount: 7 };
  const { client } = server({ status: 200, body: [] }, { status: 200, body: [applied] });
  await expect(sendWrite(client, update)).resolves.toEqual(applied);
});

test('an update after someone else changed it is a conflict that shows their version', async () => {
  const { client } = server({ status: 200, body: [] }, { status: 200, body: [row] });
  await expect(sendWrite(client, update)).rejects.toMatchObject({ kind: 'conflict', current: row });
});

test('an update to a record that is gone says so', async () => {
  const { client } = server({ status: 200, body: [] }, { status: 200, body: [] });
  await expect(sendWrite(client, update)).rejects.toMatchObject({ kind: 'gone' });
});

test('removing something already removed succeeds', async () => {
  const { client } = server({ status: 200, body: [] }, { status: 200, body: [] });
  await expect(sendWrite(client, remove)).resolves.toBeNull();
});

test.each([
  [{ status: 403, body: { code: '42501' } }, 'denied'],
  [{ status: 401, body: { code: 'PGRST303' } }, 'server'],
  [{ status: 500, body: { code: 'XX000' } }, 'server'],
  [{ status: 400, body: { code: '23514' } }, 'invalid'],
])('tells apart what can be tried again: %j is %s', async (answer, kind) => {
  await expect(sendWrite(server(answer).client, insert)).rejects.toMatchObject({ kind });
});

test('no connection is "offline"', async () => {
  await expect(sendWrite(server().client, insert)).rejects.toMatchObject({ kind: 'offline' });
});
