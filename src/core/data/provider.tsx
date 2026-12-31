import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { type ReactNode, useEffect, useState } from 'react';

import { reportError } from '@/core/observability';

import { outbox, persister, queryClient, SAVED_COPY_MAX_AGE, startRuntime } from './runtime';

const persistOptions = {
  persister,
  maxAge: SAVED_COPY_MAX_AGE,
  dehydrateOptions: { shouldDehydrateMutation: () => false },
};

/** Wraps the whole app. Shows nothing until the unsent changes are read, which takes a few milliseconds. */
export function DataProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    outbox
      .load()
      .catch((error: unknown) => reportError(error, { where: 'outbox.load' }))
      .finally(() => {
        if (gone) return;
        stop = startRuntime();
        setReady(true);
      });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  if (!ready) return null;
  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      {children}
    </PersistQueryClientProvider>
  );
}
