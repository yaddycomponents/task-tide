export const TASK_STATUSES = ['todo', 'in_progress', 'done'] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  user_id: string | null;
  user?: User | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_on: string | null;
  read_only: boolean;
  created_at: string;
  updated_at: string;
}

export interface TaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_on?: string | null;
  user_id?: string | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive';
  read_only: boolean;
  created_at: string;
  updated_at: string;
}

export interface PageMeta {
  has_more: boolean;
  next_cursor: string | null;
  total: number | null;
}

export interface Page<T> {
  data: T[];
  meta: PageMeta;
}

export interface ApiFieldError {
  pointer: string;
  code: string;
  detail: string;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status: number;
  code?: string;
  detail?: string;
  instance?: string;
  request_id?: string;
  errors?: ApiFieldError[];
}
