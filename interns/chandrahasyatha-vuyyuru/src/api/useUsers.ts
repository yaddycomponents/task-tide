import { useQuery } from '@tanstack/react-query';
import { listUsers } from './users';

export function useUsers() {
  return useQuery({
    queryKey: ['users', { activeOnly: true }],
    queryFn: () => listUsers({ activeOnly: true }),
  });
}
