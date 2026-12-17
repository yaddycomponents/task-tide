const GOREST_BASE_URL = 'https://gorest.co.in/public/v3';

export async function verifyToken(token: string): Promise<void> {
  const trimmed = token.trim();
  if (!trimmed) {
    throw new Error('Please enter your GoREST token.');
  }

  let response: Response;
  try {
    response = await fetch(`${GOREST_BASE_URL}/tasks?page[size]=1`, {
      headers: {
        Authorization: `Bearer ${trimmed}`,
        Accept: 'application/json',
      },
    });
  } catch {
    throw new Error('Network error while contacting GoREST. Check your connection and try again.');
  }

  if (response.ok) {
    return;
  }

  if (response.status === 401) {
    throw new Error('Invalid GoREST token. Please check that you copied it correctly.');
  }

  if (response.status === 403) {
    throw new Error(
      'Token is missing permission to read GoREST tasks. Include tasks:read to sign in; TaskTide also uses tasks:write and users:read for task updates and assignee filters.'
    );
  }

  if (response.status === 429) {
    throw new Error('Too many requests to GoREST. Please wait a moment and try again.');
  }

  throw new Error(`Could not verify token (HTTP ${response.status}).`);
}
