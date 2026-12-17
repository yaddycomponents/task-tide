const GOREST_BASE_URL = 'https://gorest.co.in/public/v3';

export class AuthVerificationError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'AuthVerificationError';
    this.status = status;
  }
}

/**
 * Verifies a GoREST v3 personal access token with a single lightweight request.
 */
export async function verifyToken(rawToken: string): Promise<void> {
  const token = rawToken.trim();
  if (!token) {
    throw new AuthVerificationError('Please enter your GoREST token.', 400);
  }

  let response: Response;
  try {
    response = await fetch(`${GOREST_BASE_URL}/users?page[size]=1`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });
  } catch {
    throw new AuthVerificationError(
      'Unable to reach GoREST right now. Check your network and try again.',
      0,
    );
  }

  if (response.status === 401) {
    throw new AuthVerificationError('Invalid GoREST token. Check it and try again.', 401);
  }

  if (response.status === 403) {
    throw new AuthVerificationError(
      'This token is missing required permissions (users:read / tasks:read).',
      403,
    );
  }

  if (response.status === 429) {
    throw new AuthVerificationError('GoREST rate limit reached. Wait a moment and try again.', 429);
  }

  if (!response.ok) {
    throw new AuthVerificationError(`Could not verify token (HTTP ${response.status}).`, response.status);
  }
}
