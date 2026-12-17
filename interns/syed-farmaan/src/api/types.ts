// Types for GoREST v3 data, written from its OpenAPI spec (https://gorest.co.in/public/v3/openapi.json).

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type User = {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive';
  read_only: boolean;
  created_at: string;
  updated_at: string;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  /** A date like "2026-12-20", or null when the task has no due date. */
  due_on: string | null;
  /** The assignee's id, or null when nobody is assigned. */
  user_id: string | null;
  /** The assignee, only present when the request asks for `include=user`. */
  user?: User | null;
  /** True for GoREST's sample data, which can't be changed. */
  read_only: boolean;
  created_at: string;
  updated_at: string;
};

/** The `meta` part of every GoREST list answer. */
export type PageMeta = {
  has_more: boolean;
  next_cursor: string | null;
  /** Only filled in when the request sends `page[count]=true`. */
  total: number | null;
};

/** One page of a list: `{ data: [...], meta: {...} }`. `T` is the item type, e.g. Page<Task>. */
export type Page<T> = {
  data: T[];
  meta: PageMeta;
};

/** GoREST's error body (RFC 9457 "Problem Details"). Every field is optional because we can't trust it. */
export type ProblemDetails = {
  code?: string;
  title?: string;
  detail?: string;
  status?: number;
};
