// Loads one task by its id (used by the edit form and, later, the detail page).
import { useQuery } from '@tanstack/react-query'
import { getTask } from './tasks'

export function useTask(id: string | undefined) {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => getTask(id ?? ''),
    // No id (the "new task" page) means there is nothing to load
    enabled: id !== undefined,
  })
}
