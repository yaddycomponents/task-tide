import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { TaskFilters } from '../hooks';
import { getTask, listTasks } from './tasks';

export function useTasks(filters: TaskFilters) {
  return useInfiniteQuery({
    queryKey: ['tasks', filters],
    initialPageParam: [] as (string | undefined)[],
    queryFn: async ({ pageParam }) => {
      const assignees: (string | undefined)[] = filters.user_ids.length ? filters.user_ids : [undefined];
      const results = await Promise.all(assignees.map((userId, index) => listTasks({
        status: filters.status,
        priority: filters.priority,
        user_id: userId,
        search: filters.search,
        sort: filters.sort,
        after: pageParam[index],
        count: true,
      })));
      const descending = filters.sort.startsWith('-');
      const sortField = filters.sort.replace('-', '');
      const data = results.flatMap((page) => page.data).sort((a, b) => {
        const left = sortField === 'title' ? a.title.toLocaleLowerCase() : a.created_at;
        const right = sortField === 'title' ? b.title.toLocaleLowerCase() : b.created_at;
        const order = left.localeCompare(right);
        return descending ? -order : order;
      });
      return {
        data,
        meta: {
          has_more: results.some((page) => page.meta.has_more),
          next_cursor: null,
          total: results.reduce((sum, page) => sum + (page.meta.total ?? page.data.length), 0),
          cursors: results.map((page) => page.meta.has_more ? page.meta.next_cursor ?? undefined : undefined),
        },
      };
    },
    getNextPageParam: (lastPage) => lastPage.meta.has_more ? lastPage.meta.cursors : undefined,
  });
}

export function useTask(id: string | undefined) {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => getTask(id!),
    enabled: Boolean(id),
  });
}
