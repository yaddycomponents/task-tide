import { requestGoRest } from './client'
import type { Page, Task, TaskInput, TaskPatch, TaskPriority, TaskStatus } from './types'
//Done
export type TaskFilters = {
  status?: TaskStatus
  priorities?: readonly TaskPriority[]
  assigneeId?: string
  search?: string
}

type ListTasksOptions = {
  token: string
  filters: TaskFilters
  cursor?: string | null
  signal?: AbortSignal
}

export async function listTasks({ token, filters, cursor, signal }: ListTasksOptions): Promise<Page<Task>> {
  const params = new URLSearchParams({
    'page[size]': '25',
    include: 'user',
  })

  if (filters.status) params.set('filter[status]', filters.status)
  if (filters.priorities?.length) params.set('filter[priority]', filters.priorities.join(','))
  if (filters.assigneeId) params.set('filter[user_id]', filters.assigneeId)
  if (filters.search) params.set('search', filters.search)
  if (cursor) params.set('page[after]', cursor)

  const page = await requestGoRest<Page<Task>>(`/tasks?${params}`, { token, signal })
  return { data: page.data.filter((task) => !task.read_only), meta: page.meta }
}

export function createTask(token: string, values: TaskInput): Promise<Task> {
  return requestGoRest<Task>('/tasks', { token, method: 'POST', body: values })
}

export function getTask(token: string, id: string, signal: AbortSignal): Promise<Task> {
  return requestGoRest<Task>(`/tasks/${encodeURIComponent(id)}?include=user`, { token, signal })
}

export function updateTask(token: string, id: string, changes: TaskPatch): Promise<Task> {
  return requestGoRest<Task>(`/tasks/${encodeURIComponent(id)}`, { token, method: 'PATCH', body: changes })
}

export function deleteTask(token: string, id: string): Promise<void> {
  return requestGoRest(`/tasks/${encodeURIComponent(id)}`, { token, method: 'DELETE', response: 'none' })
}
