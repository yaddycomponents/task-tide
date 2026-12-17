import { Badge } from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';
import type { TaskPriority } from '../../api';

const PRIORITY_META: Record<
  TaskPriority,
  { label: string; color: string; showAlertIcon?: boolean }
> = {
  low: { label: 'Low', color: 'gray' },
  medium: { label: 'Medium', color: 'yellow' },
  high: { label: 'High', color: 'orange' },
  urgent: { label: 'Urgent', color: 'red', showAlertIcon: true },
};

interface PriorityBadgeProps {
  priority: TaskPriority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const { label, color, showAlertIcon } = PRIORITY_META[priority];

  return (
    <Badge
      color={color}
      variant="light"
      radius="xl"
      leftSection={showAlertIcon ? <IconAlertTriangle size={12} aria-hidden="true" /> : undefined}
    >
      {label}
    </Badge>
  );
}
