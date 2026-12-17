// Provides typed reads and writes for GoREST tasks.
import { apiRequest, ApiError } from './client'
import type { Page, Task } from './types'

export type TaskFilters = {
  status?: string
  priority?: string
  userId?: string
  search?: string
  after?: string
}

export type CreateTaskInput = {
  title: string
  description?: string
  status?: Task['status']
  priority?: Task['priority']
  user_id?: string | null
  due_on?: string | null
}

// Editing sends only the fields that change, so every field is optional
export type UpdateTaskInput = Partial<CreateTaskInput>

// Loads one page of tasks. GoREST's read-only sample tasks are removed from it.
export async function getTasks(
  filters: TaskFilters = {},
  pageSize = 20,
  signal?: AbortSignal,
): Promise<Page<Task>> {
  const params = new URLSearchParams({
    'page[size]': String(pageSize),
    include: 'user',
  })

  if (filters.status) params.set('filter[status]', filters.status)
  if (filters.priority) params.set('filter[priority]', filters.priority)
  if (filters.userId) params.set('filter[user_id]', filters.userId)
  if (filters.search) params.set('search', filters.search)
  if (filters.after) params.set('page[after]', filters.after)

  const page = await apiRequest<Page<Task>>(`/tasks?${params.toString()}`, {
    signal,
  })
  return {
    data: page.data.filter((task) => !task.read_only),
    // The server's total includes hidden samples. Keep its cursor, but not that total.
    meta: { ...page.meta, total: null },
  }
}

// Sample tasks are hidden everywhere, so opening one by its URL acts like "not found"
export async function getTask(id: string): Promise<Task> {
  const task = await apiRequest<Task>(
    `/tasks/${encodeURIComponent(id)}?include=user`,
  )
  if (task.read_only) throw new ApiError(404, 'Task not found.')
  return task
}

export function createTask(input: CreateTaskInput): Promise<Task> {
  return apiRequest<Task>('/tasks', { method: 'POST', body: input })
}

export function updateTask(
  id: string,
  changes: UpdateTaskInput,
): Promise<Task> {
  return apiRequest<Task>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: changes,
  })
}

export function deleteTask(id: string): Promise<void> {
  return apiRequest<void>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}
