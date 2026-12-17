import { useCallback } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { isTaskStatus } from '../api/taskStatus';
import type { TaskPriority, TaskStatus } from '../api/types';

export interface TaskFilters {
  status?: TaskStatus;
  priority: TaskPriority[];
  search: string;
  assignee?: string;
}

const VALID_PRIORITIES = new Set<TaskPriority>(['low', 'medium', 'high', 'urgent']);

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const rawStatus = searchParams.get('status');
  const rawPriorities = searchParams.get('priority')?.split(',') ?? [];

  const filters: TaskFilters = {
    status: rawStatus && isTaskStatus(rawStatus) ? rawStatus : undefined,
    priority: rawPriorities.filter((priority): priority is TaskPriority =>
      VALID_PRIORITIES.has(priority as TaskPriority),
    ),
    search: searchParams.get('q') ?? '',
    assignee: searchParams.get('assignee') ?? undefined,
  };

  const setFilter = useCallback(
    (key: 'status' | 'search', value: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const normalizedValue = key === 'search' ? value?.trim() ?? null : value;
          if (normalizedValue) {
            next.set(key === 'search' ? 'q' : key, normalizedValue);
          } else {
            next.delete(key === 'search' ? 'q' : key);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const submitSearch = useCallback(
    (value: string) => {
      const trimmed = value.trim();
      if (!trimmed) return;

      if (pathname === '/tasks') {
        setFilter('search', trimmed);
        return;
      }

      const params = new URLSearchParams();
      params.set('q', trimmed);
      const search = params.toString();
      navigate({ pathname: '/tasks', search: search ? `?${search}` : '' });
    },
    [navigate, pathname, setFilter],
  );

  const setPriorities = useCallback(
    (priorities: TaskPriority[]) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (priorities.length) next.set('priority', priorities.join(','));
          else next.delete('priority');
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setAssignee = useCallback(
    (assignee: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (assignee) next.set('assignee', assignee);
          else next.delete('assignee');
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const clearFilters = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  return { filters, setFilter, submitSearch, setPriorities, setAssignee, clearFilters };
}
