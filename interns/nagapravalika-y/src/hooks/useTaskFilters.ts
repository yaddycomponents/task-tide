import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { TaskPriority, TaskStatus } from '../api';

export interface TaskFilters {
  status?: TaskStatus;
  priorities: TaskPriority[];
  userId?: string;
  search: string;
}

const VALID_STATUSES = new Set<TaskStatus>(['todo', 'in_progress', 'done']);
const VALID_PRIORITIES = new Set<TaskPriority>(['low', 'medium', 'high', 'urgent']);

function parseStatus(value: string | null): TaskStatus | undefined {
  if (value && VALID_STATUSES.has(value as TaskStatus)) {
    return value as TaskStatus;
  }
  return undefined;
}

function parsePriorities(value: string | null): TaskPriority[] {
  if (!value) return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item): item is TaskPriority => VALID_PRIORITIES.has(item as TaskPriority));
}

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo<TaskFilters>(() => {
    return {
      status: parseStatus(searchParams.get('status')),
      priorities: parsePriorities(searchParams.get('priority')),
      userId: searchParams.get('user_id') ?? undefined,
      search: searchParams.get('search') ?? '',
    };
  }, [searchParams]);

  const setStatus = useCallback(
    (status: TaskStatus | undefined) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (status) {
          next.set('status', status);
        } else {
          next.delete('status');
        }
        return next;
      });
    },
    [setSearchParams],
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
    [setSearchParams],
  );

  const setUserId = useCallback(
    (userId: string | undefined) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (userId) {
          next.set('user_id', userId);
        } else {
          next.delete('user_id');
        }
        return next;
      });
    },
    [setSearchParams],
  );

  const setSearch = useCallback(
    (search: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const trimmed = search.trim();
          if (trimmed) {
            next.set('search', trimmed);
          } else {
            next.delete('search');
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const clearFilters = useCallback(() => {
    setSearchParams({});
  }, [setSearchParams]);

  return {
    filters,
    setStatus,
    setPriorities,
    setUserId,
    setSearch,
    clearFilters,
  };
}
