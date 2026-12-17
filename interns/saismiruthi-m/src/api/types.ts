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
  user_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_on: string | null;
  read_only?: boolean;
  user?: User;
  created_at?: string;
  updated_at?: string;
}

export interface TaskCreateInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_on?: string | null;
  user_id?: string | null;
}

export type TaskUpdateInput = Partial<TaskCreateInput>;

export interface PageMeta {
  next_cursor: string | null;
  has_more: boolean;
  total?: number;
}

export interface Page<T> {
  data: T[];
  meta: PageMeta;
}

export interface ValidationErrorItem {
  pointer?: string;
  detail: string;
}

export interface ApiErrorResponse {
  detail?: string;
  message?: string;
  errors?: ValidationErrorItem[];
}
