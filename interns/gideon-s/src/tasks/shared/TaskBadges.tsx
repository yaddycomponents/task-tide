// Coloured pill badges for a task's status and priority (used by the list and the detail page).
import { Badge } from '@mantine/core'
import type { Task } from '../../api/types'
import classes from './TaskBadges.module.css'

// Each value gets a label and a colour class from TaskBadges.module.css
const statusBadges = {
  todo: { label: 'To do', color: classes.gray },
  in_progress: { label: 'In progress', color: classes.blue },
  done: { label: 'Done', color: classes.green },
}

const priorityBadges = {
  low: { label: 'Low', color: classes.gray },
  medium: { label: 'Medium', color: classes.yellow },
  high: { label: 'High', color: classes.orange },
  urgent: { label: 'Urgent', color: classes.red },
}

export function StatusBadge({ status }: { status: Task['status'] }) {
  const badge = statusBadges[status]
  return (
    <Badge className={`${classes.pill} ${badge.color}`}>{badge.label}</Badge>
  )
}

export function PriorityBadge({ priority }: { priority: Task['priority'] }) {
  const badge = priorityBadges[priority]
  return (
    <Badge className={`${classes.pill} ${badge.color}`}>{badge.label}</Badge>
  )
}
