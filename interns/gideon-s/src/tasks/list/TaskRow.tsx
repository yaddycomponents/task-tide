// One row of the Tasks table: title, status, priority, assignee, due date and actions.
import {
  Anchor,
  Avatar,
  Group,
  Table,
  Text,
  UnstyledButton,
} from '@mantine/core'
import { Link } from 'react-router'
import type { Task } from '../../api/types'
import { PriorityBadge, StatusBadge } from '../shared/TaskBadges'
import { TaskDue } from '../shared/TaskDue'
import classes from './TaskRow.module.css'

type TaskRowProps = {
  task: Task
  // The parent (Tasks.tsx) opens the "Are you sure?" dialog
  onDelete: (task: Task) => void
}

// "Ayaan Khan" becomes "AK"
function getInitials(name: string) {
  return name
    .split(' ')
    .map((word) => word.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function TaskRow({ task, onDelete }: TaskRowProps) {
  return (
    <Table.Tr>
      <Table.Td>
        {/* The title is a link: it goes to the task's own page */}
        <Anchor
          component={Link}
          to={`/tasks/${task.id}`}
          className={classes.title}
        >
          {task.title}
        </Anchor>
      </Table.Td>

      <Table.Td>
        <StatusBadge status={task.status} />
      </Table.Td>

      <Table.Td>
        <PriorityBadge priority={task.priority} />
      </Table.Td>

      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          {/* The name is written next to it, so the avatar is decorative */}
          <Avatar
            size={24}
            classNames={{ placeholder: classes.avatar }}
            aria-hidden="true"
          >
            {task.user ? getInitials(task.user.name) : '–'}
          </Avatar>
          <Text className={classes.secondary}>
            {task.user?.name ?? 'Unassigned'}
          </Text>
        </Group>
      </Table.Td>

      <Table.Td>
        <TaskDue task={task} />
      </Table.Td>

      <Table.Td>
        <Group gap={8} justify="flex-end" wrap="nowrap">
          <Anchor
            component={Link}
            to={`/tasks/${task.id}/edit`}
            className={classes.editLink}
            aria-label={`Edit ${task.title}`}
          >
            Edit
          </Anchor>
          <UnstyledButton
            className={classes.deleteLink}
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
          >
            Delete
          </UnstyledButton>
        </Group>
      </Table.Td>
    </Table.Tr>
  )
}
