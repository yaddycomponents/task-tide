export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface User {
  id: string;
  name: string;
  email: string;
  gender?: string;
  status: 'active' | 'inactive';
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_on: string | null;
  user_id: string | null;
  user?: User | null;
  read_only?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PageMeta {
  next_cursor: string | null;
  has_more: boolean;
  total?: number | null;
}

export interface Page<T> {
  data: T[];
  meta: PageMeta;
}

export interface ApiFieldError {
  pointer?: string;
  field?: string;
  detail: string;
}

export interface ApiErrorResponse {
  errors?: ApiFieldError[];
  message?: string;
}
