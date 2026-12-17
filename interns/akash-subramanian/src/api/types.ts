export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskSort = '-created_at' | 'created_at' | 'title' | '-title';

export interface User {
  id: string;
  name: string;
  email: string;
  status?: 'active' | 'inactive';
  read_only?: boolean;
  created_at?: string;
  updated_at?: string;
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

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_on?: string | null;
  user_id?: string | null;
}

export interface TaskListParams {
  statuses?: TaskStatus[];
  priorities?: TaskPriority[];
  userId?: string | null;
  search?: string;
  sort?: TaskSort;
  after?: string | null;
  pageSize?: number;
  includeCount?: boolean;
}

export interface UserListParams {
  search?: string;
  after?: string | null;
  pageSize?: number;
}

export interface CreateUserInput {
  name: string;
  email: string;
  status?: 'active' | 'inactive';
}
