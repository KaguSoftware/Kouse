import type { Database } from './database.types';

type Tables = Database['public']['Tables'];

/** Columns every record has. The database sets both times. */
export type RecordBase = { id: string; space_id: string; created_at: string; updated_at: string };

/** Tables whose rows belong to a space. Only these work with `defineRecords`. */
export type RecordTable = {
  [T in keyof Tables]: Tables[T] extends { Row: RecordBase } ? T & string : never;
}[keyof Tables];

type Shape<T extends RecordTable> = Tables[T] extends { Row: infer Row; Insert: infer Insert; Update: infer Update }
  ? { row: Row; insert: Insert; update: Update }
  : never;

// Set by the phone or the database, never by a screen.
type Managed = 'id' | 'space_id' | 'created_by' | 'created_at' | 'updated_at' | 'deleted_at';

export type RowOf<T extends RecordTable> = Shape<T>['row'] & RecordBase;
export type NewValuesOf<T extends RecordTable> = Omit<Shape<T>['insert'], Managed>;
export type ChangesOf<T extends RecordTable> = Omit<Shape<T>['update'], Managed>;

type Functions = Database['public']['Functions'];
export type FunctionName = keyof Functions & string;
export type ArgsOf<F extends FunctionName> = Functions[F] extends { Args: infer Args } ? Args : never;

/** A row whose table isn't known, as the shared code sees it. */
export type AnyRow = Record<string, unknown> & { id: string; updated_at: string };

/**
 * One unsent change. It is stored on the phone and must stay readable after an app update, so only add optional
 * fields. For anything else, raise `v` and convert old ones in `Outbox.load`.
 */
export type Write = {
  v: 1;
  /** Follows the change from the tap to the database log. */
  actionId: string;
  /** When the person did it, by the phone's clock. */
  at: string;
  spaceId: string;
} & (
  | { op: 'insert'; table: string; id: string; columns: string; values: Record<string, unknown> }
  | {
      op: 'update' | 'remove';
      table: string;
      id: string;
      columns: string;
      values: Record<string, unknown>;
      /** The `updated_at` the person saw, or null when the last change simply wins. */
      base: string | null;
    }
  | {
      op: 'call';
      fn: string;
      args: Record<string, unknown>;
      /** What the person should see until it is sent. */
      shows?: { table: string; id: string; values: Record<string, unknown> };
    }
);

export type FailedWrite = {
  write: Write;
  kind: 'conflict' | 'gone' | 'denied' | 'invalid' | 'server' | 'blocked';
  /** On a conflict, the version someone else saved first. */
  current: AnyRow | null;
};
