// Provides typed reads and creation for GoREST users.
import { apiRequest } from './client'
import type { Page, User } from './types'

export type CreateUserInput = {
  name: string
  email: string
  status?: User['status']
}

export async function getUsers(signal?: AbortSignal): Promise<Page<User>> {
  const users: User[] = []
  let after = ''
  const cursors = new Set<string>()
  do {
    const params = new URLSearchParams({ 'page[size]': '100', sort: 'name' })
    if (after) params.set('page[after]', after)
    const page = await apiRequest<Page<User>>(`/users?${params}`, { signal })
    users.push(...page.data.filter((user) => !user.read_only))
    if (!page.meta.has_more) break
    if (!page.meta.next_cursor || cursors.has(page.meta.next_cursor)) {
      throw new Error('Could not load the next page of people. Please retry.')
    }
    after = page.meta.next_cursor
    cursors.add(after)
  } while (!signal?.aborted)
  return {
    data: users,
    meta: { has_more: false, next_cursor: null, total: users.length },
  }
}

export function createUser(input: CreateUserInput): Promise<User> {
  return apiRequest<User>('/users', { method: 'POST', body: input })
}
