export type ApiErrorCode =
  | "BAD_REQUEST"
  | "VALIDATION_ERROR"
  | "UNAUTHENTICATED"
  | "INVALID_CREDENTIALS"
  | "FORBIDDEN"
  | "PASSWORD_CHANGE_REQUIRED"
  | "SECTION_DISABLED"
  | "FEATURE_DISABLED"
  | "NOT_FOUND"
  | "CONFLICT"
  | "PAYLOAD_TOO_LARGE"
  | "RATE_LIMITED"
  | "TENANT_INACTIVE"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: Record<string, string[]>;

  constructor(
    status: number,
    code: ApiErrorCode,
    message: string,
    details?: Record<string, string[]>
  ) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function badRequest(
  message: string,
  details?: Record<string, string[]>
): AppError {
  return new AppError(400, "BAD_REQUEST", message, details);
}

export function validationError(
  message = "Please check the highlighted fields.",
  details?: Record<string, string[]>
): AppError {
  return new AppError(400, "VALIDATION_ERROR", message, details);
}

export function unauthorized(message = "Authentication required."): AppError {
  return new AppError(401, "UNAUTHENTICATED", message);
}

export function forbidden(
  message = "You do not have permission to perform this action."
): AppError {
  return new AppError(403, "FORBIDDEN", message);
}

export function notFound(message = "Requested resource not found."): AppError {
  return new AppError(404, "NOT_FOUND", message);
}

export function conflict(
  message: string,
  details?: Record<string, string[]>
): AppError {
  return new AppError(409, "CONFLICT", message, details);
}

export function payloadTooLarge(message: string): AppError {
  return new AppError(413, "PAYLOAD_TOO_LARGE", message);
}

export function rateLimited(
  message = "Too many requests. Please wait a moment and try again."
): AppError {
  return new AppError(429, "RATE_LIMITED", message);
}

export function tenantInactive(
  message = "This website is currently unavailable."
): AppError {
  return new AppError(503, "TENANT_INACTIVE", message);
}

interface PostgresLikeError {
  code?: string;
  message?: string;
  details?: string;
}

/**
 * Translates PostgreSQL / PostgREST errors into safe, user-facing AppErrors
 * without leaking table structures, SQL fragments, or stack traces.
 */
export function mapDatabaseError(err: unknown, fallbackMessage: string): AppError {
  if (err instanceof AppError) return err;

  const pg = err as PostgresLikeError | null;
  const code = pg?.code ?? "";

  switch (code) {
    case "23505":
      return conflict("A record with this value already exists.");
    case "23503":
      return badRequest("Referenced record does not exist or cannot be removed.");
    case "23514":
    case "22023":
    case "22P02":
      return validationError(pg?.message || "Invalid input value.");
    case "28000":
      return unauthorized();
    case "42501":
      return forbidden("You do not have permission to modify this resource.");
    case "PGRST116":
    case "P0002":
      return notFound();
    case "57014":
      console.error("[DB Error] Query timed out", { code, message: pg?.message, details: pg?.details });
      return new AppError(504, "INTERNAL_ERROR", "Database request timed out. Please try again.");
    default: {
      const msg = String(pg?.message ?? "");
      console.error("[DB Error]", {
        code: code || undefined,
        message: msg || undefined,
        details: pg?.details || undefined,
        fallbackMessage,
      });
      if (/fetch failed|ECONNRESET|ETIMEDOUT|UND_ERR|network/i.test(msg)) {
        return new AppError(
          503,
          "INTERNAL_ERROR",
          "Could not reach the database right now. Check your connection and try again."
        );
      }
      return new AppError(500, "INTERNAL_ERROR", fallbackMessage);
    }
  }
}
