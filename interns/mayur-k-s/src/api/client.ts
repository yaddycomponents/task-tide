import { useAuthStore } from '../store';
import type { ApiFieldError, ProblemDetails } from './types';

const BASE_URL = 'https://gorest.co.in/public/v3';

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly errors: ApiFieldError[];
  readonly problem: ProblemDetails | null;

  constructor(status: number, message: string, problem: ProblemDetails | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.problem = problem;
    this.code = problem?.code;
    this.errors = problem?.errors ?? [];
  }
}

export function isReadOnlyApiError(error: unknown): error is ApiError {
  if (!(error instanceof ApiError) || error.status !== 403) return false;

  const problem = error.problem;
  const bodyText = [problem?.type, problem?.title, problem?.code, problem?.detail]
    .filter(Boolean)
    .join(' ');

  return /read[\s_-]?only|sample/i.test(bodyText);
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  const headers = new Headers(init.headers);

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    let problem: ProblemDetails | null = null;
    try {
      problem = (await response.json()) as ProblemDetails;
    } catch {
      problem = null;
    }

    const message =
      problem?.detail || problem?.title || `Request failed with status ${response.status}`;

    throw new ApiError(response.status, message, problem);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
