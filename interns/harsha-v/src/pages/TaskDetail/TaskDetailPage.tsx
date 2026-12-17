import { Alert, Avatar, Button, Group, Modal, Paper, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import dayjs from 'dayjs';
import { AlertCircle, ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router';
import { ApiError, useDeleteTaskMutation, useTaskQuery } from '../../api';
import { PriorityBadge, StatusBadge } from '../../components';
import { NotFoundPage } from '../NotFound';
import styles from './TaskDetailPage.module.css';

export function TaskDetailPage() {
  const { id } = useParams();
  const taskQuery = useTaskQuery(id);
  const navigate = useNavigate();
  const [deleteOpened, { open: openDelete, close: closeDelete }] = useDisclosure(false);
  const deleteMutation = useDeleteTaskMutation();

  if (!id) return <NotFoundPage />;

  if (taskQuery.isPending) {
    return <Stack className={styles.page}><Skeleton height={32} /><Skeleton height={160} /></Stack>;
  }

  if (taskQuery.error instanceof ApiError && taskQuery.error.status === 404) {
    return <NotFoundPage />;
  }

  if (taskQuery.isError) {
    return (
      <Alert color="red" variant="light" icon={<AlertCircle size={16} />} title="Could not load task">
        <Stack gap="sm" align="flex-start">
          <Text size="sm">{taskQuery.error instanceof ApiError ? taskQuery.error.message : 'Something went wrong while fetching this task.'}</Text>
          <Button size="xs" variant="default" onClick={() => taskQuery.refetch()}>Retry</Button>
        </Stack>
      </Alert>
    );
  }

  const task = taskQuery.data;
  if (!task) return <NotFoundPage />;

  return (
    <div className={styles.page}>
      <Group justify="space-between" wrap="wrap" gap="sm">
        <Stack gap={4}>
          <Text size="sm" c="dimmed">Task detail</Text>
          <Title order={1} className={styles.title}>{task.title}</Title>
        </Stack>
        <Group gap="xs">
          {!task.read_only ? (
            <>
              <Button component={Link} to={`/tasks/${task.id}/edit`} variant="default" leftSection={<Pencil size={16} />}>
                Edit task
              </Button>
              <Button color="red" variant="light" leftSection={<Trash2 size={16} />} onClick={openDelete}>
                Delete task
              </Button>
            </>
          ) : null}
          <Button component={Link} to="/tasks" variant="default" leftSection={<ArrowLeft size={16} />}>
            Back to Tasks
          </Button>
        </Group>
      </Group>
      {deleteMutation.isError ? (
        <Alert color="red" variant="light" icon={<AlertCircle size={16} />} title="Could not delete task">
          {deleteMutation.error instanceof ApiError
            ? deleteMutation.error.message
            : 'Something went wrong while deleting this task.'}
        </Alert>
      ) : null}
      <Paper withBorder radius="md" p="lg" shadow="xs">
        <Stack gap="md">
          <Group gap="sm"><StatusBadge status={task.status} /><PriorityBadge priority={task.priority} /></Group>
          <div>
            <Text size="sm" fw={600}>Description</Text>
            <Text size="sm" c={task.description ? undefined : 'dimmed'}>{task.description || 'No description provided.'}</Text>
          </div>
          <div>
            <Text size="sm" fw={600}>Due date</Text>
            <Text size="sm" c={task.due_on ? undefined : 'dimmed'}>{task.due_on ? dayjs(task.due_on).format('MMM D, YYYY') : 'No due date'}</Text>
          </div>
          <div>
            <Text size="sm" fw={600}>Assignee</Text>
            {task.user ? <Group gap="xs"><Avatar color="tide" radius="xl" size={24}>{task.user.name.slice(0, 1).toUpperCase()}</Avatar><Text size="sm">{task.user.name}</Text></Group> : <Text size="sm" c="dimmed">Unassigned</Text>}
          </div>
        </Stack>
      </Paper>
      <Modal opened={deleteOpened} onClose={closeDelete} title="Delete task?" centered>
        <Stack gap="md">
          <Text size="sm">
            Delete “{task.title}”? This action cannot be undone.
          </Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={closeDelete} disabled={deleteMutation.isPending}>
              Cancel
            </Button>
            <Button
              color="red"
              loading={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(task.id, { onSuccess: () => navigate('/tasks') })}
            >
              Delete task
            </Button>
          </Group>
        </Stack>
      </Modal>
    </div>
  );
}
