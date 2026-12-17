// The /tasks/:id page: shows one task with Edit and Delete.
import { Button, Group, Loader, Paper, Stack, Text, Title } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import dayjs from 'dayjs'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError } from '../../api/client'
import { useTask } from '../../api/useTask'
import { DeleteTaskDialog } from '../shared/DeleteTaskDialog'
import { PriorityBadge, StatusBadge } from '../shared/TaskBadges'
import classes from './TaskDetail.module.css'

export function TaskDetail() {
  const { id } = useParams()
  const taskQuery = useTask(id)
  const navigate = useNavigate()
  const [isConfirmOpen, confirm] = useDisclosure(false)

  if (taskQuery.isLoading) {
    return <Loader aria-label="Loading task" />
  }

  if (taskQuery.error instanceof ApiError && taskQuery.error.status === 404) {
    return (
      <Stack align="flex-start">
        <Title order={1}>Task not found</Title>
        <Text c="dimmed">It may have been deleted.</Text>
        <Button component={Link} to="/tasks" variant="default">
          Back to tasks
        </Button>
      </Stack>
    )
  }

  if (taskQuery.isError || !taskQuery.data) {
    return (
      <Stack align="flex-start">
        <Text>Could not load this task.</Text>
        <Button variant="default" onClick={() => taskQuery.refetch()}>
          Retry
        </Button>
      </Stack>
    )
  }

  const task = taskQuery.data

  return (
    <>
      <Group justify="space-between" align="flex-start" mb="xl">
        <div>
          <Title order={1}>{task.title}</Title>
          <Group gap="xs" mt="xs">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </Group>
        </div>

        <Group>
          <Button
            component={Link}
            to={`/tasks/${task.id}/edit`}
            variant="default"
          >
            Edit
          </Button>
          <Button color="red" variant="light" onClick={confirm.open}>
            Delete
          </Button>
        </Group>
      </Group>

      <Paper className={classes.panel}>
        <dl className={classes.details}>
          <dt>Assignee</dt>
          <dd>{task.user?.name ?? 'Unassigned'}</dd>
          <dt>Due</dt>
          <dd>
            {task.due_on
              ? dayjs(task.due_on).format('MMM D, YYYY')
              : 'No due date'}
          </dd>
          <dt>Description</dt>
          <dd>{task.description || 'No description'}</dd>
        </dl>
      </Paper>

      <DeleteTaskDialog
        task={isConfirmOpen ? task : null}
        onClose={confirm.close}
        // replace: Back must not return to a task that no longer exists
        onDeleted={() => navigate('/tasks', { replace: true })}
      />
    </>
  )
}
