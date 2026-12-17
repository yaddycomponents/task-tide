import { apiFetch } from './client';
import type { Page, User } from './types';

export async function listUsers(): Promise<User[]> {
  const users: User[] = [];
  let after: string | null = null;

  do {
    const query = new URLSearchParams({ 'page[size]': '100' });
    if (after) query.set('page[after]', after);

    const page = await apiFetch<Page<User>>(`/users?${query.toString()}`);
    users.push(...page.data);
    after = page.meta.has_more ? page.meta.next_cursor : null;
  } while (after);

  return users;
}
