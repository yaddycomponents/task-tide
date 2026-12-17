import { useQuery } from '@tanstack/react-query';
import { fetchUsers } from './users';

const USERS_STALE_TIME_MS = 5 * 60 * 1000;

export function useUsers(search = '') {
  const trimmedSearch = search.trim();

  return useQuery({
    queryKey: ['users', { search: trimmedSearch }],
    queryFn: () => fetchUsers(trimmedSearch),
    select: (page) => page.data,
    staleTime: USERS_STALE_TIME_MS,
  });
}
