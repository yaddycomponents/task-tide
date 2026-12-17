import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listUsers } from './users';

export function useUsersQuery() {
  return useQuery({
    queryKey: ['users'],
    queryFn: listUsers,
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
  });
}

export function useUsersById() {
  const usersQuery = useUsersQuery();
  const usersById = useMemo(
    () => new Map((usersQuery.data ?? []).map((user) => [user.id, user])),
    [usersQuery.data],
  );

  return { usersQuery, usersById };
}
