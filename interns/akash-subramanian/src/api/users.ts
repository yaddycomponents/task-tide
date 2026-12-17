import { apiFetch } from './client';
import type { CreateUserInput, Page, User, UserListParams } from './types';

export function listUsers(params: UserListParams = {}): Promise<Page<User>> {
  const searchParams = new URLSearchParams();

  searchParams.set('page[size]', String(params.pageSize ?? 50));
  searchParams.set('filter[status]', 'active');

  if (params.after) {
    searchParams.set('page[after]', params.after);
  }

  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    searchParams.set('search', trimmedSearch);
  }

  return apiFetch<Page<User>>(`/users?${searchParams.toString()}`);
}

export function createUser(input: CreateUserInput): Promise<User> {
  return apiFetch<User>('/users', {
    method: 'POST',
    body: JSON.stringify({
      status: 'active',
      ...input,
    }),
  });
}
