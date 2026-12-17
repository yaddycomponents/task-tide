import { apiFetch } from './client';
import type { Page, Task } from './types';

export async function verifyToken(token: string): Promise<void> {
  const trimmed = token.trim();
  if (!trimmed) {
    throw new Error('Please enter your GoREST access token.');
  }

  await apiFetch<Page<Task>>('/tasks?page[size]=1', {
    method: 'GET',
    tokenOverride: trimmed,
  });
}
