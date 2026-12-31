import { type InfiniteData, useInfiniteQuery } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';
import { useMemo, useSyncExternalStore } from 'react';

import { getClient } from './client';
import type { DataError } from './errors';
import { fetchPage, PAGE_SIZE } from './fetch-page';
import { type Filter, withUnsent } from './overlay';
import { outbox, type Page, queryClient, recordsKey } from './runtime';
import type { ArgsOf, ChangesOf, FunctionName, NewValuesOf, RecordBase, RecordTable, RowOf, Write } from './types';

type Options<T extends RecordTable, C extends keyof RowOf<T> & string> = {
  /** Only what the screens show. id, space_id, created_at and updated_at are always included. */
  columns: readonly C[];
  /**
   * When someone else changed the record first: 'ask' keeps both versions and lets the person choose, for money,
   * bills, events and documents. 'last-wins' is for ticks and list items.
   */
  whenChangedByOthers: 'ask' | 'last-wins';
};

type ListOptions<Row> = {
  /** Exact matches only. Must be columns listed in `columns`. */
  where?: Partial<Record<keyof Row & string, Filter[string]>>;
  orderBy?: keyof Row & string;
  ascending?: boolean;
};

const BASE_COLUMNS = ['id', 'space_id', 'created_at', 'updated_at'];

/** The way modules read and save one of their tables. Works offline: see docs/architecture/offline.md. */
export function defineRecords<T extends RecordTable, C extends keyof RowOf<T> & string>(table: T, options: Options<T, C>) {
  type Row = Pick<RowOf<T>, C> & RecordBase;
  const columns = [...new Set([...BASE_COLUMNS, ...options.columns])].join(',');
  const save = (spaceId: string, write: DistributiveOmit<Write, 'v' | 'actionId' | 'at' | 'spaceId'>) =>
    outbox.add({ v: 1, actionId: randomUUID(), at: new Date().toISOString(), spaceId, ...write });
  const baseOf = (row: RecordBase) => (options.whenChangedByOthers === 'ask' ? row.updated_at : null);

  return {
    useList(spaceId: string, { where = {}, orderBy = 'created_at', ascending = false }: ListOptions<Row> = {}) {
      const filter = where as Filter;
      const query = useInfiniteQuery<Page, DataError, InfiniteData<Page>, unknown[], number>({
        queryKey: [...recordsKey(spaceId, table), filter, orderBy, ascending],
        initialPageParam: 0,
        getNextPageParam: (last, _all, page) => (last.length < PAGE_SIZE ? undefined : page + 1),
        queryFn: ({ pageParam, signal }) => fetchPage(getClient(), { table, columns, spaceId, filter, orderBy, ascending }, pageParam, signal),
      });
      const { waiting } = useOutbox();
      const pages = query.data?.pages;
      const rows = useMemo(
        () => withUnsent(pages?.flat() ?? [], waiting.filter((w) => w.spaceId === spaceId), table, filter),
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `filter` is a new object on every render
        [pages, waiting, spaceId, JSON.stringify(filter)],
      );
      return {
        rows: rows as unknown as Row[],
        isLoading: query.isPending && query.fetchStatus !== 'paused',
        /** Nothing was ever saved on this phone, and there is no signal. */
        isOffline: query.isPending && query.fetchStatus === 'paused',
        error: query.data ? null : query.error,
        /** When the saved copy was fetched, in milliseconds. 0 when never. */
        fetchedAt: query.dataUpdatedAt,
        hasMore: query.hasNextPage,
        loadMore: () => void (query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()),
        refresh: () => void query.refetch(),
      };
    },

    /** Returns the new record's id at once. The change is sent when there is a signal. */
    create(spaceId: string, values: NewValuesOf<T>) {
      const id = randomUUID();
      save(spaceId, { op: 'insert', table, id, columns, values: { ...values } });
      return id;
    },

    /** Pass the record as the person saw it, so a change by someone else is noticed. */
    update(row: Row, changes: ChangesOf<T>) {
      save(row.space_id, { op: 'update', table, id: row.id, columns, values: { ...changes }, base: baseOf(row) });
    },

    /** Hides the record. The server erases it after 30 days. */
    remove(row: Row) {
      const values = { deleted_at: new Date().toISOString() };
      save(row.space_id, { op: 'remove', table, id: row.id, columns, values, base: baseOf(row) });
    },
  };
}

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** The changes that are waiting to be sent, and those that were refused and need a decision. */
export function useOutbox() {
  return useSyncExternalStore(outbox.subscribe, outbox.getState);
}

export const retryFailed = (actionId: string, options?: { overwrite?: boolean }) => outbox.retry(actionId, options);

export function discardFailed(actionId: string) {
  outbox.discard(actionId);
  void queryClient.invalidateQueries({ queryKey: ['records'] });
}

/**
 * Runs a database function that saves several things together. It waits for a signal like any other change, so the
 * function must be safe to run twice with the same input. Pass `shows` to let the person see the result at once.
 */
export function callLater<F extends FunctionName>(
  spaceId: string,
  fn: F,
  args: ArgsOf<F>,
  shows?: { table: RecordTable; id: string; values: Record<string, unknown> },
) {
  const values = args as Record<string, unknown>;
  outbox.add({ v: 1, op: 'call', actionId: randomUUID(), at: new Date().toISOString(), spaceId, fn, args: values, shows });
}
