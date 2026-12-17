import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import type { TaskPriority, TaskSort, TaskStatus } from '../api';

const VALID_STATUSES: readonly TaskStatus[] = ['todo', 'in_progress', 'done'];
const VALID_PRIORITIES: readonly TaskPriority[] = ['low', 'medium', 'high', 'urgent'];
const VALID_SORTS: readonly TaskSort[] = ['-created_at', 'created_at', 'title', '-title'];

function isValidStatus(value: string | null): value is TaskStatus {
  return value !== null && (VALID_STATUSES as readonly string[]).includes(value);
}

function isValidPriority(value: string | null): value is TaskPriority {
  return value !== null && (VALID_PRIORITIES as readonly string[]).includes(value);
}

function parsePriorities(value: string | null): TaskPriority[] {
  return [...new Set((value ?? '').split(',').filter(isValidPriority))];
}

function isValidSort(value: string | null): value is TaskSort {
  return value !== null && (VALID_SORTS as readonly string[]).includes(value);
}

function parseUserId(value: string | null): string | null {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === 'NaN') {
    return null;
  }
  return trimmed;
}

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get('status');
  const rawPriority = searchParams.get('priority');
  const rawSort = searchParams.get('sort');

  const status: TaskStatus | '' = isValidStatus(rawStatus) ? rawStatus : '';
  const priority = parsePriorities(rawPriority);
  const userId = parseUserId(searchParams.get('user_id'));
  const search = searchParams.get('search') ?? '';
  const sort: TaskSort = isValidSort(rawSort) ? rawSort : '-created_at';

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value && value.trim()) {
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

  const setStatus = useCallback(
    (nextStatus: TaskStatus | '') => updateParam('status', nextStatus || null),
    [updateParam]
  );

  const setPriority = useCallback(
    (nextPriorities: TaskPriority[]) =>
      updateParam('priority', [...new Set(nextPriorities)].join(',') || null),
    [updateParam]
  );

  const setUserId = useCallback(
    (nextUserId: string | null) => updateParam('user_id', nextUserId),
    [updateParam]
  );

  const setSearch = useCallback(
    (nextSearch: string) => updateParam('search', nextSearch || null),
    [updateParam]
  );

  const setSort = useCallback(
    (nextSort: TaskSort) => updateParam('sort', nextSort === '-created_at' ? null : nextSort),
    [updateParam]
  );

  const resetFilters = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  return {
    status,
    priority,
    userId,
    search,
    sort,
    setStatus,
    setPriority,
    setUserId,
    setSearch,
    setSort,
    resetFilters,
  };
}
