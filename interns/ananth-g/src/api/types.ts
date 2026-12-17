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
  has_more: boolean;
  next_cursor: string | null;
  total?: number;
}

export interface Page<T> {
  data: T[];
  meta: PageMeta;
}

export interface ApiFieldError {
  pointer?: string;
  detail?: string;
  field?: string;
  message?: string;
}

export interface TaskFilters {
  status?: TaskStatus | '';
  priority?: TaskPriority | '';
  user_id?: string;
  search?: string;
  sort?: string;
  after?: string | null;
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
