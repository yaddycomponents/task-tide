import { useAuthStore } from '../store';
import type { ProblemDetails } from './types';

const BASE_URL = 'https://gorest.co.in/public/v3';

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function isProblemDetails(value: unknown): value is ProblemDetails {
  return typeof value === 'object' && value !== null;
}

function toApiError(status: number, statusText: string, body: unknown): ApiError {
  if (!isProblemDetails(body)) {
    return new ApiError(status, statusText || `Request failed with status ${status}`);
  }

  const fieldErrors: Record<string, string> = {};
  if (Array.isArray(body.errors)) {
    for (const item of body.errors) {
      if (typeof item.pointer === 'string' && typeof item.detail === 'string') {
        // GoREST v3 uses JSON Pointers like "/title" or "/due_on".
        const field = item.pointer.replace(/^\//, '');
        if (field && !fieldErrors[field]) {
          fieldErrors[field] = item.detail;
        }
      }
    }
  }

  const message =
    body.detail ||
    body.title ||
    statusText ||
    `Request failed with status ${status}`;

  return new ApiError(status, message, fieldErrors);
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  const headers = new Headers(init.headers);

  headers.set('Accept', 'application/json');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    const errorBody: unknown = await response.json().catch(() => null);
    throw toApiError(response.status, response.statusText, errorBody);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function getFriendlyErrorMessage(
  error: unknown,
  fallback = 'An unexpected error occurred.'
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return 'GoREST rejected your token (401). Sign in again with a valid access token.';
    }
    if (error.status === 403) {
      return 'Permission denied (403). Your token may lack the required scope, or this record is read-only.';
    }
    if (error.status === 404) {
      return 'This item does not exist or may have been deleted.';
    }
    if (error.status === 429) {
      return 'Too many requests to GoREST (429). Wait a few seconds and retry.';
    }
    return error.message;
  }

  return error instanceof Error ? error.message : fallback;
}
