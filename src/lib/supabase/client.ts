import { createBrowserClient } from "@supabase/ssr";
import { getPublicSupabaseConfig } from "@/lib/env";

let cachedClient: ReturnType<typeof createBrowserClient> | null = null;

/**
 * Browser-side Supabase client (uses publishable key only; respects RLS).
 */
export function createSupabaseBrowserClient() {
  if (cachedClient) return cachedClient;
  const { url, key } = getPublicSupabaseConfig();
  cachedClient = createBrowserClient(url, key);
  return cachedClient;
}
