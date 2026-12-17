import { useState } from 'react';
import {
  Alert,
  Button,
  Group,
  Paper,
  Skeleton,
  Stack,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { Link, useNavigate, useParams } from 'react-router';
import {
  type TaskInput,
  useTaskQuery,
  useUpdateTaskMutation,
} from '../../api';
import {
  DeleteTaskModal,
  PriorityBadge,
  QueryErrorAlert,
  SampleBadge,
  StatusBadge,
  TaskForm,
} from '../../components';

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const taskQuery = useTaskQuery(id);
  const updateMutation = useUpdateTaskMutation(id ?? '');

  if (taskQuery.isLoading) {
    return (
      <Stack gap="md">
        <Skeleton height={36} width={280} />
        <Paper withBorder radius="md" p="xl">
          <Stack gap="md">
            <Skeleton height={40} />
            <Skeleton height={90} />
            <Skeleton height={40} />
          </Stack>
        </Paper>
      </Stack>
    );
  }

  if (taskQuery.isError) {
    return (
      <QueryErrorAlert
        title="Could not load task"
        error={taskQuery.error}
        onRetry={() => taskQuery.refetch()}
        backToTasks
      />
    );
  }

  const task = taskQuery.data;
  if (!task) return null;

  async function handleUpdate(payload: TaskInput) {
    await updateMutation.mutateAsync(payload);
    notifications.show({
      color: 'tide',
      title: 'Task updated',
      message: 'Your changes have been saved.',
    });
    navigate('/tasks');
  }

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-start" wrap="wrap">
        <div>
          <Group gap="xs" mb={4}>
            <Title order={1} size="h2">
              {task.title}
            </Title>
            {task.read_only && <SampleBadge />}
          </Group>
          <Group gap="xs">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </Group>
        </div>

        <Group gap="sm">
          <Button component={Link} to="/tasks" variant="default" size="xs">
            Back to tasks
          </Button>
          {!task.read_only && (
            <Button
              color="red"
              variant="light"
              size="xs"
              onClick={() => setDeleteModalOpen(true)}
            >
              Delete
            </Button>
          )}
        </Group>
      </Group>

      {task.read_only && (
        <Alert color="gray" title="Read-only sample task">
          GoREST marks built-in sample records as read-only, so they cannot be edited or deleted.
        </Alert>
      )}

      <TaskForm
        key={task.id}
        initialValues={{
          title: task.title,
          description: task.description ?? '',
          status: task.status,
          priority: task.priority,
          due_on: task.due_on,
          user_id: task.user_id,
        }}
        submitLabel="Save changes"
        isSubmitting={updateMutation.isPending}
        readOnly={task.read_only}
        onSubmit={handleUpdate}
        onCancel={() => navigate('/tasks')}
      />

      <DeleteTaskModal
        task={deleteModalOpen ? task : null}
        onClose={() => setDeleteModalOpen(false)}
        onDeleted={() => navigate('/tasks', { replace: true })}
      />
    </Stack>
  );
}
