import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import dayjs from 'dayjs';
import {
  Alert,
  Anchor,
  Avatar,
  Badge,
  Button,
  Group,
  Modal,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
  Tooltip,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { AlertCircle, ArrowLeft, Lock, Pencil, Trash2 } from 'lucide-react';
import {
  ApiError,
  type Task,
  type UpdateTaskInput,
  useDeleteTaskMutation,
  useTaskQuery,
  useUpdateTaskMutation,
  useUsersQuery,
} from '../../api';
import {
  PriorityBadge,
  StatusBadge,
  SurfaceCard,
  TaskForm,
  ErrorState,
} from '../../components';
import styles from './TaskDetailPage.module.css';

function getInitials(name: string | undefined): string {
  if (!name) return '-';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

function formatDueText(task: Task): { label: string; isOverdue: boolean } {
  if (!task.due_on) {
    return { label: 'No due date', isOverdue: false };
  }

  const parsed = dayjs(task.due_on);
  if (!parsed.isValid()) {
    return { label: task.due_on, isOverdue: false };
  }

  const formatted = parsed.format('MMM D, YYYY');
  const isOverdue =
    task.status !== 'done' && parsed.isBefore(dayjs().startOf('day'));

  return {
    label: isOverdue ? `Overdue · ${formatted}` : formatted,
    isOverdue,
  };
}

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteOpened, { open: openDeleteModal, close: closeDeleteModal }] =
    useDisclosure(false);

  const taskQuery = useTaskQuery(id);
  const usersQuery = useUsersQuery();
  const updateMutation = useUpdateTaskMutation(id ?? '');
  const deleteMutation = useDeleteTaskMutation();

  const task = taskQuery.data;

  async function handleUpdate(payload: UpdateTaskInput) {
    if (!task || task.read_only) return;

    await updateMutation.mutateAsync(payload);
    notifications.show({
      title: 'Task updated',
      message: 'Your changes were saved.',
      color: 'tide',
    });
    setIsEditing(false);
  }

  async function handleConfirmDelete() {
    if (!task || task.read_only || task.status !== 'done') return;

    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(task.id);
      closeDeleteModal();
      notifications.show({
        title: 'Task deleted',
        message: 'The task was removed.',
        color: 'tide',
      });
      navigate('/tasks', { replace: true });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Could not delete this task.';
      setDeleteError(message);
    }
  }

  if (taskQuery.isPending) {
    return (
      <div className={styles.page}>
        <Skeleton height={24} width={140} radius="sm" />
        <SurfaceCard>
          <Stack gap="md">
            <Skeleton height={32} width="65%" radius="sm" />
            <Skeleton height={20} width="35%" radius="sm" />
            <Skeleton height={80} radius="sm" />
          </Stack>
        </SurfaceCard>
      </div>
    );
  }

  if (taskQuery.isError || !task) {
    const isNotFound =
      taskQuery.error instanceof ApiError && taskQuery.error.status === 404;

    return (
      <div className={styles.page}>
        <Anchor component={Link} to="/tasks" size="sm" c="dimmed">
          <Group gap={4}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Tasks</span>
          </Group>
        </Anchor>

        <ErrorState
          title={isNotFound ? 'Task not found' : 'Could not load task'}
          message={
            taskQuery.error instanceof Error
              ? taskQuery.error.message
              : 'This task could not be loaded.'
          }
          onRetry={isNotFound ? undefined : () => void taskQuery.refetch()}
        />

        <Group>
          <Button component={Link} to="/tasks" size="xs" variant="default">
            Return to Tasks
          </Button>
        </Group>
      </div>
    );
  }

  const due = formatDueText(task);
  const canModify = !task.read_only;
  const canDelete = canModify && task.status === 'done';

  function handleOpenDeleteModal() {
    if (!canDelete) return;
    setDeleteError(null);
    openDeleteModal();
  }

  return (
    <div className={styles.page}>
      <Group gap="xs">
        <Anchor component={Link} to="/tasks" size="sm" c="dimmed">
          <Group gap={4}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Tasks</span>
          </Group>
        </Anchor>
      </Group>

      <SurfaceCard>
        {isEditing && canModify ? (
          <Stack gap="md">
            <Title order={1} size="h3">
              Edit task
            </Title>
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
              mode="edit"
              initialTask={task}
              users={usersQuery.data?.data ?? []}
              isUsersLoading={usersQuery.isPending}
              isSubmitting={updateMutation.isPending}
              onCancel={() => setIsEditing(false)}
              onSubmit={handleUpdate}
            />
          </Stack>
        ) : (
          <Stack gap="md">
            <div className={styles.header}>
              <div className={styles.titleGroup}>
                <Title order={1} size="h2">
                  {task.title}
                </Title>
                <Group gap="xs" wrap="wrap">
                  <StatusBadge status={task.status} />
                  <PriorityBadge priority={task.priority} />
                  {task.read_only && (
                    <Badge
                      variant="outline"
                      color="gray"
                      radius="sm"
                      leftSection={<Lock size={12} aria-hidden="true" />}
                    >
                      Sample · Read-only
                    </Badge>
                  )}
                </Group>
              </div>

              {canModify && (
                <Group gap="xs">
                  <Button
                    variant="default"
                    size="xs"
                    leftSection={<Pencil size={14} aria-hidden="true" />}
                    onClick={() => setIsEditing(true)}
                  >
                    Edit
                  </Button>
                  <Tooltip
                    label="Only completed tasks can be deleted."
                    disabled={canDelete}
                    events={{ hover: true, focus: true, touch: true }}
                    withArrow
                  >
                    <span>
                      <Button
                        variant="light"
                        color="red"
                        size="xs"
                        leftSection={<Trash2 size={14} aria-hidden="true" />}
                        disabled={!canDelete}
                        onClick={handleOpenDeleteModal}
                      >
                        Delete
                      </Button>
                    </span>
                  </Tooltip>
                </Group>
              )}
            </div>

            <SimpleGrid cols={{ base: 1, sm: 3 }} className={styles.metaGrid}>
              <div>
                <Text size="xs" c="dimmed" mb={4}>
                  Assignee
                </Text>
                <Group gap="xs" wrap="nowrap">
                  <Avatar size="xs" radius="xl" color="tide">
                    {getInitials(task.user?.name)}
                  </Avatar>
                  <Text size="sm" fw={500}>
                    {task.user?.name ?? 'Unassigned'}
                  </Text>
                </Group>
              </div>

              <div>
                <Text size="xs" c="dimmed" mb={4}>
                  Due date
                </Text>
                <Text
                  size="sm"
                  fw={due.isOverdue ? 600 : 500}
                  c={due.isOverdue ? 'red' : undefined}
                >
                  {due.label}
                </Text>
              </div>

              <div>
                <Text size="xs" c="dimmed" mb={4}>
                  Created
                </Text>
                <Text size="sm" c="dimmed">
                  {task.created_at
                    ? dayjs(task.created_at).format('MMM D, YYYY')
                    : '—'}
                </Text>
              </div>
            </SimpleGrid>

            <div className={styles.descriptionBox}>
              <Text size="xs" c="dimmed" mb={4}>
                Description
              </Text>
              <Text size="sm" c={task.description ? undefined : 'dimmed'}>
                {task.description || 'No description provided.'}
              </Text>
            </div>
          </Stack>
        )}
      </SurfaceCard>

      <Modal
        opened={deleteOpened}
        onClose={closeDeleteModal}
        title="Delete task"
        centered
      >
        <Stack gap="sm">
          <Text size="sm">
            Are you sure you want to delete{' '}
            <Text span fw={600}>
              {task.title}
            </Text>
            ? This action cannot be undone.
          </Text>

          {deleteError && (
            <Alert
              color="red"
              variant="light"
              icon={<AlertCircle size={16} />}
              role="alert"
            >
              {deleteError}
            </Alert>
          )}

          <div className={styles.modalActions}>
            <Button
              variant="default"
              onClick={closeDeleteModal}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              color="red"
              loading={deleteMutation.isPending}
              disabled={!canDelete}
              onClick={() => void handleConfirmDelete()}
            >
              Delete task
            </Button>
          </div>
        </Stack>
      </Modal>
    </div>
  );
}
