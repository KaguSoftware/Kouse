import { DataError } from './errors';
import type { AnyRow, FailedWrite, Write } from './types';

const STORAGE_KEY = 'outbox';
const UNREADABLE_KEY = 'outbox-unreadable';
const MAX_SERVER_TRIES = 8;
const MAX_WAIT_MS = 60_000;
const MAX_STAMPS = 200;

type Storage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

type State = {
  /** Not sent yet, oldest first. */
  waiting: readonly Write[];
  /** Refused by the server. Kept until the person decides. */
  failed: readonly FailedWrite[];
  /** The `updated_at` each recent change got from the server, by local stamp. */
  stamps: Readonly<Record<string, string>>;
};

type Options = {
  storage: Storage;
  send: (write: Write) => Promise<AnyRow | null>;
  canSend: () => boolean;
  /** Runs just before a sent change leaves the list, so the saved copy already has it. */
  onSent: (write: Write, row: AnyRow | null) => void;
  onError: (error: unknown, write?: Write) => void;
};

const EMPTY: State = { waiting: [], failed: [], stamps: {} };

/** Stands in for `updated_at` until the server has given the real one. */
export const localStamp = (actionId: string) => `local:${actionId}`;

/**
 * The list of unsent changes. It is stored apart from the saved copy, because the saved copy may be thrown away at
 * any time and this may not. Changes are sent one at a time in the order they were made, so a list always reaches
 * the server before its items.
 */
export class Outbox {
  private state = EMPTY;
  private readonly listeners = new Set<() => void>();
  private saving: Promise<void> = Promise.resolve();
  private sending = false;
  private tries = 0;
  private serverTries = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly options: Options) {}

  getState = () => this.state;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  /** Reads what an earlier run of the app left. Call once at startup. */
  async load() {
    const { storage, onError } = this.options;
    const stored = await storage.getItem(STORAGE_KEY);
    if (!stored) return;
    try {
      const { waiting, failed, stamps } = JSON.parse(stored) as State;
      this.state = {
        waiting: [...waiting, ...this.state.waiting],
        failed: [...failed, ...this.state.failed],
        stamps: { ...stamps, ...this.state.stamps },
      };
      this.notify();
    } catch (error) {
      // Put it aside instead of overwriting it, so it can still be rescued.
      await storage.setItem(UNREADABLE_KEY, stored);
      onError(error);
    }
  }

  add(write: Write) {
    this.change({ waiting: [...this.state.waiting, write] });
    void this.flush();
  }

  /** Sends what is waiting. Safe to call at any time. */
  async flush() {
    if (this.sending) return;
    this.sending = true;
    clearTimeout(this.timer);
    try {
      for (let write = this.state.waiting[0]; write && this.options.canSend(); write = this.state.waiting[0]) {
        if (!(await this.sendOne(write))) return;
      }
    } finally {
      this.sending = false;
    }
  }

  /** Tries a refused change again. With `overwrite`, it replaces the version someone else saved. */
  retry(actionId: string, { overwrite = false } = {}) {
    const failure = this.state.failed.find((item) => item.write.actionId === actionId);
    if (!failure) return;
    let { write } = failure;
    if (overwrite && failure.current && 'base' in write) write = { ...write, base: failure.current.updated_at };
    this.change({
      waiting: [...this.state.waiting, write],
      failed: this.state.failed.filter((item) => item !== failure),
    });
    void this.flush();
  }

  discard(actionId: string) {
    this.change({ failed: this.state.failed.filter((item) => item.write.actionId !== actionId) });
  }

  /** Forgets everything. Only for signing out. */
  async clear() {
    clearTimeout(this.timer);
    this.resetTries();
    this.change(EMPTY);
    await this.saving;
    await this.options.storage.removeItem(UNREADABLE_KEY);
  }

  /** Resolves once the latest state is on the phone's storage. */
  saved() {
    return this.saving;
  }

  /** Returns false when sending has to pause. */
  private async sendOne(write: Write): Promise<boolean> {
    try {
      const row = await this.options.send(this.withRealBase(write));
      // Signed out while it was on its way: the lists were cleared, so leave them alone.
      if (!this.state.waiting.includes(write)) return true;
      this.options.onSent(write, row);
      this.change({ waiting: this.without(write), stamps: this.stampsWith(write, row) });
      this.resetTries();
      return true;
    } catch (error) {
      if (!this.state.waiting.includes(write)) return true;
      const kind = error instanceof DataError ? error.kind : 'invalid';
      if (kind === 'offline' || (kind === 'server' && this.serverTries < MAX_SERVER_TRIES)) {
        const wait = Math.min(1000 * 2 ** this.tries, MAX_WAIT_MS);
        this.tries = Math.min(this.tries + 1, 10);
        if (kind === 'server') this.serverTries += 1;
        this.timer = setTimeout(() => void this.flush(), wait);
        return false;
      }
      this.resetTries();
      const current = error instanceof DataError ? error.current : null;
      this.change({
        waiting: this.without(write),
        failed: [...this.state.failed, { write, kind, current }],
      });
      this.options.onError(error, write);
      return true;
    }
  }

  /** A change made on top of an unsent one uses the `updated_at` that one got from the server. */
  private withRealBase(write: Write): Write {
    if (!('base' in write) || !write.base?.startsWith('local:')) return write;
    const base = this.state.stamps[write.base];
    // The change it builds on was refused, so this one can't be applied safely either.
    if (!base) throw new DataError('blocked');
    return { ...write, base };
  }

  private stampsWith(write: Write, row: AnyRow | null) {
    if (!row) return this.state.stamps;
    const all = [...Object.entries(this.state.stamps), [localStamp(write.actionId), row.updated_at]];
    return Object.fromEntries(all.slice(-MAX_STAMPS)) as State['stamps'];
  }

  private resetTries() {
    this.tries = 0;
    this.serverTries = 0;
  }

  private without(write: Write) {
    return this.state.waiting.filter((item) => item !== write);
  }

  private change(next: Partial<State>) {
    this.state = { ...this.state, ...next };
    const snapshot = JSON.stringify(this.state);
    this.saving = this.saving
      .then(() => this.options.storage.setItem(STORAGE_KEY, snapshot))
      .catch((error: unknown) => this.options.onError(error));
    this.notify();
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }
}
