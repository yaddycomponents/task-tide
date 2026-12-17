import { Badge } from '@mantine/core';
import { AlertCircle } from 'lucide-react';
import type { TaskPriority } from '../api';

const PRIORITY_META: Record<TaskPriority, { label: string; color: string; isUrgent?: boolean }> = {
  low: { label: 'Low', color: 'gray' },
  medium: { label: 'Medium', color: 'yellow' },
  high: { label: 'High', color: 'orange' },
  urgent: { label: 'Urgent', color: 'red', isUrgent: true },
};

interface PriorityBadgeProps {
  priority: TaskPriority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const { label, color, isUrgent } = PRIORITY_META[priority];

  return (
    <Badge
      color={color}
      variant="light"
      radius="xl"
      size="sm"
      leftSection={isUrgent ? <AlertCircle size={12} aria-hidden="true" /> : undefined}
    >
      {label}
    </Badge>
  );
}
