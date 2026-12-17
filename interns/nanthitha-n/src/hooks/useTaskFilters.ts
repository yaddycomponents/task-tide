import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import type { TaskPriority, TaskStatus } from '../api';

const VALID_STATUSES: ReadonlySet<string> = new Set(['todo', 'in_progress', 'done']);
const VALID_PRIORITIES: ReadonlySet<string> = new Set(['low', 'medium', 'high', 'urgent']);

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee?: string;
  search: string;
}

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get('status') ?? '';
  const rawPriority = searchParams.get('priority') ?? '';
  const rawAssignee = searchParams.get('assignee') ?? '';
  const search = searchParams.get('search') ?? '';

  const status: TaskStatus | undefined = VALID_STATUSES.has(rawStatus)
    ? (rawStatus as TaskStatus)
    : undefined;
  const priority: TaskPriority | undefined = VALID_PRIORITIES.has(rawPriority)
    ? (rawPriority as TaskPriority)
    : undefined;
  const assignee = rawAssignee.trim() || undefined;

  const setFilter = useCallback(
    (key: 'status' | 'priority' | 'assignee' | 'search', value: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value && value.trim().length > 0) {
            next.set(key, key === 'search' ? value : value.trim());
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

  return {
    filters: { status, priority, assignee, search } satisfies TaskFilters,
    setFilter,
    clearFilters,
  };
}
