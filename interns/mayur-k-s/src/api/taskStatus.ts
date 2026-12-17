import { TASK_STATUSES, type TaskStatus } from './types';

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
};

export const TASK_STATUS_OPTIONS = TASK_STATUSES.map((value) => ({
  value,
  label: TASK_STATUS_LABELS[value],
}));

export function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.some((status) => status === value);
}

export function getNextStatuses(status: TaskStatus): TaskStatus[] {
  switch (status) {
    case 'todo':
      return ['in_progress', 'done'];
    case 'in_progress':
      return ['done'];
    case 'done':
      return [];
  }
}

export function isFinalTaskStatus(status: TaskStatus): boolean {
  return getNextStatuses(status).length === 0;
}
