export interface ApiErrorShape {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, string[]>;

  constructor(status: number, error: ApiErrorShape) {
    super(error.message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = error.code;
    this.details = error.details;
  }
}

export async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<{ data: T; meta?: { total?: number; page?: number; pageSize?: number } }> {
  const isFormData = options?.body instanceof FormData;
  const headers = new Headers(options?.headers);
  if (!isFormData && options?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError(0, {
      code: "NETWORK_ERROR",
      message: "Unable to reach the server. Check your connection and try again.",
    });
  }

  let json: unknown = null;
  try {
    json = await response.json();
  } catch {
    throw new ApiClientError(response.status, {
      code: "INVALID_RESPONSE",
      message: `Unexpected server response (${response.status}).`,
    });
  }

  const envelope = json as {
    ok?: boolean;
    data?: T;
    meta?: { total?: number; page?: number; pageSize?: number };
    error?: ApiErrorShape;
  };

  if (!response.ok || !envelope.ok) {
    throw new ApiClientError(
      response.status,
      envelope.error ?? {
        code: "REQUEST_FAILED",
        message: "Request failed. Please try again.",
      }
    );
  }

  return { data: envelope.data as T, meta: envelope.meta };
}
