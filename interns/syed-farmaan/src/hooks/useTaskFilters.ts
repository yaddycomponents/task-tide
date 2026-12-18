import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import type { TaskFilters } from '../api/tasks';
import type { TaskStatus } from '../api/types';

const STATUSES: readonly TaskStatus[] = ['todo', 'in_progress', 'done'];

// The URL can say anything (?status=banana), so only accept known statuses.
function isTaskStatus(value: string | null): value is TaskStatus {
  return STATUSES.some((status) => status === value);
}

/**
 * The Tasks filters live in the URL (?status=todo&q=login), not in useState,
 * so a refresh keeps them and the link can be shared.
 */
export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get('status');
  const filters: TaskFilters = {
    status: isTaskStatus(rawStatus) ? rawStatus : null,
    search: searchParams.get('q') ?? '',
  };

  // Change one URL parameter and keep the others. An empty value removes the parameter.
  const setParam = useCallback(
    (key: 'status' | 'q', value: string | null) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          if (value) {
            next.set(key, value);
          } else {
            next.delete(key);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setStatus = useCallback((status: TaskStatus | null) => setParam('status', status), [setParam]);
  const setSearch = useCallback((search: string) => setParam('q', search.trim() || null), [setParam]);
  const clearFilters = useCallback(() => setSearchParams({}, { replace: true }), [setSearchParams]);

  return { filters, setStatus, setSearch, clearFilters };
}
