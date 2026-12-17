import { request } from './client';
import type { Page, Task, TaskPriority, TaskStatus } from './types';

export interface TaskFilters {
  search: string;
  status: TaskStatus | '';
  priority: TaskPriority[];
  assignee: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_on?: string | null;
  user_id?: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_on?: string | null;
  user_id?: string | null;
}

export async function getTasks(
  filters: TaskFilters,
  cursor: string | null,
): Promise<Page<Task>> {
  const params = new URLSearchParams();
  params.set('page[size]', '10');
  params.set('page[count]', 'true');
  params.set('include', 'user');
  params.set('sort', '-created_at');

  if (filters.search.trim()) params.set('search', filters.search.trim());
  if (filters.status) params.set('filter[status]', filters.status);
  if (filters.priority.length > 0) params.set('filter[priority]', filters.priority.join(','));
  if (filters.assignee) params.set('filter[user_id]', filters.assignee);
  if (cursor) params.set('page[after]', cursor);

  return request<Page<Task>>(`/tasks?${params.toString()}`);
}

export async function getTask(id: string): Promise<Task> {
  return request<Task>(`/tasks/${encodeURIComponent(id)}?include=user`);
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  return request<Task>('/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
  return request<Task>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/merge-patch+json' },
    body: JSON.stringify(input),
  });
}

export async function deleteTask(id: string): Promise<void> {
  return request<void>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
