// Checks a token against GoREST before the login form saves it.
export async function verifyToken(token: string): Promise<void> {
  let response: Response

  try {
    response = await fetch(
      'https://gorest.co.in/public/v3/tasks?page[size]=1',
      {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(15000),
      },
    )
  } catch {
    throw new Error(
      'Could not reach GoREST. Check your connection and try again.',
    )
  }

  if (response.status === 401) {
    throw new Error('This token is invalid or expired.')
  }

  if (response.status === 403) {
    throw new Error('This token needs tasks:read permission.')
  }

  if (response.status === 429) {
    throw new Error('GoREST is busy. Please wait a moment and try again.')
  }

  if (!response.ok) {
    throw new Error('Could not check the token. Please try again.')
  }
}
