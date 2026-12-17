import { useAuthStore } from '../store/authStore';
import { ApiError, type GoRestErrorItem } from './types';

const BASE_URL = 'https://gorest.co.in/public/v3';

function parseFieldErrors(payload: unknown): Record<string, string> {
  if (typeof payload !== 'object' || payload === null || !('errors' in payload)) {
    return {};
  }

  const rawErrors = (payload as { errors: unknown }).errors;
  if (!Array.isArray(rawErrors)) {
    return {};
  }

  const fieldErrors: Record<string, string> = {};
  for (const item of rawErrors) {
    if (typeof item !== 'object' || item === null) continue;
    const { pointer, detail } = item as GoRestErrorItem;
    if (typeof pointer === 'string' && typeof detail === 'string') {
      const field = pointer.replace(/^\//, '');
      if (field && !fieldErrors[field]) {
        fieldErrors[field] = detail;
      }
    }
  }
  return fieldErrors;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = useAuthStore.getState().token;
  const headers = new Headers(options.headers);

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: unknown = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  }

  if (!response.ok) {
    if (response.status === 401) {
      useAuthStore.getState().clearToken();
      throw new ApiError(401, 'Session expired or invalid token. Please sign in again.');
    }
    if (response.status === 403) {
      throw new ApiError(
        403,
        'Action not allowed. This item may be read-only or your token lacks scope.'
      );
    }
    if (response.status === 404) {
      throw new ApiError(404, 'The requested resource was not found.');
    }
    if (response.status === 422) {
      const fieldErrors = parseFieldErrors(payload);
      throw new ApiError(422, 'Please check the highlighted fields.', fieldErrors);
    }
    if (response.status === 429) {
      throw new ApiError(429, 'Rate limit reached. Please wait a moment and try again.');
    }
    throw new ApiError(response.status, `Request failed (HTTP ${response.status}).`);
  }

  return payload as T;
}
