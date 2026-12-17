import { apiFetch } from './client';
import type { Page, User } from './types';

export interface UserCreateInput {
  name: string;
  email: string;
  gender?: 'male' | 'female';
  status?: 'active' | 'inactive';
}

interface ItemResponse<T> {
  data: T;
}

export function fetchUsers(search?: string): Promise<Page<User>> {
  const query = new URLSearchParams();
  query.set('filter[status]', 'active');
  query.set('page[size]', '50');

  const trimmed = search?.trim();
  if (trimmed) {
    query.set('search', trimmed);
  }

  return apiFetch<Page<User>>(`/users?${query.toString()}`);
}

export async function createUser(input: UserCreateInput): Promise<User> {
  const response = await apiFetch<ItemResponse<User>>('/users', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return response.data;
}
