import { useQuery } from '@tanstack/react-query';
import { listUsers } from './users';

export function useUsersQuery() {
  return useQuery({
    queryKey: ['users', 'active'],
    queryFn: () => listUsers({ pageSize: 50 }),
    staleTime: 60_000,
  });
}
