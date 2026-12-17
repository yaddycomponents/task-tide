import { apiFetch } from './client';
import type { CreateTaskInput, Page, Task, TaskListParams, UpdateTaskInput } from './types';

function buildTaskQuery(params: TaskListParams): string {
  const searchParams = new URLSearchParams();

  searchParams.set('page[size]', String(params.size ?? 25));

  if (params.includeUser !== false) {
    searchParams.set('include', 'user');
  }

  if (params.status && params.status.length > 0) {
    searchParams.set('filter[status]', params.status.join(','));
  }

  if (params.priority && params.priority.length > 0) {
    searchParams.set('filter[priority]', params.priority.join(','));
  }

  if (params.user_id && !Array.isArray(params.user_id)) {
    searchParams.set('filter[user_id]', params.user_id);
  }

  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    searchParams.set('search', trimmedSearch);
  }

  if (params.sort) {
    searchParams.set('sort', params.sort);
  }

  if (params.after) {
    searchParams.set('page[after]', params.after);
  }

  if (params.count) {
    searchParams.set('page[count]', 'true');
  }

  return searchParams.toString();
}

export function listTasks(params: TaskListParams = {}): Promise<Page<Task>> {
  const query = buildTaskQuery(params);
  return apiFetch<Page<Task>>(`/tasks?${query}`);
}

export function getTask(id: string): Promise<Task> {
  return apiFetch<Task>(`/tasks/${encodeURIComponent(id)}?include=user`);
}

export function createTask(input: CreateTaskInput): Promise<Task> {
  return apiFetch<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
  return apiFetch<Task>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function deleteTask(id: string): Promise<void> {
  return apiFetch<void>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
