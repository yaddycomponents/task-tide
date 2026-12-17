import dayjs from 'dayjs';
import type { Task, TaskPriority, TaskStatus } from '../api';

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};

export function isTaskOverdue(task: Pick<Task, 'due_on' | 'status'>): boolean {
  if (!task.due_on || task.status === 'done') {
    return false;
  }
  return dayjs(task.due_on).isBefore(dayjs(), 'day');
}

export function formatDueDate(dueOn: string | null): string {
  if (!dueOn) {
    return 'No due date';
  }
  const date = dayjs(dueOn);
  if (date.year() === dayjs().year()) {
    return date.format('MMM D');
  }
  return date.format('MMM D, YYYY');
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
