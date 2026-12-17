import { apiFetch } from './client';
import type { Page, User } from './types';

export function getUsers(): Promise<Page<User>> {
  return apiFetch<Page<User>>('/users?page[size]=50');
}
