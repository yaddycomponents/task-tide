import type { TaskPriority, TaskStatus } from '../api/types'

export const statusLabels: Record<TaskStatus, { label: string; color: string }> = {
  todo: { label: 'To do', color: 'gray' },
  in_progress: { label: 'In progress', color: 'blue' },
  done: { label: 'Done', color: 'green' },
}

export const priorityLabels: Record<TaskPriority, { label: string; color: string }> = {
  low: { label: 'Low', color: 'gray' },
  medium: { label: 'Medium', color: 'yellow' },
  high: { label: 'High', color: 'orange' },
  urgent: { label: 'Urgent', color: 'red' },
}
