import { infiniteQueryOptions, mutationOptions, skipToken, useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData, type QueryClient } from '@tanstack/react-query'
import { endSession } from '../store/endSession'
import { useSessionStore } from '../store/session'
import { GoRestError } from './client'
import { taskDetailKey, taskListsKey } from './taskKeys'
import { createTask, deleteTask, getTask, listTasks, type TaskFilters } from './tasks'
import type { Page, Task, TaskInput } from './types'

export function taskListOptions(filters: TaskFilters, token: string | null) {
  return infiniteQueryOptions({
    queryKey: [...taskListsKey, filters] as const,
    queryFn: token
      ? ({ pageParam, signal }) => listTasks({ token, filters, cursor: pageParam, signal })
      : skipToken,
    initialPageParam: null as string | null,
    getNextPageParam: ({ meta }) => meta.has_more ? meta.next_cursor : null,
    retry: false,
  })
}

export function useTasks(filters: TaskFilters) {
  const token = useSessionStore((state) => state.token)
  return useInfiniteQuery(taskListOptions(filters, token))
}

export function useTask(id: string | undefined) {
  const token = useSessionStore((state) => state.token)

  return useQuery({
    queryKey: taskDetailKey(id),
    queryFn: id && token ? ({ signal }) => getTask(token, id, signal) : skipToken,
    retry: false,
  })
}

export function useCreateTask() {
  const token = useSessionStore((state) => state.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (values: TaskInput) => {
      if (!token) throw new Error('Log in to save a task.')
      return createTask(token, values)
    },
    networkMode: 'always',
    retry: false,
    onSuccess: () => {
      if (useSessionStore.getState().token !== token) return

      return queryClient.invalidateQueries({ queryKey: taskListsKey })
    },
    onError: (error) => {
      if (error instanceof GoRestError && error.status === 401 && useSessionStore.getState().token === token) {
        return endSession(queryClient)
      }
    },
  })
}

export function deleteTaskOptions(
  queryClient: QueryClient,
  task: Pick<Task, 'id' | 'read_only'>,
  token: string | null,
) {
  return mutationOptions({
    mutationFn: () => {
      if (!token) throw new Error('Log in to delete a task.')
      if (task.read_only) throw new Error('Sample tasks cannot be deleted.')
      return deleteTask(token, task.id)
    },
    networkMode: 'always',
    retry: false,
    onSuccess: async () => {
      if (useSessionStore.getState().token !== token) return

      const detail = { queryKey: taskDetailKey(task.id), exact: true }
      await Promise.all([
        queryClient.cancelQueries(detail),
        queryClient.cancelQueries({ queryKey: taskListsKey }),
      ])
      if (useSessionStore.getState().token !== token) return

      queryClient.removeQueries(detail)
      queryClient.setQueriesData<InfiniteData<Page<Task>>>({ queryKey: taskListsKey }, (cached) => {
        if (!cached?.pages.some((page) => page.data.some(({ id }) => id === task.id))) return cached

        return {
          ...cached,
          pages: cached.pages.map((page) => {
            const total = page.meta.total
            return {
              ...page,
              data: page.data.filter(({ id }) => id !== task.id),
              meta: total == null ? page.meta : { ...page.meta, total: Math.max(0, total - 1) },
            }
          }),
        }
      })
      await queryClient.invalidateQueries({ queryKey: taskListsKey })
    },
    onError: (error) => {
      if (error instanceof GoRestError && error.status === 401 && useSessionStore.getState().token === token) {
        return endSession(queryClient)
      }
    },
  })
}

export function useDeleteTask(task: Pick<Task, 'id' | 'read_only'>) {
  const token = useSessionStore((state) => state.token)
  const queryClient = useQueryClient()
  return useMutation(deleteTaskOptions(queryClient, task, token))
}
