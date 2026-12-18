import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Page, Task, TaskStatus } from './types';

/** What the Tasks page can filter by. Both values come from the URL. */
export type TaskFilters = {
  /** null means "All". */
  status: TaskStatus | null;
  /** '' means no search. */
  search: string;
};

export const PAGE_SIZE = 25;

/** Query keys for tasks, built in one place so every screen uses the same shape. */
export const taskKeys = {
  all: ['tasks'] as const,
  list: (filters: TaskFilters) => ['tasks', 'list', filters] as const,
};

/** GET /tasks with the filters, the assignee included, and the total count. */
export function getTasks(filters: TaskFilters): Promise<Page<Task>> {
  return apiFetch<Page<Task>>('/tasks', {
    query: {
      'filter[status]': filters.status,
      search: filters.search,
      include: 'user',
      'page[size]': PAGE_SIZE,
      'page[count]': true,
    },
  });
}

/** Server state for the Tasks list. The filters are part of the key, so each filter combination is cached separately. */
export function useTasks(filters: TaskFilters) {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn: () => getTasks(filters),
    // While a new filter loads, keep showing the previous rows instead of flashing a skeleton.
    placeholderData: keepPreviousData,
  });
}
