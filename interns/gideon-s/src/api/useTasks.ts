// Loads tasks for the current filters, one page at a time.
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { getTasks, type TaskFilters } from './tasks'

export function useTasks(filters: TaskFilters) {
  return useInfiniteQuery({
    // Every filter the request uses is part of the key, so a new filter means a new query
    queryKey: ['tasks', filters],
    queryFn: ({ pageParam, signal }) =>
      getTasks({ ...filters, after: pageParam }, 20, signal),
    // '' means "first page": getTasks skips an empty `after`
    initialPageParam: '',
    // The cursor becomes the next pageParam; undefined means there is nothing more to load
    getNextPageParam: (lastPage) =>
      lastPage.meta.has_more ? lastPage.meta.next_cursor : undefined,
    // While a new filter loads, keep showing the old list instead of "Loading…"
    placeholderData: keepPreviousData,
  })
}
