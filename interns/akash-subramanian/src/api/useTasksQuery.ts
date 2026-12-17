import { useInfiniteQuery } from '@tanstack/react-query';
import { listTasks } from './tasks';
import type { TaskListParams } from './types';

export function useTasksInfiniteQuery(filters: TaskListParams) {
  return useInfiniteQuery({
    queryKey: [
      'tasks',
      'list',
      filters.statuses,
      filters.priorities,
      filters.userId,
      filters.search,
      filters.sort,
    ],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      listTasks({
        ...filters,
        after: pageParam,
        pageSize: 25,
        includeCount: true,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.meta.has_more
        ? (lastPage.meta.next_cursor ?? undefined)
        : undefined,
  });
}
