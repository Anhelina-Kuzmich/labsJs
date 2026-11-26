export class HttpError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

const BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "https://dummyjson.com";
export const AUTH_TOKEN_STORAGE_KEY = "study_planner_access_token";

export function getStoredToken(): string | null {
  return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  requiresAuth?: boolean;
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, headers, requiresAuth = false, ...restOptions } = options;
  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;
  const url = `${BASE_URL}${normalizedEndpoint}`;

  const token = getStoredToken();
  const authHeaders: Record<string, string> = {};
  if (token && (requiresAuth || normalizedEndpoint.startsWith("/auth/me"))) {
    authHeaders.Authorization = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...restOptions,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders,
      ...headers,
    },
  };

  if (body !== undefined) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    let errorMessage = `Помилка HTTP ${response.status}`;
    try {
      const errorData = (await response.json()) as { message?: string };
      if (errorData && typeof errorData.message === "string") {
        errorMessage = errorData.message;
      }
    } catch {}
    throw new HttpError(response.status, errorMessage);
  }

  return (await response.json()) as T;
}

export const httpClient = {
  get: <T>(
    endpoint: string,
    options?: { signal?: AbortSignal; requiresAuth?: boolean }
  ) => request<T>(endpoint, { method: "GET", ...options }),

  post: <T>(
    endpoint: string,
    body: unknown,
    options?: { signal?: AbortSignal; requiresAuth?: boolean }
  ) => request<T>(endpoint, { method: "POST", body, ...options }),

  patch: <T>(
    endpoint: string,
    body: unknown,
    options?: { signal?: AbortSignal; requiresAuth?: boolean }
  ) => request<T>(endpoint, { method: "PATCH", body, ...options }),

  delete: <T>(
    endpoint: string,
    options?: { signal?: AbortSignal; requiresAuth?: boolean }
  ) => request<T>(endpoint, { method: "DELETE", ...options }),
};
