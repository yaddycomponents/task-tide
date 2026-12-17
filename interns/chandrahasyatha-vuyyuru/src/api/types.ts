export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskSort = 'created_at' | '-created_at' | 'title' | '-title';

export interface User {
  id: string;
  name: string;
  email: string;
  gender?: string;
  status: 'active' | 'inactive';
  read_only?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Task {
  id: string;
  user_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_on: string | null;
  read_only: boolean;
  created_at: string;
  updated_at: string;
  user?: User | null;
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

export interface TaskListParams {
  status?: TaskStatus[];
  priority?: TaskPriority[];
  user_id?: string | string[];
  search?: string;
  sort?: TaskSort;
  after?: string;
  size?: number;
  includeUser?: boolean;
  count?: boolean;
}

export interface PageMeta {
  has_more: boolean;
  next_cursor: string | null;
  total: number | null;
  cursors?: (string | undefined)[];
}

export interface Page<T> {
  data: T[];
  meta: PageMeta;
}

export interface ApiFieldError {
  pointer: string;
  code?: string;
  detail: string;
}

export interface ApiProblemDetails {
  type?: string;
  title?: string;
  status: number;
  code?: string;
  detail?: string;
  instance?: string;
  request_id?: string;
  errors?: ApiFieldError[];
}
