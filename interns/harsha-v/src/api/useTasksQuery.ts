import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchTasks, type TaskListParams } from './tasks';
import { fetchEditableTasksPage } from './fetchEditableTasksPage';

export type TaskQueryFilters = Omit<TaskListParams, 'after'>;

export function useTasksQuery(filters: TaskQueryFilters) {
  return useInfiniteQuery({
    queryKey: ['tasks', filters],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => fetchEditableTasksPage(filters, pageParam, fetchTasks),
    getNextPageParam: (lastPage) =>
      lastPage.meta.has_more && lastPage.meta.next_cursor
        ? lastPage.meta.next_cursor
        : undefined,
  });
}
