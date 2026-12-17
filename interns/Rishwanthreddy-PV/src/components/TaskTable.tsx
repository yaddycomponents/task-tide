import { Avatar, Badge, Group, Menu, Table, Text, VisuallyHidden } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useIsMutating } from '@tanstack/react-query'
import { Link } from 'react-router'
import { GoRestError } from '../api/client'
import { taskEditKey } from '../api/taskKeys'
import { taskStatuses, type Task, type TaskStatus } from '../api/types'
import { useTaskEdit } from '../api/useTaskEdit'
import { formatTaskDate, isTaskOverdue } from '../utils/taskDates'
import { DeleteTaskButton } from './DeleteTaskButton'
import { EditTaskButton } from './EditTaskButton'
import { ReadOnlyBadge } from './ReadOnlyBadge'
import { priorityLabels, statusLabels } from './taskLabels'
import styles from './TaskTable.module.css'

function TaskStatusBadge({ task }: { task: Task }) {
  const update = useTaskEdit(task)
  const saving = useIsMutating({ mutationKey: taskEditKey(task.id), exact: true }) > 0
  const { label, color } = statusLabels[task.status]

  if (task.read_only || task.status === 'done') {
    return <Badge variant="light" color={color} tt="none">{label}</Badge>
  }

  async function changeStatus(status: TaskStatus) {
    if (saving || status === task.status) return

    try {
      await update.mutateAsync({ status })
    } catch (error) {
      // Other request errors already show a notification in useTaskEdit.
      if (error instanceof GoRestError && error.status === 422) {
        const fieldError = error.fieldErrors.find(({ pointer }) => pointer.split('/').at(-1) === 'status')
        notifications.show({
          title: 'Could not update status',
          message: fieldError?.detail ?? 'GoREST rejected this status change.',
          color: 'red',
        })
      }
    }
  }

  return (
    <Menu position="bottom-start" withinPortal>
      <Menu.Target>
        <Badge
          component="button"
          type="button"
          variant="light"
          color={color}
          tt="none"
          className={styles.statusButton}
          aria-label={`Change status for ${task.title}: ${label}`}
          disabled={saving}
        >
          {label}
        </Badge>
      </Menu.Target>
      <Menu.Dropdown>
        {taskStatuses.filter((status) => status !== task.status).map((status) => (
          <Menu.Item key={status} disabled={saving} onClick={() => void changeStatus(status)}>
            {statusLabels[status].label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  )
}

export function TaskTable({ tasks, today }: { tasks: readonly Task[]; today: string }) {
  const hasEditableTasks = tasks.some((task) => !task.read_only)

  return (
    <Table.ScrollContainer minWidth={hasEditableTasks ? '56rem' : '48rem'}>
      <Table aria-label="Tasks" className={styles.table} data-sample-only={!hasEditableTasks || undefined} horizontalSpacing="lg" verticalSpacing="md">
        <Table.Thead className={styles.header}>
          <Table.Tr>
            <Table.Th scope="col">Task</Table.Th>
            <Table.Th scope="col">Status</Table.Th>
            <Table.Th scope="col">Priority</Table.Th>
            <Table.Th scope="col">Assignee</Table.Th>
            <Table.Th scope="col">Due</Table.Th>
            {hasEditableTasks && (
              <Table.Th scope="col" className={styles.actionsHeader}><VisuallyHidden>Actions</VisuallyHidden></Table.Th>
            )}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {tasks.map((task) => {
            const priority = priorityLabels[task.priority]
            const overdue = isTaskOverdue(task, today)
            const taskPath = `/tasks/${encodeURIComponent(task.id)}`

            return (
              <Table.Tr key={task.id}>
                <Table.Td>
                  <Group gap="xs">
                    <Link className={styles.taskLink} to={taskPath}>
                      {task.title}
                    </Link>
                    {task.read_only && <ReadOnlyBadge />}
                  </Group>
                </Table.Td>
                <Table.Td>
                  <TaskStatusBadge task={task} />
                </Table.Td>
                <Table.Td>
                  <Badge variant="light" color={priority.color} tt="none">
                    {task.priority === 'urgent' ? '⚠ Urgent' : priority.label}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs" wrap="nowrap">
                    <Avatar aria-hidden="true" color="tide" name={task.user?.name} size={24}>
                      {task.user ? undefined : '–'}
                    </Avatar>
                    <Text size="sm" className={styles.assigneeName}>{task.user?.name ?? 'Unassigned'}</Text>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c={overdue ? 'var(--mantine-color-red-text)' : undefined} fw={overdue ? 600 : undefined}>
                    {overdue && 'Overdue · '}
                    {task.due_on
                      ? <time dateTime={task.due_on}>{formatTaskDate(task.due_on)}</time>
                      : 'No due date'}
                  </Text>
                </Table.Td>
                {hasEditableTasks && (
                  <Table.Td className={styles.actionsCell}>
                    {!task.read_only && (
                      <Group gap="xs" wrap="nowrap">
                        <EditTaskButton task={task} compact />
                        <DeleteTaskButton key={task.id} task={task} compact />
                      </Group>
                    )}
                  </Table.Td>
                )}
              </Table.Tr>
            )
          })}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  )
}
