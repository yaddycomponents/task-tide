import { useAuthStore } from '../store';

const GOREST_BASE_URL = 'https://gorest.co.in/public/v3';

interface GoRestErrorItem {
  pointer?: string;
  detail?: string;
  field?: string;
  message?: string;
}

interface GoRestErrorPayload {
  message?: string;
  detail?: string;
  title?: string;
  errors?: GoRestErrorItem[];
}

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(
    status: number,
    message: string,
    fieldErrors: Record<string, string> = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function normalizePointer(pointer: string): string {
  return pointer.replace(/^\/+/, '').split('/').pop() ?? pointer;
}

function extractFieldErrors(payload: GoRestErrorPayload | null): Record<string, string> {
  if (!payload?.errors || !Array.isArray(payload.errors)) {
    return {};
  }

  const fieldErrors: Record<string, string> = {};
  for (const item of payload.errors) {
    if (item.pointer && item.detail) {
      const fieldName = normalizePointer(item.pointer);
      if (!fieldErrors[fieldName]) {
        fieldErrors[fieldName] = item.detail;
      }
    } else if (item.field && item.message) {
      if (!fieldErrors[item.field]) {
        fieldErrors[item.field] = item.message;
      }
    }
  }
  return fieldErrors;
}

function getDefaultErrorMessage(status: number, payload: GoRestErrorPayload | null): string {
  if (status === 401) {
    return 'Your GoREST token is invalid or expired. Please sign in again.';
  }
  if (status === 403) {
    return (
      payload?.detail ??
      payload?.message ??
      'You do not have permission to modify this item (it may be a read-only sample or missing token scopes).'
    );
  }
  if (status === 404) {
    return 'The requested record was not found.';
  }
  if (status === 422) {
    return payload?.detail ?? payload?.message ?? 'Please fix the highlighted fields.';
  }
  if (status === 429) {
    return 'Too many requests to GoREST. Please wait a moment and try again.';
  }
  return payload?.detail ?? payload?.message ?? `Request failed (HTTP ${status}).`;
}

export interface ApiFetchOptions extends RequestInit {
  tokenOverride?: string;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { tokenOverride, headers: customHeaders, body, ...rest } = options;
  const activeToken = tokenOverride ?? useAuthStore.getState().token;

  const headers = new Headers(customHeaders);
  headers.set('Accept', 'application/json');

  if (activeToken) {
    headers.set('Authorization', `Bearer ${activeToken}`);
  }

  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${GOREST_BASE_URL}${path}`, {
    ...rest,
    headers,
    body,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let parsed: unknown = null;

  if (text) {
    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && !tokenOverride) {
      useAuthStore.getState().clearToken();
    }

    const payload =
      parsed && typeof parsed === 'object' ? (parsed as GoRestErrorPayload) : null;
    const fieldErrors = extractFieldErrors(payload);
    const message = getDefaultErrorMessage(response.status, payload);

    throw new ApiError(response.status, message, fieldErrors);
  }

  return parsed as T;
}
