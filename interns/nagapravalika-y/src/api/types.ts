export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type UserStatus = 'active' | 'inactive';

export interface User {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  read_only?: boolean;
  created_at: string;
  updated_at: string;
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
  created_at: string;
  updated_at: string;
}

export interface PageMeta {
  has_more: boolean;
  next_cursor: string | null;
  total?: number | null;
}

export interface Page<T> {
  data: T[];
  meta: PageMeta;
}

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_on?: string | null;
  user_id?: string | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export interface ValidationErrorItem {
  pointer?: string;
  field?: string;
  detail: string;
}

export interface ApiErrorPayload {
  title?: string;
  detail?: string;
  code?: string;
  status?: number;
  errors?: ValidationErrorItem[];
}
