import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  getPublicSupabaseConfig,
  getServerSupabaseSecretKey,
} from "@/lib/env";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let adminClient: SupabaseClient<any> | null = null;

/**
 * Privileged server-only Supabase client (bypasses RLS).
 * MUST ONLY be used inside trusted server code (e.g. tenant provisioning,
 * staff creation, orphan Auth user cleanup).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createSupabaseAdminClient(): SupabaseClient<any> {
  if (adminClient) return adminClient;
  const { url } = getPublicSupabaseConfig();
  const secretKey = getServerSupabaseSecretKey();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  adminClient = createClient<any>(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  return adminClient;
}
