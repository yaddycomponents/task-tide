import { taskFields, type TaskInput, type TaskPatch } from '../api/types'

export function getTaskPatch(original: TaskInput, draft: TaskInput): TaskPatch {
  return Object.fromEntries(
    taskFields
      .filter((field) => original[field] !== draft[field])
      .map((field) => [field, draft[field]]),
  )
}
