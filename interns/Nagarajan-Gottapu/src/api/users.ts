import { apiRequest } from './client';
import type { Page, User } from './types';

export function listUsers(search?: string): Promise<Page<User>> {
  const query = new URLSearchParams();
  query.set('filter[status]', 'active');
  query.set('page[size]', '50');
  if (search && search.trim()) {
    query.set('search', search.trim());
  }

  return apiRequest<Page<User>>(`/users?${query.toString()}`);
}
