import { useAuthStore } from '../store';
import { queryClient } from '../queryClient';
import type { ApiErrorResponse, ValidationErrorItem } from './types';

const GOREST_BASE_URL = 'https://gorest.co.in/public/v3';

export class ApiError extends Error {
  status: number;
  errors: ValidationErrorItem[];

  constructor(status: number, message: string, errors: ValidationErrorItem[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function parseErrorBody(response: Response): Promise<ApiErrorResponse | null> {
  try {
    return (await response.json()) as ApiErrorResponse;
  } catch {
    return null;
  }
}

function buildApiError(
  status: number,
  body: ApiErrorResponse | null,
  logout: () => void
): ApiError {
  const errors = body?.errors ?? [];
  const serverMessage = body?.detail ?? body?.message ?? errors[0]?.detail;

  switch (status) {
    case 401:
      logout();
      queryClient.clear();
      return new ApiError(401, 'Your session has expired or the token is invalid.', errors);
    case 403:
      return new ApiError(
        403,
        serverMessage ?? 'You do not have permission to perform this action.',
        errors
      );
    case 404:
      return new ApiError(404, serverMessage ?? 'The requested resource was not found.', errors);
    case 422:
      return new ApiError(
        422,
        serverMessage ?? 'Validation failed. Please check the highlighted fields.',
        errors
      );
    case 429:
      return new ApiError(
        429,
        'Too many requests to GoREST. Please wait a moment and try again.',
        errors
      );
    default:
      return new ApiError(status, serverMessage ?? `Request failed (HTTP ${status}).`, errors);
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { token, logout } = useAuthStore.getState();

  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${GOREST_BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(0, 'Network error. Please check your connection and try again.');
  }

  if (!response.ok) {
    const body = await parseErrorBody(response);
    throw buildApiError(response.status, body, logout);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
