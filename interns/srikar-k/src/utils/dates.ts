import dayjs from 'dayjs';
import type { Task } from '../api';

/**
 * A task is overdue only when it has a due_on date strictly before today (by calendar day)
 * and is not yet marked 'done'.
 */
export function isOverdue(task: Pick<Task, 'due_on' | 'status'>): boolean {
  if (!task.due_on || task.status === 'done') return false;
  return dayjs(task.due_on).isBefore(dayjs(), 'day');
}

export function formatDueDate(dueOn: string | null): string {
  if (!dueOn) return 'No due date';
  const parsed = dayjs(dueOn);
  return parsed.isValid() ? parsed.format('MMM D') : dueOn;
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return '-';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}
