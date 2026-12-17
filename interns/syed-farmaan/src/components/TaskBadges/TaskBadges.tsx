import { Badge } from '@mantine/core';
import type { TaskPriority, TaskStatus } from '../../api/types';

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
};

const STATUS_COLOR: Record<TaskStatus, string> = {
  todo: 'gray',
  in_progress: 'blue',
  done: 'teal',
};

const PRIORITY_LABEL: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};

const PRIORITY_COLOR: Record<TaskPriority, string> = {
  low: 'gray',
  medium: 'yellow',
  high: 'orange',
  urgent: 'red',
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge variant="outline" color={STATUS_COLOR[status]} radius="xl" tt="none" fw={500}>
      {STATUS_LABEL[status]}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <Badge variant="light" color={PRIORITY_COLOR[priority]} radius="xl" tt="none" fw={500}>
      {PRIORITY_LABEL[priority]}
    </Badge>
  );
}
