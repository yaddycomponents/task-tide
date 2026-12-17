import { apiRequest } from './client';
import type { Page, Task, TaskPriority, TaskStatus } from './types';

export type TaskSort = '-created_at' | 'created_at' | 'title' | '-title';

export interface TaskListParams {
  status?: TaskStatus[];
  priority?: TaskPriority[];
  userId?: string | null;
  search?: string;
  sort?: TaskSort;
  after?: string | null;
  pageSize?: number;
}

export interface TaskInput {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_on: string | null;
  user_id: string | null;
}

export function fetchTasks(params: TaskListParams = {}): Promise<Page<Task>> {
  const query = new URLSearchParams();
  query.set('page[size]', String(params.pageSize ?? 25));
  query.set('include', 'user');
  query.set('page[count]', 'true');

  if (params.status && params.status.length > 0) {
    query.set('filter[status]', params.status.join(','));
  }

  if (params.priority && params.priority.length > 0) {
    query.set('filter[priority]', params.priority.join(','));
  }

  if (params.userId) {
    query.set('filter[user_id]', params.userId);
  }

  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    query.set('search', trimmedSearch);
  }

  if (params.sort) {
    query.set('sort', params.sort);
  }

  if (params.after) {
    query.set('page[after]', params.after);
  }

  return apiRequest<Page<Task>>(`/tasks?${query.toString()}`);
}

export function fetchTask(id: string): Promise<Task> {
  return apiRequest<Task>(`/tasks/${encodeURIComponent(id)}?include=user`);
}

export function createTask(input: TaskInput): Promise<Task> {
  return apiRequest<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateTask(id: string, input: TaskInput): Promise<Task> {
  return apiRequest<Task>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
  return apiRequest<Task>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function deleteTask(id: string): Promise<void> {
  return apiRequest<void>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
