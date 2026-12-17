import { Alert, Button, Group, Modal, Skeleton, Stack, Text, Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useDisclosure } from '@mantine/hooks'
import { useNavigate, useParams } from 'react-router'
import { ApiError, getErrorMessage } from '../../api/client.ts'
import { useDeleteTask, useTask, useUpdateTask, useUsers } from '../../api/hooks.ts'
import type { Task, TaskPatch } from '../../api/types.ts'
import { ContentCard } from '../../components/ContentCard/ContentCard.tsx'
import { PageState } from '../../components/PageState/PageState.tsx'
import { useAuthStore } from '../../store/authStore.ts'
import { TaskForm, type TaskFormValues } from './TaskForm.tsx'
import styles from './TaskForm.module.css'

function toPatch(task: Task, values: TaskFormValues): TaskPatch {
  const patch: TaskPatch = {}
  const title = values.title.trim()
  const description = values.description.trim()
  const dueOn = values.dueOn || null

  if (title !== task.title) {
    patch.title = title
  }

  if ((description || null) !== task.description) {
    patch.description = description
  }

  if (values.status && values.status !== task.status) {
    patch.status = values.status
  }

  if (values.priority && values.priority !== task.priority) {
    patch.priority = values.priority
  }

  if (dueOn !== task.due_on) {
    patch.due_on = dueOn
  }

  if (values.userId !== task.user_id) {
    patch.user_id = values.userId
  }

  return patch
}

export function TaskDetailsPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [deleteOpened, { close: closeDelete, open: openDelete }] = useDisclosure(false)
  const token = useAuthStore((state) => state.token)
  const taskQuery = useTask(token, id ?? '')
  const usersQuery = useUsers(token)
  const updateTask = useUpdateTask(token)
  const deleteTask = useDeleteTask(token)

  if (!id) {
    return (
      <main className={styles.page}>
        <PageState description="The requested task ID is missing." title="Task not found" />
      </main>
    )
  }

  if (taskQuery.isPending) {
    return (
      <main className={styles.page}>
        <Stack gap="md">
          <Skeleton height={42} width="45%" />
          <Skeleton height={500} />
        </Stack>
      </main>
    )
  }

  if (taskQuery.isError) {
    const notFound = taskQuery.error instanceof ApiError && taskQuery.error.status === 404

    return (
      <main className={styles.page}>
        <PageState
          actionLabel={notFound ? 'Back to Tasks' : 'Retry'}
          description={notFound ? 'It may have been deleted or you may not have access to it.' : getErrorMessage(taskQuery.error)}
          icon={notFound ? '?' : '!'}
          onAction={() => (notFound ? navigate('/tasks') : void taskQuery.refetch())}
          title={notFound ? 'Task not found' : 'Task could not be loaded'}
        />
      </main>
    )
  }

  if (!taskQuery.data) {
    return (
      <main className={styles.page}>
        <PageState description="The task response did not contain a task." title="Task could not be loaded" />
      </main>
    )
  }

  const task = taskQuery.data

  async function handleSave(values: TaskFormValues) {
    const patch = toPatch(task, values)

    if (Object.keys(patch).length === 0) {
      notifications.show({ color: 'blue', message: 'Change a field before saving.', title: 'Nothing to update' })
      return
    }

    await updateTask.mutateAsync({ id: task.id, patch })
    notifications.show({ color: 'teal', message: 'Your changes have been saved.', title: 'Task updated' })
    navigate('/tasks', { replace: true })
  }

  async function handleDelete() {
    try {
      await deleteTask.mutateAsync(task.id)
      notifications.show({ color: 'teal', message: 'The task was deleted.', title: 'Task deleted' })
      navigate('/tasks', { replace: true })
    } catch (error) {
      notifications.show({
        color: 'red',
        message: getErrorMessage(error),
        title: 'Task was not deleted',
      })
    }
  }

  return (
    <main className={styles.page}>
      <Group align="flex-start" justify="space-between">
        <div>
          <Title order={1}>{task.read_only ? 'Task details' : 'Edit task'}</Title>
          <Text c="dimmed" mt={4} size="sm">
            {task.read_only
              ? 'This is a read-only GoREST sample task.'
              : 'Only changed fields are sent to GoREST when you save.'}
          </Text>
        </div>
        {!task.read_only && (
          <Button color="red" onClick={openDelete} variant="light">
            Delete task
          </Button>
        )}
      </Group>

      {usersQuery.isError && (
        <Alert color="yellow" mt="md" title="Assignees are unavailable">
          Assignee choices could not be loaded. Retry the page before changing the assignee.
        </Alert>
      )}

      <ContentCard className={styles.formCard} padding="xl">
        <TaskForm
          key={`${task.id}-${task.updated_at}`}
          onCancel={() => navigate('/tasks')}
          onSubmit={handleSave}
          readOnly={task.read_only}
          submitLabel="Save changes"
          task={task}
          users={usersQuery.data?.data ?? []}
        />
      </ContentCard>

      <Modal onClose={closeDelete} opened={deleteOpened} title="Delete task" centered>
        <Stack>
          <Text>
            Delete “{task.title}”? This action cannot be undone.
          </Text>
          <Group justify="flex-end">
            <Button onClick={closeDelete} variant="default">
              Cancel
            </Button>
            <Button color="red" loading={deleteTask.isPending} onClick={() => void handleDelete()}>
              Delete task
            </Button>
          </Group>
        </Stack>
      </Modal>
    </main>
  )
}
