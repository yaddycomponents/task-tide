import { useInfiniteQuery } from '@tanstack/react-query';
import { getTasks, type TaskListParams } from './tasks';

export const taskKeys = {
  all: ['tasks'] as const,
  list: (filters: Omit<TaskListParams, 'cursor'>) => ['tasks', filters] as const,
  detail: (id: string) => ['task', id] as const,
};

export function useTasksQuery(filters: Omit<TaskListParams, 'cursor'>) {
  return useInfiniteQuery({
    queryKey: taskKeys.list(filters),
    queryFn: ({ pageParam }) => getTasks({ ...filters, cursor: pageParam }),
    initialPageParam: null as string | null,
    staleTime: 60 * 1000,
    getNextPageParam: (lastPage) =>
      lastPage.meta.has_more ? (lastPage.meta.next_cursor ?? undefined) : undefined,
  });
}
