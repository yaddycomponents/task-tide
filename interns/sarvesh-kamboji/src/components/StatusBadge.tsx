import { Badge } from '@mantine/core'
import type { TaskPriority, TaskStatus } from '../api/types.ts'
import styles from './StatusBadge.module.css'

const statusLabels: Record<TaskStatus, string> = {
  done: 'Done',
  in_progress: 'In progress',
  todo: 'To do',
}

const priorityLabels: Record<TaskPriority, string> = {
  high: 'High',
  low: 'Low',
  medium: 'Medium',
  urgent: 'Urgent',
}

const statusColors: Record<TaskStatus, string> = {
  done: 'green',
  in_progress: 'blue',
  todo: 'gray',
}

const priorityColors: Record<TaskPriority, string> = {
  high: 'orange',
  low: 'gray',
  medium: 'yellow',
  urgent: 'red',
}

function AlertIcon() {
  return (
    <svg
      aria-hidden="true"
      className={styles.icon}
      fill="none"
      height="12"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width="12"
    >
      <circle cx="12" cy="12" r="9" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      className={styles.icon}
      fill="none"
      height="11"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width="11"
    >
      <rect height="11" rx="2" width="16" x="4" y="11" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  )
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge
      className={styles.badge}
      color={statusColors[status]}
      radius="xl"
      variant="light"
    >
      {statusLabels[status]}
    </Badge>
  )
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <Badge
      className={styles.badge}
      color={priorityColors[priority]}
      leftSection={priority === 'urgent' ? <AlertIcon /> : undefined}
      radius="xl"
      variant="light"
    >
      {priorityLabels[priority]}
    </Badge>
  )
}

export function SampleBadge() {
  return (
    <Badge
      className={styles.sampleBadge}
      color="gray"
      leftSection={<LockIcon />}
      radius="xl"
      variant="light"
    >
      Sample
    </Badge>
  )
}

export { priorityLabels, statusLabels }
