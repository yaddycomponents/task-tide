import {
  Avatar,
  Badge,
  Button,
  Group,
  Modal,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { IconArrowLeft, IconEdit, IconLock, IconTrash } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useNavigate, useParams } from 'react-router';
import { useActiveUsers, useDeleteTask, useTask } from '../../api/useTasks';
import { CardBox } from '../../components/CardBox';
import { PriorityBadge, StatusBadge } from '../../components/TaskBadges';
import styles from './TaskDetailPage.module.css';

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deleteOpened, { open: openDelete, close: closeDelete }] = useDisclosure(false);

  const { data: task, isLoading, isError, error, refetch } = useTask(id);
  const { data: usersPage } = useActiveUsers();
  const deleteMutation = useDeleteTask();
  const assignee =
    task?.user ??
    (task?.user_id
      ? (usersPage?.data ?? []).find((user) => user.id === task.user_id)
      : undefined);

  const handleDelete = async () => {
    if (!task) return;
    try {
      await deleteMutation.mutateAsync(task.id);
      closeDelete();
      notifications.show({
        title: 'Task deleted',
        message: `"${task.title}" was deleted.`,
        color: 'tide',
      });
      navigate('/tasks', { replace: true });
    } catch (err) {
      notifications.show({
        title: 'Could not delete task',
        message: err instanceof Error ? err.message : 'Something went wrong.',
        color: 'red',
      });
    }
  };

  if (isLoading) {
    return (
      <div className={styles.container}>
        <Stack gap="sm">
          <Skeleton height={36} width={160} />
          <Skeleton height={240} />
        </Stack>
      </div>
    );
  }

  if (isError || !task) {
    return (
      <div className={styles.container}>
        <Stack align="flex-start" gap="xs">
          <Text c="red" size="sm">
            {error instanceof Error ? error.message : 'Task not found.'}
          </Text>
          <Group gap="xs">
            <Button variant="light" size="xs" onClick={() => refetch()}>
              Retry
            </Button>
            <Button
              variant="subtle"
              color="gray"
              size="xs"
              leftSection={<IconArrowLeft size={16} />}
              onClick={() => navigate('/tasks')}
            >
              Back to tasks
            </Button>
          </Group>
        </Stack>
      </div>
    );
  }

  const dueDate = task.due_on ? dayjs(task.due_on) : null;
  const isOverdue =
    dueDate !== null &&
    dueDate.isBefore(dayjs().startOf('day')) &&
    task.status !== 'done';

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <Button
          variant="subtle"
          color="gray"
          size="xs"
          leftSection={<IconArrowLeft size={16} />}
          onClick={() => navigate('/tasks')}
        >
          Back to tasks
        </Button>

        {task.read_only ? (
          <Badge variant="light" color="gray" leftSection={<IconLock size={12} />}>
            Read-only sample task
          </Badge>
        ) : (
          <Group gap="xs">
            <Button
              variant="default"
              size="xs"
              leftSection={<IconEdit size={16} />}
              onClick={() => navigate(`/tasks/${task.id}/edit`)}
            >
              Edit
            </Button>
            <Button
              variant="light"
              color="red"
              size="xs"
              leftSection={<IconTrash size={16} />}
              onClick={openDelete}
            >
              Delete
            </Button>
          </Group>
        )}
      </div>

      <CardBox>
        <Stack gap="md">
          <div>
            <Group gap="xs" mb="xs">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </Group>
            <Title order={2}>{task.title}</Title>
          </div>

          <Text size="sm" c={task.description ? undefined : 'dimmed'}>
            {task.description || 'No description provided.'}
          </Text>

          <div className={styles.metaGrid}>
            <div>
              <Text size="xs" c="dimmed" fw={500} mb={4}>
                Due date
              </Text>
              {dueDate ? (
                <Text size="sm" c={isOverdue ? 'red' : undefined} fw={isOverdue ? 500 : 400}>
                  {dueDate.format('MMM D, YYYY')}
                  {isOverdue ? ' (Overdue)' : ''}
                </Text>
              ) : (
                <Text size="sm" c="dimmed">
                  No due date
                </Text>
              )}
            </div>

            <div>
              <Text size="xs" c="dimmed" fw={500} mb={4}>
                Assignee
              </Text>
              {assignee ? (
                <Group gap="xs">
                  <Avatar size="xs" radius="xl" color="tide">
                    {assignee.name.slice(0, 2).toUpperCase()}
                  </Avatar>
                  <Text size="sm">{assignee.name}</Text>
                </Group>
              ) : task.user_id ? (
                <Text size="sm">User #{task.user_id}</Text>
              ) : (
                <Text size="sm" c="dimmed">
                  Unassigned
                </Text>
              )}
            </div>
          </div>
        </Stack>
      </CardBox>

      <Modal
        opened={deleteOpened}
        onClose={closeDelete}
        title="Delete task"
        centered
      >
        <Stack gap="md">
          <Text size="sm">
            Are you sure you want to delete <strong>{task.title}</strong>? This action cannot be
            undone.
          </Text>
          <Group justify="flex-end" gap="xs">
            <Button variant="default" onClick={closeDelete} disabled={deleteMutation.isPending}>
              Cancel
            </Button>
            <Button color="red" loading={deleteMutation.isPending} onClick={handleDelete}>
              Delete
            </Button>
          </Group>
        </Stack>
      </Modal>
    </div>
  );
}
