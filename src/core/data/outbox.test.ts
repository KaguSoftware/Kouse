import { DataError } from './errors';
import { Outbox } from './outbox';
import type { AnyRow, Write } from './types';

const update = (actionId: string, base: string | null = 't0'): Write => ({
  v: 1, op: 'update', actionId, at: '2027-01-01T00:00:00Z', spaceId: 's', table: 'entries', id: 'row', columns: 'id', values: { a: actionId }, base,
});

function setup(stored = new Map<string, string>()) {
  let online = true;
  const sent: Write[] = [];
  const answers: (AnyRow | Error)[] = [];
  const errors: unknown[] = [];
  const outbox = new Outbox({
    storage: {
      getItem: async (key) => stored.get(key) ?? null,
      setItem: async (key, value) => void stored.set(key, value),
      removeItem: async (key) => void stored.delete(key),
    },
    canSend: () => online,
    send: async (write) => {
      sent.push(write);
      const answer = answers.shift() ?? { id: 'row', updated_at: `server-${sent.length}` };
      if (answer instanceof Error) throw answer;
      return answer;
    },
    onSent: () => {},
    onError: (error) => errors.push(error),
  });
  return { outbox, sent, answers, errors, stored, setOnline: (value: boolean) => (online = value) };
}

const settle = () => jest.advanceTimersByTimeAsync(0);

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('a change made offline survives closing the app and is sent once', async () => {
  const first = setup();
  first.setOnline(false);
  first.outbox.add(update('a'));
  await first.outbox.saved();
  expect(first.sent).toHaveLength(0);

  const second = setup(first.stored);
  await second.outbox.load();
  await second.outbox.flush();
  await second.outbox.flush();
  expect(second.sent.map((write) => write.actionId)).toEqual(['a']);
  expect(second.outbox.getState().waiting).toEqual([]);

  await second.outbox.saved();
  const third = setup(second.stored);
  await third.outbox.load();
  await third.outbox.flush();
  expect(third.sent).toHaveLength(0);
});

test('two offline edits to one record do not conflict with each other', async () => {
  const { outbox, sent, setOnline } = setup();
  setOnline(false);
  outbox.add(update('a'));
  outbox.add(update('b', 'local:a'));
  setOnline(true);
  await outbox.flush();
  expect(sent.map((write) => 'base' in write && write.base)).toEqual(['t0', 'server-1']);
});

test('waits and tries again when there is no answer, keeping the order', async () => {
  const { outbox, sent, answers } = setup();
  answers.push(new DataError('offline'));
  outbox.add(update('a'));
  outbox.add(update('b'));
  await settle();
  expect(sent.map((write) => write.actionId)).toEqual(['a']);
  await jest.advanceTimersByTimeAsync(1000);
  expect(sent.map((write) => write.actionId)).toEqual(['a', 'a', 'b']);
});

test('no signal never counts as a refusal, however long it lasts', async () => {
  const { outbox, answers } = setup();
  answers.push(...Array.from({ length: 30 }, () => new DataError('offline')));
  outbox.add(update('a'));
  await jest.advanceTimersByTimeAsync(48 * 60 * 60 * 1000);
  expect(outbox.getState()).toMatchObject({ waiting: [], failed: [] });
});

test('a change that always breaks the server is set aside so others get through', async () => {
  const { outbox, sent, answers } = setup();
  answers.push(...Array.from({ length: 9 }, () => new DataError('server')));
  outbox.add(update('a'));
  outbox.add(update('b'));
  await jest.advanceTimersByTimeAsync(10 * 60 * 1000);
  expect(sent.at(-1)?.actionId).toBe('b');
  expect(outbox.getState().failed).toMatchObject([{ kind: 'server', write: { actionId: 'a' } }]);
});

test('a conflict keeps both versions, and the person can overwrite', async () => {
  const { outbox, sent, answers, errors } = setup();
  const current = { id: 'row', updated_at: 'theirs', a: 'other' };
  answers.push(new DataError('conflict', undefined, current));
  outbox.add(update('a'));
  await settle();
  expect(outbox.getState().failed).toMatchObject([{ kind: 'conflict', current, write: { values: { a: 'a' } } }]);
  expect(errors).toHaveLength(1);

  outbox.retry('a', { overwrite: true });
  await settle();
  expect(sent.at(-1)).toMatchObject({ base: 'theirs' });
  expect(outbox.getState()).toMatchObject({ waiting: [], failed: [] });
});

test('an edit on top of a refused one is refused too, not applied blindly', async () => {
  const { outbox, sent, answers } = setup();
  answers.push(new DataError('denied'));
  outbox.add(update('a'));
  outbox.add(update('b', 'local:a'));
  await settle();
  expect(sent).toHaveLength(1);
  expect(outbox.getState().failed.map((item) => item.kind)).toEqual(['denied', 'blocked']);
});

test('an unreadable list is put aside, not thrown away', async () => {
  const { outbox, stored, errors } = setup(new Map([['outbox', '{broken']]));
  await outbox.load();
  expect(stored.get('outbox-unreadable')).toBe('{broken');
  expect(errors).toHaveLength(1);
});

test('signing out leaves nothing behind, even while something is being sent', async () => {
  const { outbox, stored } = setup();
  outbox.add(update('a'));
  await outbox.clear();
  await settle();
  expect(outbox.getState()).toEqual({ waiting: [], failed: [], stamps: {} });
  await outbox.saved();
  expect(stored.get('outbox')).not.toContain('row');
});
