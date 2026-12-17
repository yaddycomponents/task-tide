import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { listTasks, type TaskListParams } from './tasks';

export type TaskQueryFilters = Omit<TaskListParams, 'after' | 'pageSize' | 'count' | 'signal'>;

export function useTasksQuery(filters: TaskQueryFilters) {
  return useInfiniteQuery({
    queryKey: ['tasks', filters],
    queryFn: ({ pageParam, signal }) =>
      listTasks({
        status: filters.status,
        priority: filters.priority,
        assignee: filters.assignee,
        search: filters.search,
        pageSize: 6,
        after: pageParam,
        count: !pageParam,
        signal,
      }),
    initialPageParam: null as string | null,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    getNextPageParam: (lastPage) =>
      lastPage.meta.has_more ? (lastPage.meta.next_cursor ?? undefined) : undefined,
  });
}
