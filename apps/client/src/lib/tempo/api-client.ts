import { logApiFailure } from "@/lib/tempo/telemetry";
import type { ApiErrorBody, ApiFieldErrors } from "@/lib/tempo/types";

export type ApiClientOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  redirectOnUnauthorized?: boolean;
  requestId?: string;
};

export class ApiClientError extends Error {
  code: string;
  fieldErrors?: ApiFieldErrors;
  requestId: string;
  status: number;

  constructor({
    code,
    fieldErrors,
    message,
    requestId,
    status,
  }: {
    code: string;
    fieldErrors?: ApiFieldErrors;
    message: string;
    requestId: string;
    status: number;
  }) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.fieldErrors = fieldErrors;
    this.requestId = requestId;
    this.status = status;
  }
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";

function resolveApiUrl(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

function isJsonResponse(response: Response) {
  return (
    response.headers.get("content-type")?.includes("application/json") ?? false
  );
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  const requestId = response.headers.get("x-request-id") ?? "unknown";

  if (!isJsonResponse(response)) {
    return new ApiClientError({
      code: response.status === 401 ? "UNAUTHENTICATED" : "HTTP_ERROR",
      message: response.statusText || "Request failed.",
      requestId,
      status: response.status,
    });
  }

  const body = (await response.json()) as Partial<ApiErrorBody>;
  const error = body.error;

  return new ApiClientError({
    code: error?.code ?? "HTTP_ERROR",
    fieldErrors: error?.fieldErrors,
    message: error?.message ?? response.statusText ?? "Request failed.",
    requestId: error?.requestId ?? requestId,
    status: response.status,
  });
}

function redirectToLogin() {
  if (typeof window === "undefined") {
    return;
  }

  const returnTo = encodeURIComponent(
    `${window.location.pathname}${window.location.search}`,
  );
  window.location.assign(`/auth/login?returnTo=${returnTo}`);
}

export async function apiFetch<T>(
  path: string,
  options: ApiClientOptions = {},
): Promise<T> {
  const {
    body,
    headers,
    redirectOnUnauthorized = true,
    requestId,
    ...init
  } = options;
  const requestHeaders = new Headers(headers);

  requestHeaders.set("accept", "application/json");

  if (requestId) {
    requestHeaders.set("x-request-id", requestId);
  }

  const requestInit: RequestInit = {
    credentials: "include",
    ...init,
    headers: requestHeaders,
  };

  if (body !== undefined) {
    requestHeaders.set("content-type", "application/json");
    requestInit.body = JSON.stringify(body);
  }

  const response = await fetch(resolveApiUrl(path), requestInit);

  if (!response.ok) {
    const error = await parseErrorResponse(response);
    logApiFailure(path, error);

    if (error.status === 401 && redirectOnUnauthorized) {
      redirectToLogin();
    }

    throw error;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (!isJsonResponse(response)) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const apiClient = {
  delete: <T>(path: string, options?: ApiClientOptions) =>
    apiFetch<T>(path, { ...options, method: "DELETE" }),
  get: <T>(path: string, options?: ApiClientOptions) =>
    apiFetch<T>(path, { ...options, method: "GET" }),
  patch: <T>(path: string, body?: unknown, options?: ApiClientOptions) =>
    apiFetch<T>(path, { ...options, body, method: "PATCH" }),
  post: <T>(path: string, body?: unknown, options?: ApiClientOptions) =>
    apiFetch<T>(path, { ...options, body, method: "POST" }),
  put: <T>(path: string, body?: unknown, options?: ApiClientOptions) =>
    apiFetch<T>(path, { ...options, body, method: "PUT" }),
};
