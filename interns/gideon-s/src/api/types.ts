// Describes the GoREST v3 data that TaskTide reads and writes.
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
  user_id: string | null
  title: string
  description: string
  status: 'todo' | 'in_progress' | 'done'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  due_on: string | null
  read_only: boolean
  created_at: string
  updated_at: string
  // GoREST adds the related user only when the request asks for include=user.
  user?: User | null
}

export type Page<T> = {
  data: T[]
  meta: {
    has_more: boolean
    next_cursor: string | null
    total: number | null
  }
}
