import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskFilters,
  type TaskPriority,
  type TaskStatus,
} from '../api/types.ts'
import { useDebounce } from './useDebounce.ts'

function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.includes(value as TaskStatus)
}

function isTaskPriority(value: string): value is TaskPriority {
  return TASK_PRIORITIES.includes(value as TaskPriority)
}

function readValues<T extends string>(
  params: URLSearchParams,
  key: string,
  predicate: (value: string) => value is T,
): T[] {
  const value = params.get(key)
  return value ? value.split(',').filter(predicate) : []
}

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlSearch = searchParams.get('q') ?? ''
  const [search, setSearch] = useState(urlSearch)
  const debouncedSearch = useDebounce(search)

  const filters = useMemo<TaskFilters>(
    () => ({
      assignee: searchParams.get('assignee'),
      priority: readValues(searchParams, 'priority', isTaskPriority),
      search: urlSearch,
      status: readValues(searchParams, 'status', isTaskStatus),
    }),
    [searchParams, urlSearch],
  )

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(searchParams)

      if (value) {
        next.set(key, value)
      } else {
        next.delete(key)
      }

      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  useEffect(() => {
    setSearch(urlSearch)
  }, [urlSearch])

  useEffect(() => {
    if (debouncedSearch !== urlSearch) {
      updateParam('q', debouncedSearch || null)
    }
  }, [debouncedSearch, updateParam, urlSearch])

  return {
    filters,
    search,
    setAssignee: (assignee: string | null) => updateParam('assignee', assignee),
    setPriority: (priority: TaskPriority[]) => updateParam('priority', priority.join(',') || null),
    setSearch,
    setStatus: (status: TaskStatus[]) => updateParam('status', status.join(',') || null),
  }
}
