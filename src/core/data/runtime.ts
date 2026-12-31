import NetInfo from '@react-native-community/netinfo';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { focusManager, type InfiniteData, onlineManager, QueryClient } from '@tanstack/react-query';
import storage from 'expo-sqlite/kv-store';
import { AppState } from 'react-native';

import { getConfig } from '@/core/config';
import { reportError } from '@/core/observability';

import { getClient } from './client';
import { DataError } from './errors';
import { Outbox } from './outbox';
import { type Filter, matches } from './overlay';
import { sendWrite } from './send';
import type { AnyRow, Write } from './types';

const DAY_MS = 24 * 60 * 60 * 1000;
const OWNER_KEY = 'owner';

/** How long the saved copy is kept. Unsent changes have no limit. */
export const SAVED_COPY_MAX_AGE = 14 * DAY_MS;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: SAVED_COPY_MAX_AGE,
      retry: (count, error) => count < 3 && error instanceof DataError && ['offline', 'server'].includes(error.kind),
    },
  },
});

export const persister = createAsyncStoragePersister({ storage, key: 'saved-copy' });

export type Page = AnyRow[];
export const recordsKey = (spaceId: string, table?: string) => ['records', spaceId, ...(table ? [table] : [])];

let signedIn = false;

export const outbox = new Outbox({
  storage,
  send: (write) => sendWrite(getClient(), write),
  canSend: () => signedIn && onlineManager.isOnline(),
  onSent: putInSavedCopy,
  onError: (error, write) => reportError(error, { where: 'outbox', actionId: write?.actionId }),
});

/** Adds a sent change to the saved lists at once, then fetches them again when nothing is waiting. */
function putInSavedCopy(write: Write, row: AnyRow | null) {
  const { spaceId } = write;
  const change = write.op !== 'call' ? write : write.shows && { ...write.shows, op: 'update' as const };
  if (change) {
    const { id, op, table } = change;
    for (const [key] of queryClient.getQueriesData({ queryKey: recordsKey(spaceId, table) })) {
      const filter = key[3] as Filter;
      queryClient.setQueryData<InfiniteData<Page>>(key, (saved) => {
        if (!saved) return saved;
        const values = write.op === 'call' ? change.values : row;
        const stays = (merged: Record<string, unknown>) => values !== null && op !== 'remove' && matches(merged, filter);
        const pages = saved.pages.map((page) =>
          page.flatMap((old) => {
            if (old.id !== id) return [old];
            const merged = { ...old, ...values };
            return stays(merged) ? [merged] : [];
          }),
        );
        if (op === 'insert' && row && stays(row) && !pages.some((page) => page.some((old) => old.id === id))) {
          pages[0] = [row, ...(pages[0] ?? [])];
        }
        return { ...saved, pages };
      });
    }
  }
  const isLast = outbox.getState().waiting.length === 1;
  if (isLast || write.op === 'call') void queryClient.invalidateQueries({ queryKey: recordsKey(spaceId) });
}

export async function clearPhone() {
  queryClient.clear();
  await Promise.all([persister.removeClient(), outbox.clear()]);
}

/** Makes sure nobody sees what the last person on this phone left behind. */
async function claimPhone(userId: string) {
  const owner = await storage.getItem(OWNER_KEY);
  if (owner && owner !== userId) await clearPhone();
  await storage.setItem(OWNER_KEY, userId);
}

/** Connects the data layer to the network, the login and the app going to the background. Returns the undo. */
export function startRuntime() {
  onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((state) => setOnline(state.isConnected !== false)),
  );
  const stops = [onlineManager.subscribe(() => void outbox.flush())];

  const auth = getConfig() ? getClient().auth : null;
  const appState = AppState.addEventListener('change', (state) => {
    const active = state === 'active';
    focusManager.setFocused(active);
    if (active) {
      void auth?.startAutoRefresh();
      void outbox.flush();
    } else {
      void auth?.stopAutoRefresh();
    }
  });
  stops.push(() => appState.remove());

  if (auth) {
    // Supabase must not be called from inside this callback, or it can lock up. Nothing here does.
    const { data } = auth.onAuthStateChange((_event, session) => {
      signedIn = false;
      if (!session) return;
      claimPhone(session.user.id)
        .then(() => {
          signedIn = true;
          return outbox.flush();
        })
        .catch((error: unknown) => reportError(error, { where: 'claimPhone' }));
    });
    stops.push(() => data.subscription.unsubscribe());
  }
  return () => stops.forEach((stop) => stop());
}
