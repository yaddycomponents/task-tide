import { apiFetch } from './client';
import type {
  Page,
  Task,
  TaskCreateInput,
  TaskPriority,
  TaskStatus,
  TaskUpdateInput,
} from './types';

export type TaskSort = '-created_at' | 'created_at' | 'title' | '-title';

export interface TaskListParams {
  cursor?: string | null;
  status?: TaskStatus[];
  priority?: TaskPriority[];
  userId?: string | null;
  search?: string;
  sort?: TaskSort;
  pageSize?: number;
}

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const task = value as Record<string, unknown>;
  return (
    typeof task.id === 'string' &&
    (typeof task.user_id === 'string' || task.user_id === null) &&
    typeof task.title === 'string' &&
    (typeof task.description === 'string' || task.description === null) &&
    (task.status === 'todo' || task.status === 'in_progress' || task.status === 'done') &&
    (task.priority === 'low' || task.priority === 'medium' || task.priority === 'high' || task.priority === 'urgent') &&
    (typeof task.due_on === 'string' || task.due_on === null)
  );
}

function requireTask(value: unknown, action: string): Task {
  if (!isTask(value)) {
    throw new Error(`GoREST returned an invalid task response while ${action}.`);
  }

  return value;
}

function buildTasksQuery(params: TaskListParams = {}): string {
  const query = new URLSearchParams();

  query.set('page[size]', String(params.pageSize ?? 25));
  query.set('include', 'user');
  query.set('page[count]', 'true');
  query.set('sort', params.sort ?? '-created_at');

  if (params.cursor) {
    query.set('page[after]', params.cursor);
  }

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

  return query.toString();
}

export function fetchTasks(params: TaskListParams = {}): Promise<Page<Task>> {
  return apiFetch<Page<Task>>(`/tasks?${buildTasksQuery(params)}`);
}

export async function fetchTask(id: string): Promise<Task> {
  const response = await apiFetch<unknown>(`/tasks/${id}?include=user`);
  return requireTask(response, `loading task ${id}`);
}

export async function createTask(input: TaskCreateInput): Promise<Task> {
  const response = await apiFetch<unknown>('/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return requireTask(response, 'creating a task');
}

export async function updateTask(id: string, input: TaskUpdateInput): Promise<Task> {
  const response = await apiFetch<unknown>(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  return requireTask(response, `updating task ${id}`);
}

export function deleteTask(id: string): Promise<void> {
  return apiFetch<void>(`/tasks/${id}`, {
    method: 'DELETE',
  });
}
