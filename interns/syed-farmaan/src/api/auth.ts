const BASE_URL = 'https://gorest.co.in/public/v3';

/**
 * Checks a GoREST token with one small authenticated request.
 * Resolves if GoREST accepted the token. Throws an Error with a message
 * the login page can show if it didn't.
 *
 * Temporary home: Step 3 moves this request onto the shared API client.
 */
export async function verifyToken(token: string): Promise<void> {
  // Pasted tokens often carry stray spaces; a leading one would end up inside the header.
  const trimmed = token.trim();

  // GoREST answers 200 to a request with no token (public sample data),
  // so an empty token would look like a success. Refuse it before any request.
  if (!trimmed) {
    throw new Error('Please enter your GoREST token.');
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/tasks?page[size]=1`, {
      headers: { Authorization: `Bearer ${trimmed}` },
    });
  } catch {
    // fetch only throws when there is no response at all: offline, DNS failure, blocked request.
    throw new Error("Couldn't reach GoREST. Check your connection and try again.");
  }

  if (response.ok) {
    return;
  }

  if (response.status === 401) {
    throw new Error('GoREST did not accept that token. Check it and try again.');
  }

  if (response.status === 403) {
    throw new Error("That token isn't allowed to read tasks. Check its permissions on GoREST.");
  }

  throw new Error(`GoREST returned an error (${response.status}). Please try again in a moment.`);
}
