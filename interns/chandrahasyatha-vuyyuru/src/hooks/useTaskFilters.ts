import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { TaskPriority, TaskSort, TaskStatus } from '../api';

const VALID_STATUSES: readonly TaskStatus[] = ['todo', 'in_progress', 'done'];
const VALID_PRIORITIES: readonly TaskPriority[] = ['low', 'medium', 'high', 'urgent'];
const VALID_SORTS: readonly TaskSort[] = ['created_at', '-created_at', 'title', '-title'];
const DEFAULT_SORT: TaskSort = '-created_at';

function parseEnumList<T extends string>(raw: string | null, allowed: readonly T[]): T[] {
  if (!raw) return [];
  const allowedSet = new Set<string>(allowed);
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter((item): item is T => allowedSet.has(item));
}

function parseSort(raw: string | null): TaskSort {
  if (raw && (VALID_SORTS as readonly string[]).includes(raw)) {
    return raw as TaskSort;
  }
  return DEFAULT_SORT;
}

export interface TaskFilters {
  status: TaskStatus[];
  priority: TaskPriority[];
  user_ids: string[];
  search: string;
  sort: TaskSort;
}

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo<TaskFilters>(
    () => ({
      status: parseEnumList(searchParams.get('status'), VALID_STATUSES),
      priority: parseEnumList(searchParams.get('priority'), VALID_PRIORITIES),
      user_ids: (searchParams.get('user_id') ?? '').split(',').filter(Boolean),
      search: searchParams.get('search') ?? '',
      sort: parseSort(searchParams.get('sort')),
    }),
    [searchParams]
  );

  const updateParam = useCallback(
    (key: string, value: string | null, replace = false) => {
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
        { replace }
      );
    },
    [setSearchParams]
  );

  const setStatus = useCallback(
    (nextStatus: TaskStatus[]) =>
      updateParam('status', nextStatus.length > 0 ? nextStatus.join(',') : null),
    [updateParam]
  );

  const setPriority = useCallback(
    (nextPriority: TaskPriority[]) =>
      updateParam('priority', nextPriority.length > 0 ? nextPriority.join(',') : null),
    [updateParam]
  );

  const setUserId = useCallback(
    (nextUserIds: string[]) => updateParam('user_id', nextUserIds.length ? nextUserIds.join(',') : null),
    [updateParam]
  );

  const setSearch = useCallback(
    (nextSearch: string) => updateParam('search', nextSearch || null, true),
    [updateParam]
  );

  const setSort = useCallback(
    (nextSort: TaskSort) => updateParam('sort', nextSort !== DEFAULT_SORT ? nextSort : null),
    [updateParam]
  );

  const clearFilters = useCallback(() => {
    setSearchParams({});
  }, [setSearchParams]);

  const hasActiveFilters =
    filters.status.length > 0 ||
    filters.priority.length > 0 ||
    filters.user_ids.length > 0 ||
    Boolean(filters.search.trim());

  return {
    filters,
    hasActiveFilters,
    setStatus,
    setPriority,
    setUserId,
    setSearch,
    setSort,
    clearFilters,
  };
}
