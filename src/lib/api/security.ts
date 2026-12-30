import "server-only";

import { badRequest, forbidden } from "./errors";

/**
 * CSRF defense-in-depth for cookie-authenticated mutating routes.
 * Checks that when an `Origin` header is present, its host matches `Host`
 * (or `x-forwarded-host`). Requests without `Origin` (e.g. same-origin curl /
 * server calls) continue relying on SameSite=Lax host-only cookies.
 */
export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  if (!origin) return;

  const host = (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    ""
  )
    .split(",")[0]
    ?.trim()
    .toLowerCase();

  if (!host) return;

  try {
    const originUrl = new URL(origin);
    const originHost = originUrl.host.toLowerCase();
    if (originHost !== host) {
      throw forbidden("Cross-origin request blocked.");
    }
  } catch (err) {
    if (err instanceof Error && err.name === "AppError") throw err;
    throw forbidden("Invalid request origin.");
  }
}

export interface DetectedImageType {
  mime: "image/jpeg" | "image/png" | "image/webp" | "image/gif";
  ext: "jpg" | "png" | "webp" | "gif";
}

/**
 * Verifies actual image file signature (magic bytes) — NEVER trusts client
 * `File.type` or filename extension. Explicitly rejects SVG/HTML/XML scripts.
 */
export function detectImageMagicType(bytes: Uint8Array): DetectedImageType | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }

  // GIF: GIF87a or GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return { mime: "image/gif", ext: "gif" };
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: "image/webp", ext: "webp" };
  }

  return null;
}

/**
 * Validates and normalizes a tenant-media storage object path, blocking
 * traversal (`..`), backslashes, null bytes, and cross-tenant prefixes.
 */
export function validateTenantMediaPath(
  tenantId: string,
  rawPath: string
): string {
  let decoded: string;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    throw badRequest("Malformed media path.");
  }

  const normalized = decoded.trim();
  if (
    !normalized ||
    normalized.includes("\0") ||
    normalized.includes("\\") ||
    normalized.includes("..") ||
    normalized.startsWith("/")
  ) {
    throw forbidden("Invalid media path.");
  }

  const expectedPrefix = `${tenantId}/`;
  if (!normalized.startsWith(expectedPrefix)) {
    throw forbidden("Cannot access media belonging to another business.");
  }

  return normalized;
}

/**
 * Extracts the `tenant-media` object path from a Supabase public URL, or
 * returns null if the URL does not belong to our Storage bucket.
 */
export function extractTenantMediaPathFromUrl(
  url: string | null | undefined,
  tenantId: string
): string | null {
  if (!url) return null;
  const marker = "/storage/v1/object/public/tenant-media/";
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const path = url.slice(idx + marker.length).split("?")[0] ?? "";
  if (!path.startsWith(`${tenantId}/`) || path.includes("..")) return null;
  return path;
}
