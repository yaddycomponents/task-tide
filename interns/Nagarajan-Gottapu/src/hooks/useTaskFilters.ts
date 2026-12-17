import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { TaskPriority, TaskStatus } from '../api/types';

const VALID_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done'];
const VALID_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];

export interface TaskFilters {
  statuses: TaskStatus[];
  priorities: TaskPriority[];
  userId: string;
  search: string;
}

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo<TaskFilters>(() => {
    const rawStatus = searchParams.get('status') ?? '';
    const statuses = rawStatus
      .split(',')
      .filter((s): s is TaskStatus => VALID_STATUSES.includes(s as TaskStatus));

    const rawPriority = searchParams.get('priority') ?? '';
    const priorities = rawPriority
      .split(',')
      .filter((p): p is TaskPriority => VALID_PRIORITIES.includes(p as TaskPriority));

    return {
      statuses,
      priorities,
      userId: searchParams.get('assignee') ?? '',
      search: searchParams.get('search') ?? '',
    };
  }, [searchParams]);

  const setStatuses = useCallback(
    (statuses: TaskStatus[]) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (statuses.length > 0) {
          next.set('status', statuses.join(','));
        } else {
          next.delete('status');
        }
        return next;
      });
    },
    [setSearchParams]
  );

  const setPriorities = useCallback(
    (priorities: TaskPriority[]) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (priorities.length > 0) {
          next.set('priority', priorities.join(','));
        } else {
          next.delete('priority');
        }
        return next;
      });
    },
    [setSearchParams]
  );

  const setUserId = useCallback(
    (userId: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (userId) {
          next.set('assignee', userId);
        } else {
          next.delete('assignee');
        }
        return next;
      });
    },
    [setSearchParams]
  );

  const setSearch = useCallback(
    (search: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (search.trim()) {
            next.set('search', search);
          } else {
            next.delete('search');
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const clearFilters = useCallback(() => {
    setSearchParams({});
  }, [setSearchParams]);

  return {
    filters,
    setStatuses,
    setPriorities,
    setUserId,
    setSearch,
    clearFilters,
  };
}
