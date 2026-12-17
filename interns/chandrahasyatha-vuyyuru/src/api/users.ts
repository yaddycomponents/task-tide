import { apiFetch } from './client';
import type { Page, User } from './types';

export interface UserListParams {
  search?: string;
  size?: number;
  activeOnly?: boolean;
}

export function listUsers(params: UserListParams = {}): Promise<Page<User>> {
  const searchParams = new URLSearchParams();
  searchParams.set('page[size]', String(params.size ?? 50));

  if (params.activeOnly !== false) {
    searchParams.set('filter[status]', 'active');
  }

  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    searchParams.set('search', trimmedSearch);
  }

  return apiFetch<Page<User>>(`/users?${searchParams.toString()}`);
}
