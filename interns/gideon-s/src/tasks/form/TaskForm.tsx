// The /tasks/new and /tasks/:id/edit page: waits for the task to load, then shows the form.
import { Button, Skeleton, Stack, Text, Title } from '@mantine/core'
import { Link, useParams } from 'react-router'
import { ApiError } from '../../api/client'
import { useTask } from '../../api/useTask'
import { TaskFormFields } from './TaskFormFields'
import classes from './TaskForm.module.css'

export function TaskForm() {
  // /tasks/new has no id; /tasks/:id/edit does
  const { id } = useParams()
  const taskQuery = useTask(id)

  // isLoading, not isPending: on /tasks/new the query is disabled, so it is "pending" forever
  if (taskQuery.isLoading) {
    return (
      <Stack className={classes.page} aria-label="Loading task">
        <Skeleton height={30} width="50%" />
        <Skeleton height={440} radius="lg" />
      </Stack>
    )
  }

  if (taskQuery.isError) {
    const notFound =
      taskQuery.error instanceof ApiError && taskQuery.error.status === 404
    return (
      <Stack className={classes.page} align="flex-start">
        <Title order={1}>
          {notFound ? 'Task not found' : 'Could not load this task'}
        </Title>
        <Text size="sm" c="dimmed">
          {taskQuery.error.message}
        </Text>
        {!notFound && (
          <Button variant="default" onClick={() => taskQuery.refetch()}>
            Retry
          </Button>
        )}
        <Button component={Link} to="/tasks" variant="subtle">
          Back to tasks
        </Button>
      </Stack>
    )
  }

  // key: another task (or "new") gets a fresh form with fresh state
  return <TaskFormFields key={id ?? 'new'} task={taskQuery.data} />
}
