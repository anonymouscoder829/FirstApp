import { NextResponse } from "next/server";
import type { ZodTypeAny, output as ZodOutput } from "zod";
import { AppError, badRequest, validationError, type ApiErrorCode } from "./errors";

export interface ApiMeta {
  total?: number;
  page?: number;
  pageSize?: number;
}

export interface ApiSuccessBody<T> {
  ok: true;
  data: T;
  meta?: ApiMeta;
}

export interface ApiErrorBody {
  ok: false;
  error: {
    code: ApiErrorCode;
    message: string;
    details?: Record<string, string[]>;
  };
}

export function apiOk<T>(
  data: T,
  meta?: ApiMeta,
  init?: ResponseInit
): NextResponse<ApiSuccessBody<T>> {
  const body: ApiSuccessBody<T> = meta ? { ok: true, data, meta } : { ok: true, data };
  return NextResponse.json(body, {
    status: init?.status ?? 200,
    headers: {
      "Cache-Control": "no-store",
      ...init?.headers,
    },
  });
}

export function apiCreated<T>(data: T): NextResponse<ApiSuccessBody<T>> {
  return apiOk(data, undefined, { status: 201 });
}

export function apiError(err: AppError): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    },
    {
      status: err.status,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export function handleApiError(err: unknown): NextResponse<ApiErrorBody> {
  if (err instanceof AppError) {
    return apiError(err);
  }

  // Server-side structured logging without leaking secrets or stack traces to client.
  console.error("[API Error]", {
    message: err instanceof Error ? err.message : String(err),
    name: err instanceof Error ? err.name : "UnknownError",
  });

  return apiError(
    new AppError(500, "INTERNAL_ERROR", "An unexpected error occurred. Please try again.")
  );
}

/**
 * Safely parses JSON body and validates against a Zod schema.
 */
export async function parseJsonBody<TSchema extends ZodTypeAny>(
  request: Request,
  schema: TSchema
): Promise<ZodOutput<TSchema>> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw badRequest("Request body must be valid JSON.");
  }

  const result = schema.safeParse(raw);
  if (!result.success) {
    const details: Record<string, string[]> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.length > 0 ? issue.path.join(".") : "_root";
      if (!details[key]) details[key] = [];
      details[key].push(issue.message);
    }
    const firstMsg = result.error.issues[0]?.message || "Invalid request payload.";
    throw validationError(firstMsg, details);
  }

  return result.data as ZodOutput<TSchema>;
}

/**
 * Validates URL search params against a Zod schema.
 */
export function parseQueryParams<TSchema extends ZodTypeAny>(
  request: Request,
  schema: TSchema
): ZodOutput<TSchema> {
  const url = new URL(request.url);
  const raw: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    raw[key] = value;
  });

  const result = schema.safeParse(raw);
  if (!result.success) {
    const details: Record<string, string[]> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.length > 0 ? issue.path.join(".") : "_query";
      if (!details[key]) details[key] = [];
      details[key].push(issue.message);
    }
    throw validationError("Invalid query parameters.", details);
  }

  return result.data as ZodOutput<TSchema>;
}

/**
 * Wraps a Next.js Route Handler with consistent top-level exception handling.
 */
export function withApiHandler<TArgs extends unknown[]>(
  handler: (...args: TArgs) => Promise<Response>
): (...args: TArgs) => Promise<Response> {
  return async (...args: TArgs) => {
    try {
      return await handler(...args);
    } catch (err) {
      return handleApiError(err);
    }
  };
}
