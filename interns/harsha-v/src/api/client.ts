import { useAuthStore } from '../store/authStore';
import type { ApiErrorResponse, Page, Task } from './types';

const BASE_URL = 'https://gorest.co.in/public/v3';

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function parseFieldErrors(payload: ApiErrorResponse | null): Record<string, string> {
  if (!payload?.errors?.length) {
    return {};
  }

  const mapped: Record<string, string> = {};
  for (const item of payload.errors) {
    const rawKey = item.pointer ?? item.field ?? '';
    const fieldName = rawKey.replace(/^\//, '');
    if (fieldName && item.detail) {
      mapped[fieldName] = item.detail;
    }
  }
  return mapped;
}

function getFriendlyMessage(status: number, payload: ApiErrorResponse | null): string {
  if (status === 401) {
    return 'Invalid or expired GoREST token. Please check your token and try again.';
  }
  if (status === 403) {
    return 'Permission denied. Check that your token has tasks:read and tasks:write scopes.';
  }
  if (status === 404) {
    return 'The requested resource was not found.';
  }
  if (status === 422) {
    return 'Please fix the highlighted validation errors.';
  }
  if (status === 429) {
    return 'Too many requests to GoREST. Please wait a moment and try again.';
  }
  return payload?.message || `Request failed with status ${status}.`;
}

export interface RequestOptions extends RequestInit {
  tokenOverride?: string;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { tokenOverride, headers, body, ...rest } = options;
  const activeToken = tokenOverride ?? useAuthStore.getState().token;

  const requestHeaders = new Headers(headers);
  if (body && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (activeToken) {
    requestHeaders.set('Authorization', `Bearer ${activeToken}`);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
    body,
  });

  if (!response.ok) {
    let payload: ApiErrorResponse | null = null;
    try {
      payload = (await response.json()) as ApiErrorResponse;
    } catch {
      payload = null;
    }

    if (response.status === 401 && !tokenOverride) {
      useAuthStore.getState().clearToken();
    }

    const fieldErrors = parseFieldErrors(payload);
    throw new ApiError(getFriendlyMessage(response.status, payload), response.status, fieldErrors);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function verifyToken(token: string): Promise<void> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new ApiError('Please paste your GoREST token.', 400);
  }

  await apiRequest<Page<Task>>('/tasks?page[size]=1', {
    tokenOverride: cleanToken,
  });
}
