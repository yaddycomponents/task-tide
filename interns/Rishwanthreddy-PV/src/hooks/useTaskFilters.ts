import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import type { TaskFilters } from '../api/tasks'
import { taskPriorities, taskStatuses, type TaskPriority, type TaskStatus } from '../api/types'

type FilterParam = 'status' | 'priority' | 'assignee' | 'q'
const filterParams: readonly FilterParam[] = ['status', 'priority', 'assignee', 'q']

export function readTaskFilters(params: URLSearchParams): TaskFilters {
  const status = params.get('status')
  const selectedPriorities = params.getAll('priority').flatMap((value) => value.split(','))

  return {
    status: taskStatuses.find((option) => option === status),
    priorities: taskPriorities.filter((option) => selectedPriorities.includes(option)),
    assigneeId: params.get('assignee')?.trim() || undefined,
    search: params.get('q')?.trim() || undefined,
  }
}

export function removeTaskFilterParams(params: URLSearchParams): URLSearchParams {
  const remaining = new URLSearchParams(params)
  for (const name of filterParams) remaining.delete(name)
  return remaining
}

export function useTaskFilters() {
  const [params, setParams] = useSearchParams()

  const setFilter = useCallback((name: FilterParam, value: string, replace = false) => {
    const nextValue = value || null
    if (params.get(name) === nextValue && params.getAll(name).length < 2) return

    const nextParams = new URLSearchParams(params)
    if (nextValue === null) {
      nextParams.delete(name)
    } else {
      nextParams.set(name, nextValue)
    }
    setParams(nextParams, { replace })
  }, [params, setParams])

  const setSearch = useCallback(
    (search: string) => setFilter('q', search.trim(), true),
    [setFilter],
  )

  return {
    filters: readTaskFilters(params),
    setStatus: (status: TaskStatus | null) => setFilter('status', status ?? ''),
    setPriorities: (selected: readonly TaskPriority[]) =>
      setFilter('priority', taskPriorities.filter((option) => selected.includes(option)).join(',')),
    setAssignee: (assigneeId: string | null) => setFilter('assignee', assigneeId?.trim() ?? ''),
    setSearch,
    clearFilters: () => setParams(removeTaskFilterParams(params)),
  }
}
