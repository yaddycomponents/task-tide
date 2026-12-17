import { notifications } from '@mantine/notifications'
import {
  type InfiniteData,
  type QueryKey,
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { getErrorMessage } from './client.ts'
import { createTask, deleteTask, fetchTask, fetchTasks, updateTask } from './tasks.ts'
import type { Page, Task, TaskFilters, TaskInput, TaskPatch, TaskStatus } from './types.ts'
import { fetchUsers } from './users.ts'

export const taskKeys = {
  all: ['tasks'] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  list: (filters: TaskFilters) => [...taskKeys.lists(), filters] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
}

export const userKeys = {
  all: ['users'] as const,
  list: () => [...userKeys.all, 'list'] as const,
}

type TaskPages = InfiniteData<Page<Task>, string | null>
type TaskListKey = ReturnType<typeof taskKeys.list>

function replaceTaskInPages(pages: TaskPages, updatedTask: Task): TaskPages {
  return {
    ...pages,
    pages: pages.pages.map((page) => ({
      ...page,
      data: page.data.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
    })),
  }
}

function patchTaskInPages(pages: TaskPages, id: string, status: TaskStatus): TaskPages {
  return {
    ...pages,
    pages: pages.pages.map((page) => ({
      ...page,
      data: page.data.map((task) => (task.id === id ? { ...task, status } : task)),
    })),
  }
}

function requireToken(token: string | null): string {
  if (!token) {
    throw new Error('No GoREST session token is available.')
  }

  return token
}

export function useTasks(token: string | null, filters: TaskFilters) {
  return useInfiniteQuery<Page<Task>, Error, TaskPages, TaskListKey, string | null>({
    enabled: Boolean(token),
    getNextPageParam: (lastPage) =>
      lastPage.meta.has_more ? lastPage.meta.next_cursor ?? undefined : undefined,
    initialPageParam: null as string | null,
    placeholderData: keepPreviousData,
    queryFn: ({ pageParam, signal }) => fetchTasks(requireToken(token), filters, pageParam, signal),
    queryKey: taskKeys.list(filters),
  })
}

export function useTask(token: string | null, id: string) {
  return useQuery({
    enabled: Boolean(token && id),
    queryFn: ({ signal }) => fetchTask(requireToken(token), id, signal),
    queryKey: taskKeys.detail(id),
  })
}

export function useUsers(token: string | null) {
  return useQuery({
    enabled: Boolean(token),
    queryFn: ({ signal }) => fetchUsers(requireToken(token), signal),
    queryKey: userKeys.list(),
  })
}

export function useCreateTask(token: string | null) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: TaskInput) => createTask(requireToken(token), input),
    onSuccess: (task) => {
      queryClient.setQueryData(taskKeys.detail(task.id), task)
      void queryClient.invalidateQueries({ queryKey: taskKeys.lists() })
    },
  })
}

export function useUpdateTask(token: string | null) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: TaskPatch }) =>
      updateTask(requireToken(token), id, patch),
    onSuccess: (task) => {
      queryClient.setQueryData(taskKeys.detail(task.id), task)
      void queryClient.invalidateQueries({ queryKey: taskKeys.lists() })
    },
  })
}

export function useDeleteTask(token: string | null) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteTask(requireToken(token), id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: taskKeys.detail(id) })
      void queryClient.invalidateQueries({ queryKey: taskKeys.lists() })
    },
  })
}

type StatusUpdateContext = {
  detailSnapshot: Task | undefined
  listSnapshots: Array<[QueryKey, TaskPages | undefined]>
}

export function useUpdateTaskStatus(token: string | null) {
  const queryClient = useQueryClient()

  return useMutation<Task, Error, { id: string; status: TaskStatus }, StatusUpdateContext>({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      updateTask(requireToken(token), id, { status }),
    onError: (error, variables, context) => {
      context?.listSnapshots.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data)
      })
      queryClient.setQueryData(taskKeys.detail(variables.id), context?.detailSnapshot)
      notifications.show({
        color: 'red',
        message: getErrorMessage(error),
        title: 'Status was not updated',
      })
    },
    onMutate: async ({ id, status }): Promise<StatusUpdateContext> => {
      await queryClient.cancelQueries({ queryKey: taskKeys.lists() })

      const listSnapshots = queryClient.getQueriesData<TaskPages>({ queryKey: taskKeys.lists() })
      const detailSnapshot = queryClient.getQueryData<Task>(taskKeys.detail(id))

      queryClient.setQueriesData<TaskPages>({ queryKey: taskKeys.lists() }, (pages) =>
        pages ? patchTaskInPages(pages, id, status) : pages,
      )
      queryClient.setQueryData<Task | undefined>(taskKeys.detail(id), (task) =>
        task ? { ...task, status } : task,
      )

      return { detailSnapshot, listSnapshots }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.lists() })
    },
    onSuccess: (task) => {
      queryClient.setQueryData(taskKeys.detail(task.id), task)
      queryClient.setQueriesData<TaskPages>({ queryKey: taskKeys.lists() }, (pages) =>
        pages ? replaceTaskInPages(pages, task) : pages,
      )
    },
  })
}
