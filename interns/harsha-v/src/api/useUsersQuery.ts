import { useQuery } from '@tanstack/react-query';
import { fetchActiveUsers } from './users';

export function useUsersQuery() {
  return useQuery({
    queryKey: ['users', 'active'],
    queryFn: fetchActiveUsers,
    staleTime: 5 * 60 * 1000,
  });
}
