import { apiFetch } from './client';
import type { Page, Task, TaskInput, TaskPriority, TaskStatus } from './types';

export interface TaskListParams {
  status?: TaskStatus;
  priority?: TaskPriority;
  userId?: string;
  search?: string;
  cursor?: string | null;
  pageSize?: number;
}

const DEFAULT_PAGE_SIZE = 10;

export function getTasks({
  status,
  priority,
  userId,
  search,
  cursor,
  pageSize = DEFAULT_PAGE_SIZE,
}: TaskListParams = {}): Promise<Page<Task>> {
  const query = new URLSearchParams();
  query.set('page[size]', String(pageSize));

  if (cursor) {
    query.set('page[after]', cursor);
  }
  if (status) {
    query.set('filter[status]', status);
  }
  if (priority) {
    query.set('filter[priority]', priority);
  }
  if (userId) {
    query.set('filter[user_id]', userId);
  }
  if (search?.trim()) {
    query.set('search', search.trim());
  }

  return apiFetch<Page<Task>>(`/tasks?${query.toString()}`);
}

export function getTask(id: string): Promise<Task> {
  return apiFetch<Task>(`/tasks/${encodeURIComponent(id)}`);
}

export function createTask(input: TaskInput): Promise<Task> {
  return apiFetch<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateTask(id: string, input: Partial<TaskInput>): Promise<Task> {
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
