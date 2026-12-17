import { Badge } from '@mantine/core';
import type { TaskStatus } from '../api';

const STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
  todo: { label: 'To do', color: 'gray' },
  in_progress: { label: 'In progress', color: 'blue' },
  done: { label: 'Done', color: 'green' },
};

interface StatusBadgeProps {
  status: TaskStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, color } = STATUS_META[status];

  return (
    <Badge color={color} variant="light" radius="xl" size="sm">
      {label}
    </Badge>
  );
}
