import { Link, useNavigate, useParams } from 'react-router';
import {
  Alert,
  Anchor,
  Avatar,
  Badge,
  Button,
  Divider,
  Group,
  Modal,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { IconAlertCircle, IconArrowLeft, IconLock, IconTrash } from '@tabler/icons-react';
import {
  ApiError,
  parseValidationErrors,
  useDeleteTaskMutation,
  useTaskQuery,
  useUpdateTaskMutation,
  type UpdateTaskInput,
} from '../../api';
import {
  PriorityBadge,
  StatusBadge,
  SurfaceCard,
  TaskForm,
  type TaskFormValues,
} from '../../components';
import { formatDueDate, getInitials, isOverdue } from '../../utils';

export function TaskDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] =
    useDisclosure(false);

  const taskQuery = useTaskQuery(id);
  const updateMutation = useUpdateTaskMutation(id);
  const deleteMutation = useDeleteTaskMutation(id);

  if (taskQuery.isPending) {
    return (
      <Stack gap="lg" maw={720}>
        <Skeleton height={24} width={140} />
        <SurfaceCard>
          <Stack gap="md">
            <Skeleton height={28} width="65%" />
            <Skeleton height={20} width="40%" />
            <Skeleton height={120} />
          </Stack>
        </SurfaceCard>
      </Stack>
    );
  }

  if (taskQuery.isError) {
    const isNotFound =
      taskQuery.error instanceof ApiError && taskQuery.error.status === 404;

    return (
      <Stack gap="md" maw={640} align="flex-start">
        <Anchor component={Link} to="/tasks" size="sm" c="dimmed">
          <Group gap={4} wrap="nowrap">
            <IconArrowLeft size={14} />
            <span>Back to tasks</span>
          </Group>
        </Anchor>

        <Alert
          color={isNotFound ? 'gray' : 'red'}
          variant="light"
          icon={<IconAlertCircle size={16} />}
          title={isNotFound ? 'Task not found' : 'Could not load task'}
          w="100%"
        >
          {isNotFound
            ? 'This task may have been deleted or the link is invalid.'
            : taskQuery.error.message}
        </Alert>

        {!isNotFound && (
          <Button variant="default" onClick={() => taskQuery.refetch()}>
            Retry
          </Button>
        )}
      </Stack>
    );
  }

  const task = taskQuery.data;
  const overdue = isOverdue(task);
  const assigneeName = task.user?.name ?? null;
  const parsedUpdateError = updateMutation.isError
    ? parseValidationErrors(updateMutation.error)
    : { fieldErrors: {}, formError: null };

  function handleUpdate(values: TaskFormValues) {
    const patch: UpdateTaskInput = {};
    if (values.title !== task.title) patch.title = values.title;
    if (values.description !== (task.description ?? '')) patch.description = values.description;
    if (values.status !== task.status) patch.status = values.status;
    if (values.priority !== task.priority) patch.priority = values.priority;
    if (values.due_on !== (task.due_on ?? null)) patch.due_on = values.due_on;
    if (values.user_id !== (task.user_id ?? null)) patch.user_id = values.user_id;

    if (Object.keys(patch).length === 0) return;

    updateMutation.mutate(patch, {
      onSuccess: () => {
        notifications.show({
          title: 'Task updated',
          message: 'Your changes have been saved.',
          color: 'teal',
        });
      },
    });
  }

  function handleDelete() {
    deleteMutation.mutate(undefined, {
      onSuccess: () => {
        notifications.show({
          title: 'Task deleted',
          message: `"${task.title}" was deleted.`,
          color: 'teal',
        });
        closeDeleteModal();
        navigate('/tasks', { replace: true });
      },
    });
  }

  return (
    <Stack gap="lg" maw={720}>
      <Group justify="space-between" align="flex-start" wrap="wrap" gap="sm">
        <Stack gap={4}>
          <Anchor component={Link} to="/tasks" size="sm" c="dimmed">
            <Group gap={4} wrap="nowrap">
              <IconArrowLeft size={14} />
              <span>Back to tasks</span>
            </Group>
          </Anchor>
          <Group gap="xs" align="center" wrap="wrap">
            <Title order={1} size="h2">
              {task.title}
            </Title>
            {task.read_only && (
              <Badge
                variant="light"
                color="gray"
                radius="xl"
                leftSection={<IconLock size={11} aria-hidden="true" />}
              >
                Sample
              </Badge>
            )}
          </Group>
        </Stack>

        {!task.read_only && (
          <Button
            color="red"
            variant="light"
            leftSection={<IconTrash size={15} />}
            onClick={openDeleteModal}
          >
            Delete
          </Button>
        )}
      </Group>

      <SurfaceCard>
        <Stack gap="md">
          <Group gap="sm" wrap="wrap">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            <Text size="sm" c={overdue ? 'red' : task.due_on ? undefined : 'dimmed'} fw={overdue ? 600 : 400}>
              {overdue ? `Overdue · ${formatDueDate(task.due_on)}` : formatDueDate(task.due_on)}
            </Text>
          </Group>

          <Group gap="xs">
            <Avatar size="sm" radius="xl" color={assigneeName ? 'tide' : 'gray'}>
              {getInitials(assigneeName)}
            </Avatar>
            <Text size="sm" c={assigneeName ? undefined : 'dimmed'}>
              {assigneeName ?? 'Unassigned'}
            </Text>
          </Group>

          {task.description && (
            <Text size="sm" c="dimmed">
              {task.description}
            </Text>
          )}

          {!task.read_only && (
            <>
              <Divider my="xs" />
              <Title order={2} size="h4">
                Edit task
              </Title>
              <TaskForm
                key={task.updated_at}
                mode="edit"
                initialTask={task}
                isSubmitting={updateMutation.isPending}
                serverFieldErrors={parsedUpdateError.fieldErrors}
                serverFormError={parsedUpdateError.formError}
                onSubmit={handleUpdate}
              />
            </>
          )}
        </Stack>
      </SurfaceCard>

      <Modal
        opened={deleteModalOpened}
        onClose={closeDeleteModal}
        title="Delete task"
        centered
      >
        <Stack gap="md">
          <Text size="sm">
            Delete <strong>{task.title}</strong>? This action cannot be undone.
          </Text>

          {deleteMutation.isError && (
            <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />} role="alert">
              {deleteMutation.error.message}
            </Alert>
          )}

          <Group justify="flex-end" gap="sm">
            <Button
              variant="default"
              onClick={closeDeleteModal}
              disabled={deleteMutation.isPending}
              data-autofocus
            >
              Cancel
            </Button>
            <Button color="red" loading={deleteMutation.isPending} onClick={handleDelete}>
              Delete
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
