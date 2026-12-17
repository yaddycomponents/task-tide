import { useMemo, useState, type FormEvent } from 'react';
import {
  Alert,
  Badge,
  Button,
  Group,
  Modal,
  Select,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { IconAlertCircle, IconArrowLeft, IconLock, IconTrash } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ApiError,
  useDeleteTask,
  useTask,
  useUpdateTask,
  useUsers,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type UpdateTaskInput,
} from '../../api';
import { AppCard, PriorityBadge, StatusBadge } from '../../components';
import styles from './TaskFormPage.module.css';

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

interface FieldErrors {
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  user_id?: string;
  due_on?: string;
}

interface TaskEditFormProps {
  task: Task;
}

function TaskEditForm({ task }: TaskEditFormProps) {
  const navigate = useNavigate();
  const usersQuery = useUsers();
  const updateMutation = useUpdateTask(task.id);
  const deleteMutation = useDeleteTask();
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] =
    useDisclosure(false);

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [userId, setUserId] = useState<string | null>(task.user_id);
  const [dueOn, setDueOn] = useState<string | null>(task.due_on);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const isReadOnly = task.read_only;
  const isBusy = updateMutation.isPending || deleteMutation.isPending;

  const userOptions = useMemo(
    () =>
      (usersQuery.data?.data ?? []).map((user) => ({
        value: user.id,
        label: user.name,
      })),
    [usersQuery.data]
  );

  const changedFields = useMemo<UpdateTaskInput>(() => {
    const patch: UpdateTaskInput = {};
    const trimmedTitle = title.trim();
    const normalizedDesc = description.trim() ? description.trim() : null;
    const originalDesc = task.description?.trim() ? task.description.trim() : null;

    if (trimmedTitle !== task.title) patch.title = trimmedTitle;
    if (normalizedDesc !== originalDesc) patch.description = normalizedDesc;
    if (status !== task.status) patch.status = status;
    if (priority !== task.priority) patch.priority = priority;
    if (userId !== task.user_id) patch.user_id = userId;
    if (dueOn !== task.due_on) patch.due_on = dueOn;

    return patch;
  }, [title, description, status, priority, userId, dueOn, task]);

  const hasChanges = Object.keys(changedFields).length > 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isReadOnly) return;
    setFormError(null);

    if (!title.trim()) {
      setFieldErrors({ title: 'Title is required.' });
      return;
    }

    if (!hasChanges) {
      notifications.show({
        color: 'gray',
        title: 'No changes',
        message: 'Update a field before saving.',
      });
      return;
    }

    try {
      await updateMutation.mutateAsync(changedFields);
      notifications.show({
        color: 'tide',
        title: 'Task updated',
        message: 'Your changes have been saved.',
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        const nextFieldErrors: FieldErrors = {};
        const extraMessages: string[] = [];

        for (const item of err.fieldErrors) {
          const key = item.pointer.replace(/^\//, '');
          if (
            key === 'title' ||
            key === 'description' ||
            key === 'status' ||
            key === 'priority' ||
            key === 'user_id' ||
            key === 'due_on'
          ) {
            nextFieldErrors[key] = item.detail;
          } else {
            extraMessages.push(item.detail);
          }
        }

        setFieldErrors(nextFieldErrors);
        if (extraMessages.length > 0 || Object.keys(nextFieldErrors).length === 0) {
          setFormError(extraMessages.join(', ') || err.message);
        }
        return;
      }

      setFormError(err instanceof Error ? err.message : 'Could not update task.');
    }
  }

  async function handleConfirmDelete() {
    if (isReadOnly) return;
    setFormError(null);

    try {
      await deleteMutation.mutateAsync(task.id);
      closeDeleteModal();
      notifications.show({
        color: 'tide',
        title: 'Task deleted',
        message: 'The task has been removed.',
      });
      navigate('/tasks', { replace: true });
    } catch (err) {
      closeDeleteModal();
      setFormError(err instanceof Error ? err.message : 'Could not delete task.');
    }
  }

  return (
    <Stack gap="md">
      <Group justify="space-between" align="center" wrap="wrap">
        <Group gap="sm" align="center" wrap="wrap">
          <Title order={2} className={styles.taskTitle}>
            {task.title}
          </Title>
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          {isReadOnly && (
            <Badge color="gray" variant="light" leftSection={<IconLock size={12} />}>
              Read-only sample
            </Badge>
          )}
        </Group>

        <Button
          component={Link}
          to="/tasks"
          variant="default"
          size="sm"
          leftSection={<IconArrowLeft size={16} />}
        >
          Back to tasks
        </Button>
      </Group>

      {isReadOnly && (
        <Alert color="gray" variant="light" icon={<IconLock size={16} />}>
          This is a read-only GoREST sample task, so editing and deleting are disabled.
        </Alert>
      )}

      <AppCard>
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="md">
            {formError && (
              <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />}>
                {formError}
              </Alert>
            )}

            <TextInput
              label="Title"
              withAsterisk
              value={title}
              onChange={(event) => {
                setTitle(event.currentTarget.value);
                if (fieldErrors.title) {
                  setFieldErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              onBlur={() => {
                if (!title.trim()) {
                  setFieldErrors((prev) => ({ ...prev, title: 'Title is required.' }));
                }
              }}
              error={fieldErrors.title}
              disabled={isReadOnly || isBusy}
            />

            <Textarea
              label="Description"
              placeholder="No description"
              autosize
              minRows={3}
              value={description}
              onChange={(event) => {
                setDescription(event.currentTarget.value);
                if (fieldErrors.description) {
                  setFieldErrors((prev) => ({ ...prev, description: undefined }));
                }
              }}
              error={fieldErrors.description}
              disabled={isReadOnly || isBusy}
            />

            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
              <Select
                label="Status"
                data={STATUS_OPTIONS}
                value={status}
                onChange={(value) => {
                  if (value) setStatus(value as TaskStatus);
                }}
                error={fieldErrors.status}
                allowDeselect={false}
                disabled={isReadOnly || isBusy}
              />

              <Select
                label="Priority"
                data={PRIORITY_OPTIONS}
                value={priority}
                onChange={(value) => {
                  if (value) setPriority(value as TaskPriority);
                }}
                error={fieldErrors.priority}
                allowDeselect={false}
                disabled={isReadOnly || isBusy}
              />
            </SimpleGrid>

            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
              <Select
                label="Assignee"
                placeholder={usersQuery.isPending ? 'Loading members...' : 'Unassigned'}
                data={userOptions}
                value={userId}
                onChange={(value) => setUserId(value)}
                error={
                  fieldErrors.user_id ??
                  (usersQuery.isError ? 'Could not load members' : undefined)
                }
                clearable
                searchable
                disabled={isReadOnly || isBusy}
              />

              <DateInput
                label="Due date"
                placeholder="No due date"
                valueFormat="MMM D, YYYY"
                value={dueOn}
                onChange={(value) => setDueOn(value)}
                error={fieldErrors.due_on}
                clearable
                disabled={isReadOnly || isBusy}
              />
            </SimpleGrid>

            <Text size="xs" c="dimmed">
              Created {dayjs(task.created_at).format('MMM D, YYYY')} · Updated{' '}
              {dayjs(task.updated_at).format('MMM D, YYYY')}
            </Text>

            {!isReadOnly && (
              <Group justify="space-between" align="center" wrap="wrap" pt="xs">
                <Button
                  type="button"
                  color="red"
                  variant="light"
                  leftSection={<IconTrash size={16} />}
                  onClick={openDeleteModal}
                  disabled={isBusy}
                >
                  Delete
                </Button>

                <Group gap="sm">
                  <Button component={Link} to="/tasks" variant="default" disabled={isBusy}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    loading={updateMutation.isPending}
                    disabled={!hasChanges || deleteMutation.isPending}
                  >
                    Save changes
                  </Button>
                </Group>
              </Group>
            )}
          </Stack>
        </form>
      </AppCard>

      <Modal
        opened={deleteModalOpened}
        onClose={closeDeleteModal}
        title="Delete task?"
        centered
        size="sm"
        closeOnClickOutside={!deleteMutation.isPending}
      >
        <Stack gap="md">
          <Text size="sm">
            Are you sure you want to delete <strong>{task.title}</strong>? This action cannot be
            undone.
          </Text>
          <Group justify="flex-end" gap="sm">
            <Button
              type="button"
              variant="default"
              onClick={closeDeleteModal}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              color="red"
              loading={deleteMutation.isPending}
              onClick={handleConfirmDelete}
            >
              Delete task
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}

export function TaskFormPage() {
  const { id } = useParams();
  const taskQuery = useTask(id);

  if (taskQuery.isPending) {
    return (
      <Stack gap="md">
        <Group justify="space-between">
          <Skeleton height={32} width={240} radius="sm" />
          <Skeleton height={36} width={130} radius="sm" />
        </Group>
        <AppCard>
          <Stack gap="sm">
            <Skeleton height={44} radius="sm" />
            <Skeleton height={88} radius="sm" />
            <Skeleton height={44} radius="sm" />
            <Skeleton height={44} radius="sm" />
          </Stack>
        </AppCard>
      </Stack>
    );
  }

  if (taskQuery.isError || !taskQuery.data) {
    return (
      <Stack gap="md">
        <Group justify="space-between" align="center">
          <Title order={2}>Task details</Title>
          <Button
            component={Link}
            to="/tasks"
            variant="default"
            size="sm"
            leftSection={<IconArrowLeft size={16} />}
          >
            Back to tasks
          </Button>
        </Group>
        <AppCard>
          <Alert
            color="red"
            variant="light"
            icon={<IconAlertCircle size={18} />}
            title="Could not load task"
          >
            <Stack gap="sm" align="flex-start">
              <Text size="sm">
                {taskQuery.error instanceof Error
                  ? taskQuery.error.message
                  : 'Task not found.'}
              </Text>
              <Button type="button" size="xs" variant="default" onClick={() => taskQuery.refetch()}>
                Retry
              </Button>
            </Stack>
          </Alert>
        </AppCard>
      </Stack>
    );
  }

  return <TaskEditForm key={`${taskQuery.data.id}-${taskQuery.data.updated_at}`} task={taskQuery.data} />;
}
