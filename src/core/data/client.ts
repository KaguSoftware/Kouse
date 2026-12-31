import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { getConfig } from '@/core/config';

import { sessionStorage } from './session-storage';

const TIMEOUT_MS = 20_000;

/** Phones can hang on a dead connection for minutes, so every request gives up after a while and is tried again. */
const fetchWithTimeout: typeof fetch = async (input, init) => {
  const controller = new AbortController();
  const stop = () => controller.abort();
  const timer = setTimeout(stop, TIMEOUT_MS);
  init?.signal?.addEventListener('abort', stop);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    init?.signal?.removeEventListener('abort', stop);
  }
};

let client: SupabaseClient | undefined;

/** The database client. Not exported from core/data: screens use `defineRecords`. */
export function getClient() {
  if (client) return client;
  const config = getConfig();
  if (!config) throw new Error('The Supabase settings are missing. Copy .env.example to .env.local.');
  client = createClient(config.supabaseUrl, config.supabaseKey, {
    auth: { storage: sessionStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    global: { fetch: fetchWithTimeout },
  });
  return client;
}
