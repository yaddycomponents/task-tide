import { apiRequest } from './client.ts'
import type { Page, User } from './types.ts'

export function fetchUsers(token: string, signal?: AbortSignal) {
  return apiRequest<Page<User>>('/users', {
    query: { 'page[size]': '100' },
    signal,
    token,
  })
}
