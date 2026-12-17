export const TASK_STATUSES = ['todo', 'in_progress', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export type UserStatus = 'active' | 'inactive';

export interface Task {
  id: string;
  user_id: string | null;
  title: string;
  description: string;
  due_on: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  read_only: boolean;
  created_at: string;
  updated_at: string;
  user?: User | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  read_only: boolean;
  created_at: string;
  updated_at: string;
}

export interface Page<T> {
  data: T[];
  meta: {
    has_more: boolean;
    next_cursor: string | null;
    total: number | null;
  };
}

export interface ApiErrorBody {
  type?: string;
  title?: string;
  status?: number;
  code?: string;
  detail?: string;
  instance?: string;
  request_id?: string;
  errors?: Array<{ pointer: string; code: string; detail: string }>;
}
