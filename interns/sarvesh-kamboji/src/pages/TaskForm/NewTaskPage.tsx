import { Alert, Text, Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useNavigate } from 'react-router'
import { useCreateTask, useUsers } from '../../api/hooks.ts'
import type { TaskInput } from '../../api/types.ts'
import { ContentCard } from '../../components/ContentCard/ContentCard.tsx'
import { useAuthStore } from '../../store/authStore.ts'
import { TaskForm, type TaskFormValues } from './TaskForm.tsx'
import styles from './TaskForm.module.css'

function toTaskInput(values: TaskFormValues): TaskInput {
  return {
    description: values.description.trim() || undefined,
    due_on: values.dueOn || null,
    priority: values.priority ?? undefined,
    status: values.status ?? undefined,
    title: values.title.trim(),
    user_id: values.userId,
  }
}

export function NewTaskPage() {
  const navigate = useNavigate()
  const token = useAuthStore((state) => state.token)
  const createTask = useCreateTask(token)
  const users = useUsers(token)

  async function handleSubmit(values: TaskFormValues) {
    await createTask.mutateAsync(toTaskInput(values))
    notifications.show({ color: 'teal', message: 'Your new task is ready.', title: 'Task created' })
    navigate('/tasks', { replace: true })
  }

  return (
    <main className={styles.page}>
      <Title order={1}>Create task</Title>
      <Text c="dimmed" mt={4} size="sm">
        Add the details now; you can edit this task again after creation.
      </Text>
      {users.isError && (
        <Alert color="yellow" mt="md" title="Assignees are unavailable">
          You can create an unassigned task and assign it later.
        </Alert>
      )}
      <ContentCard className={styles.formCard} padding="xl">
        <TaskForm
          onCancel={() => navigate('/tasks')}
          onSubmit={handleSubmit}
          submitLabel="Create task"
          users={users.data?.data ?? []}
        />
      </ContentCard>
    </main>
  )
}
