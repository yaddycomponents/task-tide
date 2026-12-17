import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { TaskFilters, TaskPriority, TaskStatus } from '../api/types';

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: TaskFilters = useMemo(
    () => ({
      status: (searchParams.get('status') as TaskStatus | null) ?? '',
      priority: (searchParams.get('priority') as TaskPriority | null) ?? '',
      user_id: searchParams.get('user_id') ?? '',
      search: searchParams.get('search') ?? '',
      sort: searchParams.get('sort') ?? '-created_at',
    }),
    [searchParams]
  );

  const setFilter = useCallback(
    (key: keyof TaskFilters, value: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value && value.trim() !== '') {
            next.set(key, value);
          } else {
            next.delete(key);
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const clearFilters = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  return { filters, setFilter, clearFilters };
}
