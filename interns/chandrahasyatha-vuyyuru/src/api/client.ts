import { useAuthStore } from '../store';
import { queryClient } from './queryClient';
import type { ApiFieldError, ApiProblemDetails } from './types';

const GOREST_BASE_URL = 'https://gorest.co.in/public/v3';

export class ApiError extends Error {
  status: number;
  fieldErrors: ApiFieldError[];
  code?: string;

  constructor(
    status: number,
    message: string,
    fieldErrors: ApiFieldError[] = [],
    code?: string
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.code = code;
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, 'headers'> {
  tokenOverride?: string;
  headers?: Record<string, string>;
}

function getDefaultErrorMessage(status: number, problem?: ApiProblemDetails): string {
  if (status === 401) {
    return 'Invalid or expired token. Please sign in again.';
  }
  if (status === 403) {
    return problem?.detail ?? 'Action forbidden (this sample item may be read-only or your token is missing a scope).';
  }
  if (status === 404) {
    return 'The requested item was not found.';
  }
  if (status === 422) {
    return problem?.detail ?? 'Please check the highlighted fields.';
  }
  if (status === 429) {
    return 'GoREST rate limit reached. Please wait a moment and try again.';
  }
  return problem?.detail ?? `Request failed (HTTP ${status}).`;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { tokenOverride, headers: customHeaders, body, ...restOptions } = options;
  const token = tokenOverride ?? useAuthStore.getState().token;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...customHeaders,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(`${GOREST_BASE_URL}${path}`, {
      ...restOptions,
      headers,
      body,
    });
  } catch {
    throw new ApiError(
      0,
      'Network error while contacting GoREST. Please check your connection and try again.'
    );
  }

  if (!response.ok) {
    let problem: ApiProblemDetails | undefined;
    try {
      problem = (await response.json()) as ApiProblemDetails;
    } catch {
      problem = undefined;
    }

    if (response.status === 401) {
      useAuthStore.getState().clearToken();
      queryClient.clear();
    }

    const message = getDefaultErrorMessage(response.status, problem);
    throw new ApiError(response.status, message, problem?.errors ?? [], problem?.code);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
