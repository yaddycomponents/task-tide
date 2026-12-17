import { Link, useNavigate } from 'react-router';
import { Anchor, Group, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconArrowLeft } from '@tabler/icons-react';
import { parseValidationErrors, useCreateTaskMutation } from '../../api';
import { SurfaceCard, TaskForm, type TaskFormValues } from '../../components';

export function TaskFormPage() {
  const navigate = useNavigate();
  const createMutation = useCreateTaskMutation();

  const parsedError = createMutation.isError
    ? parseValidationErrors(createMutation.error)
    : { fieldErrors: {}, formError: null };

  function handleCreate(values: TaskFormValues) {
    createMutation.mutate(
      {
        title: values.title,
        status: values.status,
        priority: values.priority,
        ...(values.description ? { description: values.description } : {}),
        ...(values.due_on ? { due_on: values.due_on } : {}),
        ...(values.user_id ? { user_id: values.user_id } : {}),
      },
      {
        onSuccess: (createdTask) => {
          notifications.show({
            title: 'Task created',
            message: `"${createdTask.title}" has been added.`,
            color: 'teal',
          });
          navigate(`/tasks/${createdTask.id}`, { replace: true });
        },
      },
    );
  }

  return (
    <Stack gap="lg" maw={640}>
      <Stack gap={4}>
        <Anchor component={Link} to="/tasks" size="sm" c="dimmed">
          <Group gap={4} wrap="nowrap">
            <IconArrowLeft size={14} />
            <span>Back to tasks</span>
          </Group>
        </Anchor>
        <Title order={1} size="h2">
          New task
        </Title>
        <Text size="sm" c="dimmed">
          Create a task in your GoREST workspace.
        </Text>
      </Stack>

      <SurfaceCard>
        <TaskForm
          mode="create"
          isSubmitting={createMutation.isPending}
          serverFieldErrors={parsedError.fieldErrors}
          serverFormError={parsedError.formError}
          onCancel={() => navigate('/tasks')}
          onSubmit={handleCreate}
        />
      </SurfaceCard>
    </Stack>
  );
}
