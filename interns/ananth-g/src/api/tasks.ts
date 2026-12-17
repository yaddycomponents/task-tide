import { apiFetch } from './client';
import type { CreateTaskInput, Page, Task, TaskFilters, UpdateTaskInput } from './types';

export function verifyToken(token: string): Promise<Page<Task>> {
  return apiFetch<Page<Task>>('/tasks?page[size]=1', { tokenOverride: token });
}

export function fetchTasks(filters: TaskFilters = {}): Promise<Page<Task>> {
  const params = new URLSearchParams();
  params.set('page[size]', '25');
  params.set('include', 'user');

  if (filters.status) {
    params.set('filter[status]', filters.status);
  }
  if (filters.priority) {
    params.set('filter[priority]', filters.priority);
  }
  if (filters.user_id) {
    params.set('filter[user_id]', filters.user_id);
  }
  if (filters.search?.trim()) {
    params.set('search', filters.search.trim());
  }
  if (filters.sort) {
    params.set('sort', filters.sort);
  } else {
    params.set('sort', '-created_at');
  }
  if (filters.after) {
    params.set('page[after]', filters.after);
  }

  return apiFetch<Page<Task>>(`/tasks?${params.toString()}`);
}

export function fetchTask(id: string): Promise<Task> {
  return apiFetch<Task>(`/tasks/${id}?include=user`);
}

export function createTask(input: CreateTaskInput): Promise<Task> {
  return apiFetch<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
  return apiFetch<Task>(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function deleteTask(id: string): Promise<void> {
  return apiFetch<void>(`/tasks/${id}`, {
    method: 'DELETE',
  });
}
