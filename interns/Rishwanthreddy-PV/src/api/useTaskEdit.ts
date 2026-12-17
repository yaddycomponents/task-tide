import { notifications } from '@mantine/notifications'
import { mutationOptions, useMutation, useQueryClient, type InfiniteData, type QueryClient, type QueryKey } from '@tanstack/react-query'
import { endSession } from '../store/endSession'
import { useSessionStore } from '../store/session'
import { GoRestError } from './client'
import { taskDetailKey, taskEditKey, taskListsKey } from './taskKeys'
import { updateTask } from './tasks'
import type { Page, Task, TaskPatch, TaskStatus } from './types'

type TaskPages = InfiniteData<Page<Task>>
type Activity = { pending: number }

const sessionActivity = new WeakMap<QueryClient, { session: object; activity: Activity }>()

function getStatusActivity(queryClient: QueryClient): Activity {
  const session = useSessionStore.getState()
  const current = sessionActivity.get(queryClient)
  if (current?.session === session) return current.activity

  const activity = { pending: 0 }
  sessionActivity.set(queryClient, { session, activity })
  return activity
}

function updateListStatus(
  cached: TaskPages | undefined,
  id: string,
  status: TaskStatus,
  expected?: TaskStatus,
): TaskPages | undefined {
  if (!cached) return cached

  return {
    ...cached,
    pages: cached.pages.map((page) => ({
      ...page,
      data: page.data.map((task) => (
        task.id === id && (expected === undefined || task.status === expected) ? { ...task, status } : task
      )),
    })),
  }
}

export function taskEditOptions(
  queryClient: QueryClient,
  task: Pick<Task, 'id' | 'read_only' | 'status'>,
  token: string | null,
) {
  const detailKey = taskDetailKey(task.id)

  return mutationOptions({
    mutationKey: taskEditKey(task.id),
    mutationFn: (changes: TaskPatch) => {
      if (!token || useSessionStore.getState().token !== token) throw new Error('Log in to edit a task.')
      if (task.read_only) throw new Error('Sample tasks cannot be changed.')
      return updateTask(token, task.id, changes)
    },
    networkMode: 'always',
    retry: false,
    onMutate: async ({ status }) => {
      if (!token || useSessionStore.getState().token !== token || task.read_only) return
      // Check before the optimistic write so marking a task Done can still save.
      if (task.status === 'done') throw new Error('Completed tasks cannot be edited.')

      const activity = getStatusActivity(queryClient)
      activity.pending += 1
      const lists: { key: QueryKey; previous: TaskStatus }[] = []
      let previousDetail: TaskStatus | undefined
      if (!status) return { activity, lists, previousDetail }

      await Promise.all([
        queryClient.cancelQueries({ queryKey: taskListsKey }),
        queryClient.cancelQueries({ queryKey: detailKey, exact: true }),
      ])

      if (activity === getStatusActivity(queryClient)) {
        for (const [key, data] of queryClient.getQueriesData<TaskPages>({ queryKey: taskListsKey })) {
          const cachedTask = data?.pages.flatMap((page) => page.data).find(({ id }) => id === task.id)
          if (!cachedTask) continue

          lists.push({ key, previous: cachedTask.status })
          queryClient.setQueryData<TaskPages>(key, (cached) => updateListStatus(cached, task.id, status))
        }

        previousDetail = queryClient.getQueryData<Task>(detailKey)?.status
        queryClient.setQueryData<Task>(detailKey, (cached) => cached ? { ...cached, status } : cached)
      }
      return { activity, lists, previousDetail }
    },
    onError: async (error, { status }, snapshot) => {
      if (!snapshot || snapshot.activity !== getStatusActivity(queryClient)) return

      for (const { key, previous } of snapshot.lists) {
        queryClient.setQueryData<TaskPages>(key, (cached) => updateListStatus(cached, task.id, previous, status))
      }
      const previous = snapshot.previousDetail
      if (status !== undefined && previous !== undefined) {
        queryClient.setQueryData<Task>(detailKey, (cached) => (
          cached && cached.status === status ? { ...cached, status: previous } : cached
        ))
      }
      if (status && !(error instanceof GoRestError && error.status === 422)) {
        notifications.show({ title: 'Could not update status', message: error.message, color: 'red' })
      }
      if (error instanceof GoRestError && error.status === 401) {
        await endSession(queryClient)
      }
    },
    onSettled: async (_task, _error, _status, snapshot) => {
      if (!snapshot) return
      snapshot.activity.pending -= 1
      if (snapshot.activity !== getStatusActivity(queryClient)) return

      const refresh = [queryClient.invalidateQueries({ queryKey: detailKey, exact: true })]
      if (snapshot.activity.pending === 0) {
        refresh.push(queryClient.invalidateQueries({ queryKey: taskListsKey }))
      }
      await Promise.all(refresh)
    },
  })
}

export function useTaskEdit(task: Pick<Task, 'id' | 'read_only' | 'status'>) {
  const token = useSessionStore((state) => state.token)
  const queryClient = useQueryClient()
  return useMutation(taskEditOptions(queryClient, task, token))
}
