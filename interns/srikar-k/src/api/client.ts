import { useAuthStore } from '../store';

const GOREST_BASE_URL = 'https://gorest.co.in/public/v3';

export class ApiError extends Error {
  public readonly status: number;
  public readonly body?: unknown;

  constructor(
    message: string,
    status: number,
    body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');

  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${GOREST_BASE_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError('Unable to reach GoREST. Check your network and try again.', 0);
  }

  if (response.status === 204) return undefined as T;

  const body: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    if (response.status === 401) {
      useAuthStore.getState().clearToken();
    }
    throw new ApiError(`GoREST request failed (HTTP ${response.status}).`, response.status, body);
  }

  return body as T;
}
