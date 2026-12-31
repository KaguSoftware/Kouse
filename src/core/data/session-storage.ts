import * as SecureStore from 'expo-secure-store';

// The phone's secure storage may refuse values over about 2 KB, and a login session is larger, so it is split up.
const CHUNK = 1800;
const name = (key: string, part: number | 'count') => `${key.replace(/[^\w.-]/g, '_')}.${part}`;

async function chunkCount(key: string) {
  return Number((await SecureStore.getItemAsync(name(key, 'count'))) ?? 0);
}

/** Keeps the login session in the phone's secure storage, in the form the Supabase client expects. */
export const sessionStorage = {
  async getItem(key: string) {
    const count = await chunkCount(key);
    if (count === 0) return null;
    const parts = await Promise.all(Array.from({ length: count }, (_, i) => SecureStore.getItemAsync(name(key, i))));
    return parts.every((part) => part !== null) ? parts.join('') : null;
  },

  async setItem(key: string, value: string) {
    const before = await chunkCount(key);
    const parts = value.match(new RegExp(`[\\s\\S]{1,${CHUNK}}`, 'g')) ?? [];
    await Promise.all(parts.map((part, i) => SecureStore.setItemAsync(name(key, i), part)));
    await SecureStore.setItemAsync(name(key, 'count'), String(parts.length));
    for (let i = parts.length; i < before; i++) await SecureStore.deleteItemAsync(name(key, i));
  },

  async removeItem(key: string) {
    const count = await chunkCount(key);
    await SecureStore.deleteItemAsync(name(key, 'count'));
    for (let i = 0; i < count; i++) await SecureStore.deleteItemAsync(name(key, i));
  },
};
