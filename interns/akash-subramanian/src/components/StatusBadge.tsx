import type { ReactNode } from 'react';
import { Badge } from '@mantine/core';
import type { TaskStatus } from '../api';

const STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
  todo: { label: 'To do', color: 'gray' },
  in_progress: { label: 'In progress', color: 'blue' },
  done: { label: 'Done', color: 'green' },
};

interface StatusBadgeProps {
  status: TaskStatus;
  rightSection?: ReactNode;
}

export function StatusBadge({ status, rightSection }: StatusBadgeProps) {
  const { label, color } = STATUS_META[status];

  return (
    <Badge variant="light" color={color} radius="sm" rightSection={rightSection}>
      {label}
    </Badge>
  );
}
