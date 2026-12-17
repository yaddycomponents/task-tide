import { useAuthStore } from '../store/authStore';
import type { ApiFieldError } from './types';

const BASE_URL = 'https://gorest.co.in/public/v3';

export class ApiError extends Error {
  status: number;
  errors: ApiFieldError[];

  constructor(message: string, status: number, errors: ApiFieldError[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

interface ApiFetchOptions extends RequestInit {
  tokenOverride?: string;
}

function getFriendlyMessage(status: number, fallback: string): string {
  switch (status) {
    case 401:
      return 'Your session token is invalid or expired. Please sign in again.';
    case 403:
      return 'This action is forbidden (read-only sample item or missing token scope).';
    case 404:
      return 'The requested resource was not found.';
    case 422:
      return 'Validation failed. Please check the highlighted fields.';
    case 429:
      return 'Too many requests to GoREST. Please wait a moment and retry.';
    default:
      return fallback;
  }
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { tokenOverride, headers: customHeaders, ...fetchOptions } = options;
  const token = tokenOverride ?? useAuthStore.getState().token;

  const headers = new Headers(customHeaders);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (fetchOptions.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...fetchOptions,
    headers,
  });

  if (response.status === 401 && !tokenOverride) {
    useAuthStore.getState().clearToken();
  }

  if (!response.ok) {
    let errors: ApiFieldError[] = [];
    let detailMessage = getFriendlyMessage(response.status, `Request failed (${response.status})`);

    try {
      const body = (await response.json()) as {
        message?: string;
        errors?: ApiFieldError[];
      };
      if (Array.isArray(body.errors)) {
        errors = body.errors;
      }
      if (typeof body.message === 'string' && body.message.trim()) {
        detailMessage = body.message;
      }
    } catch {
      // Ignore JSON parse errors on non-JSON error responses.
    }

    throw new ApiError(detailMessage, response.status, errors);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
