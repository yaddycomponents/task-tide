import { Badge, Group } from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';
import type { TaskPriority, TaskStatus } from '../api';

const STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
  todo: { label: 'To do', color: 'gray' },
  in_progress: { label: 'In progress', color: 'blue' },
  done: { label: 'Done', color: 'green' },
};

const PRIORITY_META: Record<TaskPriority, { label: string; color: string }> = {
  low: { label: 'Low', color: 'gray' },
  medium: { label: 'Medium', color: 'yellow' },
  high: { label: 'High', color: 'orange' },
  urgent: { label: 'Urgent', color: 'red' },
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  const { label, color } = STATUS_META[status];
  return (
    <Badge variant="light" color={color} radius="xl">
      {label}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const { label, color } = PRIORITY_META[priority];
  return (
    <Badge
      variant="light"
      color={color}
      radius="xl"
      leftSection={
        priority === 'urgent' ? (
          <Group align="center" gap={0}>
            <IconAlertTriangle size={12} stroke={2} aria-hidden="true" />
          </Group>
        ) : undefined
      }
    >
      {label}
    </Badge>
  );
}
