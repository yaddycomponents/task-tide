const GOREST_BASE_URL = 'https://gorest.co.in/public/v3'
//Done
type RequestOptions = {
  token: string
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: object
  signal?: AbortSignal
  response?: 'json' | 'none'
}

type FieldError = {
  pointer: string
  detail: string
}

const errorMessages: Partial<Record<number, string>> = {
  401: 'GoREST rejected this token. Check that it is valid and has not expired.',
  403: 'This token does not have permission for this request.',
  404: 'GoREST could not find the requested item.',
  422: 'Some fields are invalid. Check the form and try again.',
  429: 'GoREST is rate limiting requests. Wait a moment and try again.',
}

export class GoRestError extends Error {
  readonly status: number
  readonly fieldErrors: FieldError[]

  constructor(status: number, fieldErrors: FieldError[] = []) {
    super(errorMessages[status] ?? `GoREST could not complete the request (${status}). Try again.`)
    this.name = 'GoRestError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

function isFieldError(entry: unknown): entry is FieldError {
  return typeof entry === 'object' && entry !== null
    && 'pointer' in entry && typeof entry.pointer === 'string'
    && 'detail' in entry && typeof entry.detail === 'string'
}

async function readFieldErrors(response: Response, signal?: AbortSignal): Promise<FieldError[]> {
  const problem: unknown = await response.json().catch(() => null)
  signal?.throwIfAborted()

  if (typeof problem !== 'object' || problem === null || !('errors' in problem)) {
    return []
  }

  return Array.isArray(problem.errors) ? problem.errors.filter(isFieldError) : []
}

export function requestGoRest(path: `/${string}`, options: RequestOptions & { response: 'none' }): Promise<void>
export function requestGoRest<T>(path: `/${string}`, options: RequestOptions & { response?: 'json' }): Promise<T>
export async function requestGoRest(path: `/${string}`, options: RequestOptions): Promise<unknown> {
  const { method = 'GET', body, signal } = options
  const token = options.token.trim()

  if (!token) {
    throw new Error('Enter your GoREST access token.')
  }

  const headers = new Headers({
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
  })
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${GOREST_BASE_URL}${path}`, {
    method,
    headers,
    body: JSON.stringify(body),
    signal,
    cache: 'no-store',
    redirect: 'error',
  }).catch(() => {
    signal?.throwIfAborted()
    throw new Error('Could not reach GoREST. Check your connection and try again.')
  })

  if (!response.ok) {
    const fieldErrors = response.status === 422 ? await readFieldErrors(response, signal) : []
    throw new GoRestError(response.status, fieldErrors)
  }

  if (options.response === 'none') return

  return response.json().catch(() => {
    signal?.throwIfAborted()
    throw new Error('GoREST returned an unreadable response. Try again.')
  })
}
