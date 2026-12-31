/** Settings baked into the app at build time. All of them are public. See .env.example. */
export function getConfig() {
  // Expo only replaces these when they are written out in full.
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) return null;
  return { supabaseUrl, supabaseKey };
}
