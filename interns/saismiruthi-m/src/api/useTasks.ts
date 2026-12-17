import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchTasks, type TaskListParams } from './tasks';

export type TaskFiltersInput = Omit<TaskListParams, 'cursor'>;

export function useTasks(filters: TaskFiltersInput) {
  return useInfiniteQuery({
    queryKey: [
      'tasks',
      {
        status: filters.status,
        priority: filters.priority,
        userId: filters.userId,
        search: filters.search?.trim() ?? '',
        sort: filters.sort,
      },
    ],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => fetchTasks({ ...filters, cursor: pageParam }),
    getNextPageParam: (lastPage) =>
      lastPage.meta.has_more ? (lastPage.meta.next_cursor ?? undefined) : undefined,
  });
}


