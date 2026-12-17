import { Badge } from '@mantine/core';
import type { TaskPriority } from '../api';
import { PRIORITY_LABELS } from '../utils/taskUtils';

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: 'gray',
  medium: 'yellow',
  high: 'orange',
  urgent: 'red',
};

interface PriorityBadgeProps {
  priority: TaskPriority;
}

function UrgentAlertIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return (
    <Badge
      color={PRIORITY_COLORS[priority]}
      variant="light"
      size="sm"
      radius="xl"
      fw={500}
      leftSection={priority === 'urgent' ? <UrgentAlertIcon /> : undefined}
    >
      {PRIORITY_LABELS[priority]}
    </Badge>
  );
}
