import dayjs from 'dayjs';
import type { Task } from '../api/types';

/** Today as "YYYY-MM-DD" in the user's own time zone, the same format GoREST uses for due_on. */
export function todayString(): string {
  return dayjs().format('YYYY-MM-DD');
}

/**
 * Overdue = not done, has a due date, and that date is before today.
 * "YYYY-MM-DD" strings sort like dates, so plain < works.
 */
export function isOverdue(task: Task, today: string): boolean {
  return task.status !== 'done' && task.due_on !== null && task.due_on < today;
}

/** "2026-12-15" → "Dec 15". */
export function formatDue(dueOn: string): string {
  return dayjs(dueOn).format('MMM D');
}

/** "Ravi Varma" → "RV". */
export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
