// Changes tasks on GoREST and refreshes the task lists afterwards.
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createTask,
  deleteTask,
  updateTask,
  type CreateTaskInput,
  type UpdateTaskInput,
} from './tasks'

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(input),
    // ['tasks'] matches every filtered list (['tasks', {...}]), so all of them refetch
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  })
}

type UpdateVariables = {
  id: string
  changes: UpdateTaskInput
}

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, changes }: UpdateVariables) => updateTask(id, changes),
    onSuccess: (_task, { id }) => {
      // Refresh every list and this task's own query
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['task', id] })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: (_result, id) => {
      // Remove, don't invalidate: refetching a deleted task would only return 404
      queryClient.removeQueries({ queryKey: ['task', id] })
      // Refresh every task list (all filters share the ['tasks'] prefix)
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}
