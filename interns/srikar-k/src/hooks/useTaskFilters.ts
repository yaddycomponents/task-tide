import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskFilters,
  type TaskPriority,
  type TaskStatus,
} from '../api';

function isTaskStatus(value: string): value is TaskStatus {
  return (TASK_STATUSES as readonly string[]).includes(value);
}

function isTaskPriority(value: string): value is TaskPriority {
  return (TASK_PRIORITIES as readonly string[]).includes(value);
}

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get('status') ?? '';
  const status: TaskStatus | '' = isTaskStatus(rawStatus) ? rawStatus : '';

  const rawPriority = searchParams.get('priority') ?? '';
  const priority: TaskPriority[] = rawPriority
    .split(',')
    .map((item) => item.trim())
    .filter(isTaskPriority);

  const assignee = searchParams.get('assignee') ?? '';
  const search = searchParams.get('q') ?? '';

  const updateParam = useCallback(
    (key: string, value: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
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

  const setStatus = useCallback(
    (nextStatus: TaskStatus | '') => updateParam('status', nextStatus),
    [updateParam],
  );

  const setPriority = useCallback(
    (nextPriority: TaskPriority[]) => updateParam('priority', nextPriority.join(',')),
    [updateParam],
  );

  const setAssignee = useCallback(
    (nextAssignee: string) => updateParam('assignee', nextAssignee),
    [updateParam],
  );

  const setSearch = useCallback(
    (nextSearch: string) => updateParam('q', nextSearch),
    [updateParam],
  );

  const resetFilters = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  const filters: TaskFilters = { status, priority, assignee, search };

  return {
    filters,
    status,
    priority,
    assignee,
    search,
    setStatus,
    setPriority,
    setAssignee,
    setSearch,
    resetFilters,
  };
}
