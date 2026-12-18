export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export const TOKEN_KEY = "caresync_token";

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string> | string[];
  constructor(message: string, status = 0, errors?: Record<string, string> | string[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function storeToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage failures (private mode, quota).
  }
}

type ApiOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  token?: string | null;
  timeoutMs?: number;
};

export async function api<T = Record<string, unknown>>(path: string, options: ApiOptions = {}): Promise<T> {
  const { body, token = getStoredToken(), timeoutMs = 25000, headers, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, {
      ...rest,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(headers || {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const text = await response.text();
    let data: Record<string, unknown> = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text };
    }

    if (!response.ok) {
      const message =
        typeof data.message === "string" && data.message
          ? data.message
          : response.status === 429
            ? "Too many requests. Please wait a moment and try again."
            : "Something went wrong. Please try again.";
      throw new ApiError(message, response.status, data.errors as Record<string, string> | string[] | undefined);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("The request timed out. Please check your connection and try again.", 408);
    }
    throw new ApiError(
      "Cannot reach the CareSync API. Make sure the server is running and NEXT_PUBLIC_API_URL is correct.",
      0
    );
  } finally {
    clearTimeout(timer);
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong. Please try again.";
}

/** Resolve a media path returned by the API into a usable browser URL. */
export function mediaUrl(value?: string | null): string {
  if (!value) return "";
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  // Bundled specialist portraits live in this app's public/ folder, so keep them on the client origin.
  if (value.startsWith("/images/") || value.startsWith("images/")) return `/${value.replace(/^\/?/, "")}`;
  return `${API_URL}${value.startsWith("/") ? value : `/${value}`}`;
}
