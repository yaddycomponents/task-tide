export const TASK_STATUSES = ['todo', 'in_progress', 'done'] as const
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const

export type TaskStatus = (typeof TASK_STATUSES)[number]
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

export type User = {
  id: string
  name: string
  email: string
  status: string
}

export type TaskUser = Pick<User, 'id' | 'name' | 'email'>

export type Task = {
  id: string
  user_id: string | null
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_on: string | null
  read_only: boolean
  created_at: string
  updated_at: string
  user?: TaskUser | null
}

export type PageMeta = {
  has_more: boolean
  next_cursor: string | null
  total: number | null
}

export type Page<T> = {
  data: T[]
  meta: PageMeta
}

export type TaskFilters = {
  assignee: string | null
  priority: TaskPriority[]
  search: string
  status: TaskStatus[]
}

export type TaskInput = {
  description?: string
  due_on?: string | null
  priority?: TaskPriority
  status?: TaskStatus
  title: string
  user_id?: string | null
}

export type TaskPatch = Partial<TaskInput>
