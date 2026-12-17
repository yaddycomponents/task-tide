import { useAuthStore } from '../store';
import { queryClient } from './queryClient';
import type { ApiErrorPayload, ValidationErrorItem } from './types';

export const GOREST_BASE_URL = 'https://gorest.co.in/public/v3';

export class ApiError extends Error {
  status: number;
  code?: string;
  errors: ValidationErrorItem[];
  fieldErrors: Record<string, string>;

  constructor(
    message: string,
    status: number,
    options?: {
      code?: string;
      errors?: ValidationErrorItem[];
    },
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = options?.code;
    this.errors = options?.errors ?? [];
    this.fieldErrors = mapPointerErrors(this.errors);
  }
}

function mapPointerErrors(errors: ValidationErrorItem[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (const item of errors) {
    const rawKey = item.pointer ?? item.field;
    if (!rawKey) continue;
    const fieldName = rawKey.replace(/^\//, '').split('/').pop();
    if (fieldName && !result[fieldName]) {
      result[fieldName] = item.detail;
    }
  }
  return result;
}

function getDefaultErrorMessage(status: number, payload?: ApiErrorPayload): string {
  if (status === 401) {
    return 'Invalid or expired GoREST token. Please sign in again.';
  }
  if (status === 403) {
    return (
      payload?.detail ??
      'Action forbidden. This item may be read-only or your token lacks required scopes.'
    );
  }
  if (status === 404) {
    return payload?.detail ?? 'The requested resource was not found.';
  }
  if (status === 422) {
    return payload?.detail ?? 'Please check the highlighted form fields.';
  }
  if (status === 429) {
    return 'GoREST rate limit reached. Wait a moment and try again.';
  }
  return payload?.detail ?? payload?.title ?? `Request failed (HTTP ${status}).`;
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  token?: string;
  skipUnauthorizedLogout?: boolean;
}

export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    body,
    token: explicitToken,
    skipUnauthorizedLogout = false,
    headers: customHeaders,
    ...rest
  } = options;

  const activeToken = explicitToken ?? useAuthStore.getState().token;
  const headers = new Headers(customHeaders);
  headers.set('Accept', 'application/json');

  if (activeToken) {
    headers.set('Authorization', `Bearer ${activeToken}`);
  }

  let serializedBody: string | undefined;
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
    serializedBody = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(`${GOREST_BASE_URL}${path}`, {
      ...rest,
      headers,
      body: serializedBody,
    });
  } catch {
    throw new ApiError(
      'Unable to reach GoREST. Check your connection and try again.',
      0,
    );
  }

  if (!response.ok) {
    let payload: ApiErrorPayload | undefined;
    try {
      payload = (await response.json()) as ApiErrorPayload;
    } catch {
      payload = undefined;
    }

    if (response.status === 401 && !skipUnauthorizedLogout) {
      useAuthStore.getState().clearToken();
      queryClient.clear();
    }

    throw new ApiError(getDefaultErrorMessage(response.status, payload), response.status, {
      code: payload?.code,
      errors: payload?.errors,
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}
