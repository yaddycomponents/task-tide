// Sends every app request to GoREST and turns HTTP failures into useful errors.
import { QueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../store/authStore'

export type FieldError = {
  pointer: string
  code: string
  detail: string
}

type GoRestProblem = {
  title?: string
  detail?: string
  errors?: FieldError[]
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

export class ApiError extends Error {
  status: number
  errors: FieldError[]

  constructor(status: number, message: string, errors: FieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data younger than 60 seconds is shown straight from the cache, with no new request
      staleTime: 60 * 1000,
      // Show the error and Retry button immediately instead of repeating a slow request.
      retry: false,
    },
  },
})
const baseUrl = 'https://gorest.co.in/public/v3'

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const token = useAuthStore.getState().token

  if (!token) {
    throw new ApiError(401, 'Log in to continue.')
  }

  const headers = new Headers({ Authorization: `Bearer ${token}` })
  headers.set('Accept', 'application/json')

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  const timeout = AbortSignal.timeout(15000)
  const signal = options.signal
    ? AbortSignal.any([options.signal, timeout])
    : timeout

  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      signal,
    })
  } catch (error) {
    // Query cancellation is normal when a filter changes or a page is left.
    if (options.signal?.aborted) throw error
    if (timeout.aborted)
      throw new ApiError(0, 'GoREST took too long to respond. Please retry.')
    throw new ApiError(0, 'Could not reach GoREST. Please try again.')
  }

  if (response.status === 401) {
    useAuthStore.getState().logout()
    queryClient.clear()
    window.location.replace('/login')
    throw new ApiError(401, 'Session expired. Please log in again.')
  }

  if (!response.ok) {
    let problem: GoRestProblem = {}

    try {
      problem = (await response.json()) as GoRestProblem
    } catch {
      // A failed response may have no JSON body.
    }

    const errors = Array.isArray(problem.errors) ? problem.errors : []
    const message =
      problem.detail || problem.title || `GoREST returned ${response.status}.`
    throw new ApiError(response.status, message, errors)
  }

  if (response.status === 204) {
    // DELETE succeeds without a JSON body.
    return undefined as T
  }

  try {
    return (await response.json()) as T
  } catch {
    if (options.signal?.aborted)
      throw new DOMException('Request cancelled', 'AbortError')
    if (timeout.aborted)
      throw new ApiError(0, 'GoREST took too long to respond. Please retry.')
    throw new ApiError(
      response.status,
      'GoREST returned an unreadable response.',
    )
  }
}
