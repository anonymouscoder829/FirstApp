import { rateLimited } from "./errors";

interface BucketEntry {
  count: number;
  resetAt: number;
}

/**
 * Lightweight in-memory sliding-window rate limiter suitable for single-node
 * deployments and local dev. Replace backing store with Redis/Upstash when
 * scaling horizontally on Hostinger/VPS/serverless.
 */
const buckets = new Map<string, BucketEntry>();

export function assertRateLimit(
  key: string,
  options: { maxRequests: number; windowMs: number }
): void {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + options.windowMs });
    // Opportunistic cleanup to keep memory bounded
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) {
        if (v.resetAt <= now) buckets.delete(k);
      }
    }
    return;
  }

  if (existing.count >= options.maxRequests) {
    throw rateLimited();
  }

  existing.count += 1;
}

export function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
