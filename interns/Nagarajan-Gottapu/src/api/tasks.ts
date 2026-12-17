import { apiRequest } from './client';
import type {
  CreateTaskInput,
  Page,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskInput,
} from './types';

export interface ListTasksParams {
  statuses?: TaskStatus[];
  priorities?: TaskPriority[];
  userId?: string;
  search?: string;
  sort?: 'created_at' | '-created_at' | 'title' | '-title';
  after?: string | null;
  size?: number;
  includeCount?: boolean;
}

function unwrapData<T extends object>(payload: T | { data: T }): T {
  if ('data' in payload && payload.data && typeof payload.data === 'object') {
    return payload.data;
  }
  return payload as T;
}

export function listTasks(params: ListTasksParams = {}): Promise<Page<Task>> {
  const query = new URLSearchParams();
  query.set('page[size]', String(params.size ?? 25));
  query.set('include', 'user');

  if (params.after) {
    query.set('page[after]', params.after);
  }
  if (params.includeCount) {
    query.set('page[count]', 'true');
  }
  if (params.statuses && params.statuses.length > 0) {
    query.set('filter[status]', params.statuses.join(','));
  }
  if (params.priorities && params.priorities.length > 0) {
    query.set('filter[priority]', params.priorities.join(','));
  }
  if (params.userId) {
    query.set('filter[user_id]', params.userId);
  }
  if (params.search && params.search.trim()) {
    query.set('search', params.search.trim());
  }
  if (params.sort) {
    query.set('sort', params.sort);
  }

  return apiRequest<Page<Task>>(`/tasks?${query.toString()}`);
}

export async function getTask(id: string): Promise<Task> {
  const payload = await apiRequest<Task | { data: Task }>(
    `/tasks/${encodeURIComponent(id)}?include=user`
  );
  return unwrapData(payload);
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const payload = await apiRequest<Task | { data: Task }>('/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return unwrapData(payload);
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
  const payload = await apiRequest<Task | { data: Task }>(
    `/tasks/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    }
  );
  return unwrapData(payload);
}

export function deleteTask(id: string): Promise<void> {
  return apiRequest<void>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
