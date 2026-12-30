import "server-only";

import { getActiveDataProvider } from "@/lib/env";
import type { BackendAdapter } from "./contract";
import { SupabaseBackendAdapter } from "./supabase/adapter";

let cachedAdapter: BackendAdapter | null = null;

/**
 * Single provider factory for the entire backend.
 * Swap `DATA_PROVIDER` (and register a new adapter here) to move from Supabase
 * to Hostinger Postgres/MySQL + local/S3 storage without touching API routes.
 */
export function getBackend(): BackendAdapter {
  if (cachedAdapter) return cachedAdapter;

  const provider = getActiveDataProvider();
  switch (provider) {
    case "supabase":
      cachedAdapter = new SupabaseBackendAdapter();
      return cachedAdapter;
  }
}
