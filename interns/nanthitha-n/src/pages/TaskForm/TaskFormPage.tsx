import { Group, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { Link, useNavigate } from 'react-router';
import { type TaskInput, useCreateTaskMutation } from '../../api';
import { TaskForm } from '../../components';

export function TaskFormPage() {
  const navigate = useNavigate();
  const createMutation = useCreateTaskMutation();

  async function handleCreate(payload: TaskInput) {
    await createMutation.mutateAsync(payload);
    notifications.show({
      color: 'tide',
      title: 'Task created',
      message: 'Your new task has been saved.',
    });
    navigate('/tasks');
  }

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-start">
        <div>
          <Title order={1} size="h2">
            New task
          </Title>
          <Text size="sm" c="dimmed" mt={2}>
            Create a task in GoREST. Required fields are marked with *.
          </Text>
        </div>

        <Text component={Link} to="/tasks" size="sm" c="tide.6" fw={500}>
          Back to tasks
        </Text>
      </Group>

      <TaskForm
        submitLabel="Create task"
        isSubmitting={createMutation.isPending}
        onSubmit={handleCreate}
        onCancel={() => navigate('/tasks')}
      />
    </Stack>
  );
}
