import { ApiError, apiFetch } from './client';
import type { Page, Task } from './types';

/**
 * Checks a GoREST token with one small authenticated request.
 * Resolves if GoREST accepted the token. Throws an Error with a message
 * the login page can show if it didn't.
 */
export async function verifyToken(token: string): Promise<void> {
  // Pasted tokens often carry stray spaces; a leading one would end up inside the header.
  const trimmed = token.trim();

  // GoREST answers 200 to a request with no token (public sample data),
  // so an empty token would look like a success. Refuse it before any request.
  if (!trimmed) {
    throw new Error('Please enter your GoREST token.');
  }

  try {
    // `token: trimmed` makes the client send THIS token, not the (empty) stored one.
    await apiFetch<Page<Task>>('/tasks', { token: trimmed, query: { 'page[size]': 1 } });
  } catch (error) {
    // `cause` keeps the original ApiError attached, so debugging still shows what GoREST said.
    if (error instanceof ApiError && error.status === 401) {
      throw new Error('GoREST did not accept that token. Check it and try again.', { cause: error });
    }
    if (error instanceof ApiError && error.status === 403) {
      throw new Error("That token isn't allowed to read tasks. Check its permissions on GoREST.", {
        cause: error,
      });
    }
    // Network errors and anything else already carry a readable message.
    throw error;
  }
}
