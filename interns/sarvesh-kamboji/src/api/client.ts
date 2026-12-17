const API_BASE_URL = 'https://gorest.co.in/public/v3'

type RequestOptions = {
  body?: unknown
  contentType?: string
  method?: 'DELETE' | 'GET' | 'PATCH' | 'POST'
  query?: Record<string, string | undefined>
  signal?: AbortSignal
  token?: string | null
}

type ProblemField = {
  detail?: string
  pointer?: string
}

type ProblemDetails = {
  detail?: string
  errors?: ProblemField[]
  title?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function asProblemDetails(value: unknown): ProblemDetails | null {
  if (!isRecord(value)) {
    return null
  }

  const errors = Array.isArray(value.errors)
    ? value.errors.flatMap((item) => {
        if (!isRecord(item)) {
          return []
        }

        return [
          {
            detail: typeof item.detail === 'string' ? item.detail : undefined,
            pointer: typeof item.pointer === 'string' ? item.pointer : undefined,
          },
        ]
      })
    : undefined

  return {
    detail: typeof value.detail === 'string' ? value.detail : undefined,
    errors,
    title: typeof value.title === 'string' ? value.title : undefined,
  }
}

function errorMessage(status: number, problem: ProblemDetails | null): string {
  if (status === 401) {
    return 'Your GoREST token is invalid, expired, or revoked.'
  }

  if (status === 403) {
    return 'Your token does not have permission to perform that action.'
  }

  if (status === 404) {
    return 'The requested record was not found.'
  }

  if (status === 429) {
    return 'GoREST is rate limiting requests. Please wait a moment and retry.'
  }

  return problem?.detail ?? problem?.title ?? 'The request could not be completed.'
}

export class ApiError extends Error {
  readonly fieldErrors: Record<string, string>
  readonly retryAfter: number | null
  readonly status: number

  constructor(
    status: number,
    message: string,
    retryAfter: number | null,
    problem: ProblemDetails | null,
  ) {
    super(message)
    this.name = 'ApiError'
    this.retryAfter = retryAfter
    this.status = status
    this.fieldErrors = Object.fromEntries(
      (problem?.errors ?? []).flatMap((field) => {
        if (!field.pointer || !field.detail) {
          return []
        }

        return [[field.pointer.replace(/^\//, ''), field.detail] as const]
      }),
    )
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Something went wrong. Please try again.'
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const url = new URL(`${API_BASE_URL}${path}`)

  Object.entries(options.query ?? {}).forEach(([key, value]) => {
    if (value) {
      url.searchParams.set(key, value)
    }
  })

  const headers = new Headers({ Accept: 'application/json' })

  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`)
  }

  if (options.body !== undefined) {
    headers.set('Content-Type', options.contentType ?? 'application/json')
  }

  const response = await fetch(url, {
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    headers,
    method: options.method ?? 'GET',
    signal: options.signal,
  })

  const contentType = response.headers.get('content-type') ?? ''
  const payload: unknown = contentType.includes('application/json') ? await response.json() : undefined

  if (!response.ok) {
    const problem = asProblemDetails(payload)
    const retryAfterValue = response.headers.get('retry-after')
    const retryAfter = retryAfterValue ? Number.parseInt(retryAfterValue, 10) : null

    throw new ApiError(response.status, errorMessage(response.status, problem), retryAfter, problem)
  }

  return payload as T
}
