import { apiRequest } from './client';
import type { Page, User } from './types';

export function fetchActiveUsers(): Promise<Page<User>> {
  const query = new URLSearchParams();
  query.set('filter[status]', 'active');
  query.set('page[size]', '100');

  return apiRequest<Page<User>>(`/users?${query.toString()}`);
}
