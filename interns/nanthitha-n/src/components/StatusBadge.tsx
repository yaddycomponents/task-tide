import type { TaskPriority, TaskStatus } from '../api';
import classes from './StatusBadge.module.css';

const STATUS_META: Record<TaskStatus, { label: string; className: string }> = {
  todo: { label: 'To do', className: classes.statusTodo },
  in_progress: { label: 'In progress', className: classes.statusInProgress },
  done: { label: 'Done', className: classes.statusDone },
};

const PRIORITY_META: Record<TaskPriority, { label: string; className: string }> = {
  low: { label: 'Low', className: classes.priorityLow },
  medium: { label: 'Medium', className: classes.priorityMedium },
  high: { label: 'High', className: classes.priorityHigh },
  urgent: { label: 'Urgent', className: classes.priorityUrgent },
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  const meta = STATUS_META[status];
  return <span className={`${classes.pill} ${meta.className}`}>{meta.label}</span>;
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const meta = PRIORITY_META[priority];
  return <span className={`${classes.pill} ${meta.className}`}>{meta.label}</span>;
}

export function SampleBadge() {
  return <span className={`${classes.pill} ${classes.samplePill}`}>Sample</span>;
}

interface StatusSelectProps {
  value: TaskStatus;
  taskTitle: string;
  disabled?: boolean;
  onChange: (status: TaskStatus) => void;
}

export function StatusSelect({
  value,
  taskTitle,
  disabled = false,
  onChange,
}: StatusSelectProps) {
  const meta = STATUS_META[value];

  return (
    <select
      aria-label={`Status for ${taskTitle}`}
      className={`${classes.statusSelect} ${meta.className}`}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.currentTarget.value as TaskStatus)}
    >
      <option value="todo">To do</option>
      <option value="in_progress">In progress</option>
      <option value="done">Done</option>
    </select>
  );
}
