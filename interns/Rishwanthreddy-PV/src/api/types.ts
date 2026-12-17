export const taskStatuses = ['todo', 'in_progress', 'done'] as const
export const taskPriorities = ['low', 'medium', 'high', 'urgent'] as const
//Done
export type TaskStatus = (typeof taskStatuses)[number]
export type TaskPriority = (typeof taskPriorities)[number]

export type User = {
  id: string
  name: string
  email: string
  status: 'active' | 'inactive'
  read_only: boolean
  created_at: string
  updated_at: string
}

export type Task = {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  due_on: string | null
  user_id: string | null
  user?: User | null
  read_only: boolean
  created_at: string
  updated_at: string
}

export type TaskInput = Pick<Task, 'title' | 'description' | 'status' | 'priority' | 'due_on' | 'user_id'>
export type TaskPatch = Partial<TaskInput>

export const taskFields = ['title', 'description', 'status', 'priority', 'due_on', 'user_id'] as const satisfies readonly (keyof TaskInput)[]

export type Page<T> = {
  data: T[]
  meta: {
    has_more: boolean
    next_cursor: string | null
    total?: number | null
  }
}
