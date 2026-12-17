import { ApiError, apiFetch } from './client';
import type { Page, Task } from './types';

/**
 * Checks a candidate GoREST v3 token with a lightweight authenticated request.
 * Uses skipUnauthorizedLogout so a bad login attempt shows an inline form error.
 */
export async function validateGoRestToken(token: string): Promise<void> {
  const trimmed = token.trim();
  if (!trimmed) {
    throw new ApiError('Please paste your GoREST access token.', 400);
  }

  await apiFetch<Page<Task>>('/tasks?page[size]=1', {
    method: 'GET',
    token: trimmed,
    skipUnauthorizedLogout: true,
  });
}
