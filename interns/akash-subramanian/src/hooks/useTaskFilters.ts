import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { TaskPriority, TaskSort, TaskStatus } from '../api';

export type StatusFilter = 'all' | TaskStatus;

const VALID_STATUSES: ReadonlySet<string> = new Set([
  'todo',
  'in_progress',
  'done',
]);

const VALID_PRIORITIES: ReadonlySet<string> = new Set([
  'low',
  'medium',
  'high',
  'urgent',
]);

const VALID_SORTS: ReadonlySet<string> = new Set([
  '-created_at',
  'created_at',
  'title',
  '-title',
]);

export interface TaskFiltersState {
  status: StatusFilter;
  priorities: TaskPriority[];
  assignee: string | null;
  search: string;
  sort: TaskSort;
}

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: TaskFiltersState = useMemo(() => {
    const rawStatus = searchParams.get('status');
    const status: StatusFilter =
      rawStatus && VALID_STATUSES.has(rawStatus)
        ? (rawStatus as TaskStatus)
        : 'all';

    const rawPriority = searchParams.get('priority') ?? '';
    const priorities = rawPriority
      .split(',')
      .map((item) => item.trim())
      .filter((item): item is TaskPriority => VALID_PRIORITIES.has(item));

    const assignee = searchParams.get('assignee')?.trim() || null;
    const search = searchParams.get('q') ?? '';

    const rawSort = searchParams.get('sort');
    const sort: TaskSort =
      rawSort && VALID_SORTS.has(rawSort)
        ? (rawSort as TaskSort)
        : '-created_at';

    return {
      status,
      priorities,
      assignee,
      search,
      sort,
    };
  }, [searchParams]);

  const updateParams = useCallback(
    (updater: (next: URLSearchParams) => void, replace = false) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          updater(next);
          if (next.toString() === prev.toString()) {
            return prev;
          }
          return next;
        },
        { replace }
      );
    },
    [setSearchParams]
  );

  const setStatus = useCallback(
    (status: StatusFilter) => {
      updateParams((next) => {
        if (status === 'all') {
          next.delete('status');
        } else {
          next.set('status', status);
        }
      });
    },
    [updateParams]
  );

  const setPriorities = useCallback(
    (priorities: TaskPriority[]) => {
      updateParams((next) => {
        if (priorities.length === 0) {
          next.delete('priority');
        } else {
          next.set('priority', priorities.join(','));
        }
      });
    },
    [updateParams]
  );

  const setAssignee = useCallback(
    (assignee: string | null) => {
      updateParams((next) => {
        if (!assignee) {
          next.delete('assignee');
        } else {
          next.set('assignee', assignee);
        }
      });
    },
    [updateParams]
  );

  const setSearch = useCallback(
    (search: string) => {
      updateParams((next) => {
        const trimmed = search.trim();
        if (!trimmed) {
          next.delete('q');
        } else {
          next.set('q', trimmed);
        }
      }, true);
    },
    [updateParams]
  );

  const setSort = useCallback(
    (sort: TaskSort) => {
      updateParams((next) => {
        if (sort === '-created_at') {
          next.delete('sort');
        } else {
          next.set('sort', sort);
        }
      });
    },
    [updateParams]
  );

  const clearFilters = useCallback(() => {
    setSearchParams({}, { replace: false });
  }, [setSearchParams]);

  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.priorities.length > 0 ||
    filters.assignee !== null ||
    filters.search.trim().length > 0;

  return {
    filters,
    hasActiveFilters,
    setStatus,
    setPriorities,
    setAssignee,
    setSearch,
    setSort,
    clearFilters,
  };
}
