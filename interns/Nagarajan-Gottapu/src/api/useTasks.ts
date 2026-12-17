import { useInfiniteQuery } from '@tanstack/react-query';
import { listTasks } from './tasks';
import type { TaskFilters } from '../hooks/useTaskFilters';

export function useTasks(filters: TaskFilters) {
  return useInfiniteQuery({
    queryKey: ['tasks', filters],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      listTasks({
        statuses: filters.statuses,
        priorities: filters.priorities,
        userId: filters.userId || undefined,
        search: filters.search || undefined,
        sort: '-created_at',
        after: pageParam,
        includeCount: true,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.meta.has_more ? lastPage.meta.next_cursor : undefined,
  });
}
