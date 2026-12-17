import { apiFetch } from './client';
import type { Page, User } from './types';

export function fetchActiveUsers(): Promise<Page<User>> {
  return apiFetch<Page<User>>('/users?filter[status]=active&page[size]=50');
}
