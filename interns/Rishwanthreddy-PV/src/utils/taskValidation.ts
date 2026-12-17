import { taskFields, taskPriorities, taskStatuses, type TaskInput } from '../api/types'
import { getLocalDate } from './taskDates'

export type TaskFieldErrors = Partial<Record<keyof TaskInput, string>>

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function validateTaskField<Field extends keyof TaskInput>(
  field: Field,
  value: TaskInput[Field],
  mode: 'create' | 'edit',
  today = getLocalDate(),
): string | undefined {
  switch (field) {
    case 'title':
      return value?.trim() ? undefined : 'Enter a task title.'
    case 'status':
      return taskStatuses.some((status) => status === value) ? undefined : 'Choose a valid status.'
    case 'priority':
      return taskPriorities.some((priority) => priority === value) ? undefined : 'Choose a valid priority.'
    case 'due_on':
      if (value === null) return
      if (!isCalendarDate(value)) return 'Enter a valid date.'
      return mode === 'create' && value < today ? 'Choose today or a future date.' : undefined
  }
}

export function validateTaskDraft(
  draft: TaskInput,
  mode: 'create' | 'edit',
  today = getLocalDate(),
): TaskFieldErrors {
  const errors: TaskFieldErrors = {}

  for (const field of taskFields) {
    const error = validateTaskField(field, draft[field], mode, today)
    if (error) errors[field] = error
  }

  return errors
}
