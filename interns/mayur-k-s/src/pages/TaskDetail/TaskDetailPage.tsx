import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Badge, Button, Group, Modal, Paper, SimpleGrid, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useState } from 'react';
import dayjs from 'dayjs';
import { Link, useNavigate, useParams } from 'react-router';
import { ApiError, deleteTask, getTask, isReadOnlyApiError, TASK_STATUS_LABELS, useUsersById, type TaskPriority } from '../../api';
import classes from './TaskDetailPage.module.css';

const priorityColors: Record<TaskPriority, string> = {
  low: 'gray',
  medium: 'yellow',
  high: 'orange',
  urgent: 'red',
};

function taskErrorMessage(error: unknown): string {
  if (isReadOnlyApiError(error)) return "This task is read-only and can't be changed.";
  if (error instanceof ApiError) return error.problem?.detail ?? error.message;
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteOpened, setDeleteOpened] = useState(false);
  const { usersById } = useUsersById();
  const taskQuery = useQuery({
    queryKey: ['task', id],
    queryFn: () => getTask(id!),
    enabled: Boolean(id),
    staleTime: 30_000,
  });
  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: async () => {
      setDeleteOpened(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.removeQueries({ queryKey: ['task', id] }),
      ]);
      navigate('/tasks');
    },
  });

  if (taskQuery.isPending) {
    return (
      <Stack gap="md" className={classes.page}>
        <Skeleton height={32} width="40%" />
        <Skeleton height={220} />
      </Stack>
    );
  }

  if (taskQuery.isError || !taskQuery.data) {
    return (
      <Alert color="red" title="Could not load task" className={classes.page}>
        <Stack gap="sm" align="flex-start">
          <Text size="sm">{taskErrorMessage(taskQuery.error)}</Text>
          <Group>
            <Button variant="default" component={Link} to="/tasks">Back to tasks</Button>
            <Button variant="light" onClick={() => void taskQuery.refetch()}>Retry</Button>
          </Group>
        </Stack>
      </Alert>
    );
  }

  const task = taskQuery.data;
  const assignee = task.user_id ? usersById.get(task.user_id)?.name ?? `Member #${task.user_id}` : 'Unassigned';
  const readOnly = task.read_only;

  return (
    <Stack gap="lg" className={classes.page}>
      <Group justify="space-between" align="flex-start" className={classes.header}>
        <Stack gap={4}>
          <Title order={1} size="h2">{task.title}</Title>
          <Text c="dimmed" size="sm">Task details</Text>
        </Stack>
        <Group>
          {!readOnly && (
            <>
              <Button component={Link} to={`/tasks/${task.id}/edit`} variant="default">Edit task</Button>
              <Button color="red" variant="light" onClick={() => {
                deleteMutation.reset();
                setDeleteOpened(true);
              }}>Delete task</Button>
            </>
          )}
          <Button component={Link} to="/tasks" variant="subtle">Back to tasks</Button>
        </Group>
      </Group>

      {readOnly && (
        <Alert color="gray" title="This task is read-only and can't be changed">
          This GoREST sample task can be viewed, but it can't be edited or deleted.
        </Alert>
      )}

      <Paper withBorder radius="md" p="lg" className={classes.detailsCard}>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
          <Stack gap={4}>
            <Text size="xs" c="dimmed" fw={600}>STATUS</Text>
            <Badge variant="light" color="gray" w="fit-content">{TASK_STATUS_LABELS[task.status]}</Badge>
          </Stack>
          <Stack gap={4}>
            <Text size="xs" c="dimmed" fw={600}>PRIORITY</Text>
            <Badge variant="light" color={priorityColors[task.priority]} w="fit-content">
              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
            </Badge>
          </Stack>
          <Stack gap={4}>
            <Text size="xs" c="dimmed" fw={600}>ASSIGNEE</Text>
            <Text>{assignee}</Text>
          </Stack>
          <Stack gap={4}>
            <Text size="xs" c="dimmed" fw={600}>DUE DATE</Text>
            <Text>{task.due_on ? dayjs(task.due_on).format('MMM D, YYYY') : 'No due date'}</Text>
          </Stack>
          <Stack gap={4} className={classes.description}>
            <Text size="xs" c="dimmed" fw={600}>DESCRIPTION</Text>
            <Text>{task.description?.trim() || 'No description'}</Text>
          </Stack>
        </SimpleGrid>
      </Paper>

      <Modal opened={deleteOpened} onClose={() => setDeleteOpened(false)} title="Delete task?" centered>
        <Stack gap="md">
          <Text size="sm">This will permanently delete “{task.title}”.</Text>
          {deleteMutation.error && (
            <Alert color="red" title="Could not delete task">
              {taskErrorMessage(deleteMutation.error)}
            </Alert>
          )}
          <Group justify="flex-end">
            <Button variant="default" disabled={deleteMutation.isPending} onClick={() => setDeleteOpened(false)}>
              Cancel
            </Button>
            <Button color="red" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(task.id)}>
              Delete task
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
