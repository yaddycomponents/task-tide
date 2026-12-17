import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import type { TaskPriority, TaskSort, TaskStatus } from '../api';

const VALID_STATUSES: readonly TaskStatus[] = ['todo', 'in_progress', 'done'];
const VALID_PRIORITIES: readonly TaskPriority[] = ['low', 'medium', 'high', 'urgent'];
const VALID_SORTS: readonly TaskSort[] = ['-created_at', 'created_at', 'title', '-title'];
const DEFAULT_SORT: TaskSort = '-created_at';

function parseEnumList<T extends string>(raw: string | null, allowed: readonly T[]): T[] {
  if (!raw) {
    return [];
  }

  const valid = raw
    .split(',')
    .map((item) => item.trim())
    .filter((item): item is T => (allowed as readonly string[]).includes(item));

  return Array.from(new Set(valid));
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseUserId(raw: unknown): string | null {
  if (typeof raw !== 'string') {
    return null;
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  return UUID_REGEX.test(trimmed) ? trimmed : null;
}

function parseSort(raw: string | null): TaskSort {
  if (raw && (VALID_SORTS as readonly string[]).includes(raw)) {
    return raw as TaskSort;
  }

  return DEFAULT_SORT;
}

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const status = parseEnumList(searchParams.get('status'), VALID_STATUSES);
  const priority = parseEnumList(searchParams.get('priority'), VALID_PRIORITIES);
  const userId = parseUserId(searchParams.get('user_id'));
  const search = searchParams.get('search') ?? '';
  const sort = parseSort(searchParams.get('sort'));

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
    (next: TaskStatus[]) => {
      updateParam('status', next.length > 0 ? next.join(',') : null);
    },
    [updateParam]
  );

  const setPriority = useCallback(
    (next: TaskPriority[]) => {
      updateParam('priority', next.length > 0 ? next.join(',') : null);
    },
    [updateParam]
  );

  const setUserId = useCallback(
    (next: string | null) => {
      const valid = parseUserId(next);
      updateParam('user_id', valid);
    },
    [updateParam]
  );

  const setSearch = useCallback(
    (next: string) => {
      updateParam('search', next.length > 0 ? next : null, true);
    },
    [updateParam]
  );

  const setSort = useCallback(
    (next: TaskSort) => {
      updateParam('sort', next === DEFAULT_SORT ? null : next);
    },
    [updateParam]
  );

  const clearFilters = useCallback(() => {
    setSearchParams(new URLSearchParams());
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
    clearFilters,
  };
}
