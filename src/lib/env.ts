export function getPrimaryDomain(): string {
  return (process.env.NEXT_PUBLIC_PRIMARY_DOMAIN || "elite.com")
    .trim()
    .toLowerCase();
}

export function getPublicSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY environment variables."
    );
  }

  return { url, key };
}

export function getServerSupabaseSecretKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY environment variable."
    );
  }
  return key;
}

export function getActiveDataProvider(): "supabase" {
  const provider = (process.env.DATA_PROVIDER || "supabase").toLowerCase();
  if (provider === "supabase") return "supabase";
  throw new Error(
    `Unsupported DATA_PROVIDER "${provider}". Register an adapter in src/server/db/index.ts.`
  );
}
