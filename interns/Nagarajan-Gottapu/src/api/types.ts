export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface User {
  id: string;
  name: string;
  email: string;
  status?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_on: string | null;
  user_id: string | null;
  read_only?: boolean;
  created_at?: string;
  updated_at?: string;
  user?: User | null;
}

export interface PageMeta {
  has_more: boolean;
  next_cursor: string | null;
  total?: number;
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

export interface GoRestErrorItem {
  pointer?: string;
  detail?: string;
}

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(
    status: number,
    message: string,
    fieldErrors: Record<string, string> = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
