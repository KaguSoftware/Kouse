import { useEffect, useState } from 'react';

import { getConfig } from '@/core/config';

import { getClient } from './client';
import { clearPhone, outbox } from './runtime';

export type Session = { status: 'loading' | 'signed-out' } | { status: 'signed-in'; userId: string };

export function useSession(): Session {
  const [session, setSession] = useState<Session>({ status: getConfig() ? 'loading' : 'signed-out' });
  useEffect(() => {
    if (!getConfig()) return;
    // Also fires once at the start with the stored login.
    const { data } = getClient().auth.onAuthStateChange((_event, next) => {
      setSession(next ? { status: 'signed-in', userId: next.user.id } : { status: 'signed-out' });
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}

/**
 * Signs out and clears this phone. Returns 'unsent-changes' without doing anything when changes would be lost: warn
 * the person, then call again with `discardUnsent`.
 */
export async function signOut({ discardUnsent = false } = {}): Promise<'done' | 'unsent-changes'> {
  const { waiting, failed } = outbox.getState();
  if (!discardUnsent && waiting.length + failed.length > 0) return 'unsent-changes';
  // 'local' works without a signal. The phone forgets the login either way.
  await getClient().auth.signOut({ scope: 'local' });
  await clearPhone();
  return 'done';
}
