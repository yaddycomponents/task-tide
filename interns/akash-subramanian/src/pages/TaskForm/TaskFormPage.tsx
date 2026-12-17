import { Link, useNavigate } from 'react-router';
import { Anchor, Group, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { ArrowLeft } from 'lucide-react';
import {
  type CreateTaskInput,
  useCreateTaskMutation,
  useUsersQuery,
} from '../../api';
import { ErrorState, SurfaceCard, TaskForm } from '../../components';
import styles from './TaskFormPage.module.css';

export function TaskFormPage() {
  const navigate = useNavigate();
  const usersQuery = useUsersQuery();
  const createMutation = useCreateTaskMutation();

  async function handleCreate(payload: CreateTaskInput) {
    await createMutation.mutateAsync(payload);
    notifications.show({
      title: 'Task created',
      message: 'Your new task was saved to GoREST.',
      color: 'tide',
    });
    navigate('/tasks');
  }

  return (
    <div className={styles.page}>
      <div>
        <Group gap="xs" mb="xs">
          <Anchor component={Link} to="/tasks" size="sm" c="dimmed">
            <Group gap={4}>
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to Tasks</span>
            </Group>
          </Anchor>
        </Group>
        <Title order={1} size="h2">
          New task
        </Title>
        <Text size="sm" c="dimmed">
          Create a task and assign it to a team member.
        </Text>
      </div>

      <SurfaceCard>
        <Stack gap="md">
          {usersQuery.isError && (
            <ErrorState
              title="Could not load team members"
              message={
                usersQuery.error instanceof Error
                  ? usersQuery.error.message
                  : 'Assignee options could not be loaded.'
              }
              onRetry={() => void usersQuery.refetch()}
            />
          )}

          <TaskForm
            mode="create"
            users={usersQuery.data?.data ?? []}
            isUsersLoading={usersQuery.isPending}
            isSubmitting={createMutation.isPending}
            onCancel={() => navigate('/tasks')}
            onSubmit={handleCreate}
          />
        </Stack>
      </SurfaceCard>
    </div>
  );
}
