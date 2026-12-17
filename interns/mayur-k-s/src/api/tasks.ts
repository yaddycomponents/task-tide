import { apiFetch } from './client';
import type { Page, Task, TaskInput, TaskPriority, TaskStatus } from './types';

export interface TaskListParams {
  status?: TaskStatus;
  priority?: TaskPriority[];
  assignee?: string;
  search?: string;
  pageSize?: number;
  after?: string | null;
  count?: boolean;
  signal?: AbortSignal;
}

export function listTasks(params: TaskListParams = {}): Promise<Page<Task>> {
  const query = new URLSearchParams();

  if (params.status) {
    query.set('filter[status]', params.status);
  }
  if (params.priority) {
    if (params.priority.length) query.set('filter[priority]', params.priority.join(','));
  }
  if (params.assignee) {
    query.set('filter[user_id]', params.assignee);
  }
  if (params.search?.trim()) {
    query.set('search', params.search.trim());
  }
  if (params.pageSize) {
    query.set('page[size]', String(params.pageSize));
  }
  if (params.count ?? true) {
    query.set('page[count]', 'true');
  }
  if (params.after) {
    query.set('page[after]', params.after);
  }

  const qs = query.toString();
  return apiFetch<Page<Task>>(qs ? `/tasks?${qs}` : '/tasks', { signal: params.signal });
}

export function getTask(id: string): Promise<Task> {
  return apiFetch<Task>(`/tasks/${id}`);
}

export function createTask(input: TaskInput): Promise<Task> {
  return apiFetch<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateTask(id: string, input: Partial<TaskInput>): Promise<Task> {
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
