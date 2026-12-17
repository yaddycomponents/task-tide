import { Badge } from '@mantine/core';
import type { TaskStatus } from '../api';
import { STATUS_LABELS } from '../utils/taskUtils';

const STATUS_COLORS: Record<TaskStatus, string> = {
  todo: 'gray',
  in_progress: 'blue',
  done: 'green',
};

interface StatusBadgeProps {
  status: TaskStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge
      color={STATUS_COLORS[status]}
      variant="light"
      size="sm"
      radius="xl"
      fw={500}
    >
      {STATUS_LABELS[status]}
    </Badge>
  );
}
