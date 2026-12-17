import { useQuery } from '@tanstack/react-query';
import { request } from './client';
import type { Page, User } from './types';

export async function getUsers(): Promise<Page<User>> {
  return request<Page<User>>('/users?filter[status]=active&page[size]=50');
}

export function useUsersQuery() {
  return useQuery({
    queryKey: ['users', 'list'],
    queryFn: getUsers,
    staleTime: 60_000,
  });
}
