import { useAuthStore } from '../store/authStore';
import type { ProblemDetails } from './types';

const BASE_URL = 'https://gorest.co.in/public/v3';

/**
 * Every failed request becomes an ApiError, so callers can check `error.status`.
 * status 0 means there was no response at all (offline, DNS, blocked request).
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string | undefined;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

type QueryValue = string | number | boolean | null | undefined;

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** Query-string values. `undefined`, `null` and '' are left out of the URL. */
  query?: Record<string, QueryValue>;
  /** Sent as JSON. */
  body?: unknown;
  /** Use this token instead of the stored one. Only the login check needs this. */
  token?: string;
};

/**
 * The one place that talks to GoREST: builds the URL, attaches the Bearer token,
 * and turns network failures and HTTP errors into ApiError.
 */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', query, body } = options;
  // getState() reads the store outside React: this file is not a component.
  const token = options.token ?? useAuthStore.getState().token;

  const url = new URL(BASE_URL + path);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // fetch only throws when there is no response at all.
    throw new ApiError(0, "Couldn't reach GoREST. Check your connection and try again.", 'network_error');
  }

  if (!response.ok) {
    throw await toApiError(response);
  }

  // The body is JSON we trust to match T: this cast is the boundary between "any JSON" and our types.
  return (await response.json()) as T;
}

/** Reads GoREST's Problem Details body (if any) into an ApiError with a readable message. */
async function toApiError(response: Response): Promise<ApiError> {
  let problem: ProblemDetails = {};
  try {
    problem = (await response.json()) as ProblemDetails;
  } catch {
    // The body wasn't JSON (e.g. a proxy error page). Fall back to the status alone.
  }
  const message = problem.detail || problem.title || `Request failed with status ${response.status}.`;
  return new ApiError(response.status, message, problem.code);
}
