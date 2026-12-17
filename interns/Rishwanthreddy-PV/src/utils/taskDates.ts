import type { Task } from '../api/types'

const dateFormat = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export function formatTaskDate(date: string): string {
  return dateFormat.format(new Date(date))
}

export function getLocalDate(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function isTaskOverdue(task: Pick<Task, 'due_on' | 'status'>, today: string): boolean {
  return task.status !== 'done' && task.due_on !== null && task.due_on < today
}
