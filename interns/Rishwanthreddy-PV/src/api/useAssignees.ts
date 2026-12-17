import { skipToken, useQuery } from '@tanstack/react-query'
import { useSessionStore } from '../store/session'
import { requestGoRest } from './client'
import type { Page, User } from './types'

type Assignee = Pick<User, 'id' | 'name'>

export function getAssigneeOptions(assignees: readonly Assignee[], selectedId: string | null) {
  const byName = new Map<string, { value: string; label: string }>()
  for (const { id, name } of assignees) {
    const label = name.trim().replace(/\s+/g, ' ')
    const key = label.toLowerCase()
    if (key && (!byName.has(key) || id === selectedId)) byName.set(key, { value: id, label })
  }

  const options = [...byName.values()]
  const firstTen = options.slice(0, 10)
  if (!selectedId || firstTen.some(({ value }) => value === selectedId)) return firstTen

  const selected = options.find(({ value }) => value === selectedId)
  return [selected ?? { value: selectedId, label: 'Selected assignee' }, ...firstTen.slice(0, 9)]
}

async function listAssignees(token: string, signal: AbortSignal): Promise<Assignee[]> {
  const params = new URLSearchParams({
    'page[size]': '100',
    sort: 'name',
  })
  const users: Assignee[] = []
  const seenCursors = new Set<string>()
  let cursor: string | null = null

  do {
    if (cursor) params.set('page[after]', cursor)
    const page = await requestGoRest<Page<User>>(`/users?${params}`, { token, signal })
    users.push(...page.data.map(({ id, name }) => ({ id, name })))
    cursor = page.meta.has_more ? page.meta.next_cursor : null
    if (cursor && seenCursors.has(cursor)) {
      throw new Error('GoREST repeated an assignee page. Try loading assignees again.')
    }
    if (cursor) seenCursors.add(cursor)
  } while (cursor)

  return users
}

export function useAssignees() {
  const token = useSessionStore((state) => state.token)

  return useQuery({
    queryKey: ['users', 'assignees'],
    queryFn: token ? ({ signal }) => listAssignees(token, signal) : skipToken,
    staleTime: 60_000,
    retry: false,
  })
}
