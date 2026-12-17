import { apiRequest } from './client.ts'
import type { Page, Task, TaskFilters, TaskInput, TaskPatch } from './types.ts'

const TASK_PAGE_SIZE = '20'

export function fetchTasks(
  token: string,
  filters: TaskFilters,
  cursor: string | null,
  signal?: AbortSignal,
) {
  return apiRequest<Page<Task>>('/tasks', {
    query: {
      'filter[priority]': filters.priority.length > 0 ? filters.priority.join(',') : undefined,
      'filter[status]': filters.status.length > 0 ? filters.status.join(',') : undefined,
      'filter[user_id]': filters.assignee ?? undefined,
      include: 'user',
      'page[after]': cursor ?? undefined,
      'page[count]': 'true',
      'page[size]': TASK_PAGE_SIZE,
      search: filters.search || undefined,
      sort: '-created_at',
    },
    signal,
    token,
  })
}

export function fetchTask(token: string, id: string, signal?: AbortSignal) {
  return apiRequest<Task>(`/tasks/${id}`, {
    query: { include: 'user' },
    signal,
    token,
  })
}

export function createTask(token: string, input: TaskInput) {
  return apiRequest<Task>('/tasks', {
    body: input,
    method: 'POST',
    token,
  })
}

export function updateTask(token: string, id: string, patch: TaskPatch) {
  return apiRequest<Task>(`/tasks/${id}`, {
    body: patch,
    contentType: 'application/merge-patch+json',
    method: 'PATCH',
    token,
  })
}

export function deleteTask(token: string, id: string) {
  return apiRequest<void>(`/tasks/${id}`, {
    method: 'DELETE',
    token,
  })
}

export function validateToken(token: string) {
  return apiRequest<Page<Task>>('/tasks', {
    query: { 'page[size]': '1' },
    token,
  })
}
