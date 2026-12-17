import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Page, User } from './types';

export async function fetchUsers(): Promise<Page<User>> {
  return apiFetch<Page<User>>('/users?page[size]=50&filter[status]=active');
}

export function useUsersQuery() {
  return useQuery({
    queryKey: ['users', 'active'],
    queryFn: fetchUsers,
    staleTime: 60_000,
  });
}
