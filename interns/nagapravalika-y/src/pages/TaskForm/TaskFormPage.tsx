import {
  Alert,
  Anchor,
  Avatar,
  Badge,
  Button,
  Divider,
  Group,
  Select,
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
import dayjs from 'dayjs';
import { type FormEvent, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ApiError,
  type CreateTaskInput,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type UpdateTaskInput,
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useTaskQuery,
  useUsersQuery,
  useUpdateTaskMutation,
} from '../../api';
import {
  DeleteTaskModal,
  PriorityBadge,
  StatusBadge,
  SurfaceCard,
} from '../../components';
import { formatDueDate, getInitials, isTaskOverdue } from '../../utils/taskUtils';
import styles from './TaskFormPage.module.css';

interface TaskFormValues {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_on: string | null;
  user_id: string | null;
}

type TaskFormErrors = Partial<Record<keyof TaskFormValues, string>>;

const FORM_FIELDS = new Set<keyof TaskFormValues>([
  'title',
  'description',
  'status',
  'priority',
  'due_on',
  'user_id',
]);

const STATUS_SELECT_DATA = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

const PRIORITY_SELECT_DATA = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const EMPTY_VALUES: TaskFormValues = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  due_on: null,
  user_id: null,
};

function toFormValues(task: Task): TaskFormValues {
  return {
    title: task.title,
    description: task.description ?? '',
    status: task.status,
    priority: task.priority,
    due_on: task.due_on,
    user_id: task.user_id,
  };
}

function validateTaskForm(
  values: TaskFormValues,
  isNew: boolean,
): TaskFormErrors {
  const errors: TaskFormErrors = {};

  if (!values.title.trim()) {
    errors.title = 'Title is required.';
  }

  if (isNew && values.due_on && dayjs(values.due_on).isBefore(dayjs(), 'day')) {
    errors.due_on = 'Due date cannot be in the past for new tasks.';
  }

  return errors;
}

function buildUpdatePayload(
  current: TaskFormValues,
  original: Task,
): UpdateTaskInput {
  const payload: UpdateTaskInput = {};
  const trimmedTitle = current.title.trim();
  const normalizedDescription = current.description.trim();

  if (trimmedTitle !== original.title) {
    payload.title = trimmedTitle;
  }
  if (normalizedDescription !== (original.description ?? '')) {
    payload.description = normalizedDescription || null;
  }
  if (current.status !== original.status) {
    payload.status = current.status;
  }
  if (current.priority !== original.priority) {
    payload.priority = current.priority;
  }
  if (current.due_on !== original.due_on) {
    payload.due_on = current.due_on;
  }
  if (current.user_id !== original.user_id) {
    payload.user_id = current.user_id;
  }

  return payload;
}

export function TaskFormPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id;
  const navigate = useNavigate();

  const taskQuery = useTaskQuery(id);
  const usersQuery = useUsersQuery();
  const createMutation = useCreateTaskMutation();
  const updateMutation = useUpdateTaskMutation();
  const deleteMutation = useDeleteTaskMutation();

  const [deleteOpened, { open: openDeleteModal, close: closeDeleteModal }] =
    useDisclosure(false);

  const [values, setValues] = useState<TaskFormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [hydratedKey, setHydratedKey] = useState<string>('new');

  const task = taskQuery.data;
  const targetKey = isNew ? 'new' : task ? `${task.id}:${task.updated_at}` : '';

  if (targetKey && targetKey !== hydratedKey) {
    setHydratedKey(targetKey);
    setValues(isNew || !task ? EMPTY_VALUES : toFormValues(task));
    setErrors({});
    setFormError(null);
  }

  const userOptions = useMemo(
    () =>
      (usersQuery.data?.data ?? []).map((user) => ({
        value: user.id,
        label: user.name,
      })),
    [usersQuery.data],
  );

  const isSaving = createMutation.isPending || updateMutation.isPending;

  function updateField<K extends keyof TaskFormValues>(
    field: K,
    value: TaskFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) {
      setFormError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validateTaskForm(values, isNew);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setFormError(null);

    try {
      if (isNew) {
        const payload: CreateTaskInput = {
          title: values.title.trim(),
          description: values.description.trim() || null,
          status: values.status,
          priority: values.priority,
          due_on: values.due_on,
          user_id: values.user_id,
        };
        await createMutation.mutateAsync(payload);
        notifications.show({
          title: 'Task created',
          message: `"${payload.title}" has been added.`,
          color: 'tide',
        });
        navigate('/tasks');
      } else if (task) {
        const patch = buildUpdatePayload(values, task);
        if (Object.keys(patch).length === 0) {
          navigate('/tasks');
          return;
        }
        await updateMutation.mutateAsync({ id: task.id, input: patch });
        notifications.show({
          title: 'Task updated',
          message: 'Your changes have been saved.',
          color: 'tide',
        });
        navigate('/tasks');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        const nextFieldErrors: TaskFormErrors = {};
        for (const [key, detail] of Object.entries(err.fieldErrors)) {
          if (FORM_FIELDS.has(key as keyof TaskFormValues)) {
            nextFieldErrors[key as keyof TaskFormValues] = detail;
          }
        }

        if (Object.keys(nextFieldErrors).length > 0) {
          setErrors(nextFieldErrors);
        }

        const unmappedDetails = err.errors
          .filter((item) => {
            const rawKey = item.pointer ?? item.field ?? '';
            const fieldName = rawKey.replace(/^\//, '').split('/').pop();
            return (
              !fieldName || !FORM_FIELDS.has(fieldName as keyof TaskFormValues)
            );
          })
          .map((item) => item.detail);

        if (unmappedDetails.length > 0) {
          setFormError(unmappedDetails.join(' '));
        } else if (Object.keys(nextFieldErrors).length === 0) {
          setFormError(err.message);
        }
      } else {
        setFormError('Something went wrong while saving this task.');
      }
    }
  }

  async function handleConfirmDelete() {
    if (!task) return;
    try {
      await deleteMutation.mutateAsync(task.id);
      closeDeleteModal();
      notifications.show({
        title: 'Task deleted',
        message: `"${task.title}" was deleted.`,
        color: 'tide',
      });
      navigate('/tasks', { replace: true });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not delete this task. Please try again.';
      notifications.show({
        title: 'Delete failed',
        message,
        color: 'red',
      });
    }
  }

  if (!isNew && taskQuery.isLoading) {
    return (
      <Stack gap="md" className={styles.container}>
        <Anchor component={Link} to="/tasks" size="sm" c="tide.6">
          ← Back to tasks
        </Anchor>
        <SurfaceCard>
          <Stack gap="md">
            <Skeleton height={28} width="50%" />
            <Skeleton height={36} />
            <Skeleton height={80} />
            <Skeleton height={36} />
          </Stack>
        </SurfaceCard>
      </Stack>
    );
  }

  if (!isNew && (taskQuery.isError || !task)) {
    return (
      <Stack gap="md" className={styles.container}>
        <Anchor component={Link} to="/tasks" size="sm" c="tide.6">
          ← Back to tasks
        </Anchor>
        <SurfaceCard>
          <Stack gap="sm" align="flex-start">
            <Title order={1} size="h3">
              Could not load task
            </Title>
            <Text size="sm" c="dimmed">
              {taskQuery.error?.message ?? 'This task could not be found.'}
            </Text>
            <Group gap="sm">
              <Button
                variant="default"
                size="xs"
                onClick={() => void taskQuery.refetch()}
              >
                Retry
              </Button>
              <Button component={Link} to="/tasks" color="tide" size="xs">
                Back to tasks
              </Button>
            </Group>
          </Stack>
        </SurfaceCard>
      </Stack>
    );
  }

  if (!isNew && task?.read_only) {
    const overdue = isTaskOverdue(task);
    return (
      <Stack gap="md" className={styles.container}>
        <Anchor component={Link} to="/tasks" size="sm" c="tide.6">
          ← Back to tasks
        </Anchor>

        <SurfaceCard>
          <Stack gap="md">
            <Group justify="space-between" align="flex-start" wrap="wrap">
              <Stack gap="xs">
                <Group gap="xs">
                  <Badge color="gray" variant="light" size="sm" radius="xl">
                    Sample · Read-only
                  </Badge>
                </Group>
                <Title order={1} size="h2">
                  {task.title}
                </Title>
              </Stack>
            </Group>

            <Text size="sm" c={task.description ? undefined : 'dimmed'}>
              {task.description || 'No description provided.'}
            </Text>

            <Divider />

            <div className={styles.metaGrid}>
              <Stack gap={4}>
                <Text size="xs" c="dimmed" fw={500}>
                  Status
                </Text>
                <div>
                  <StatusBadge status={task.status} />
                </div>
              </Stack>

              <Stack gap={4}>
                <Text size="xs" c="dimmed" fw={500}>
                  Priority
                </Text>
                <div>
                  <PriorityBadge priority={task.priority} />
                </div>
              </Stack>

              <Stack gap={4}>
                <Text size="xs" c="dimmed" fw={500}>
                  Assignee
                </Text>
                {task.user ? (
                  <Group gap="xs" wrap="nowrap">
                    <Avatar
                      size={24}
                      radius="xl"
                      classNames={{ placeholder: styles.assigneeAvatar }}
                    >
                      {getInitials(task.user.name)}
                    </Avatar>
                    <Text size="sm">{task.user.name}</Text>
                  </Group>
                ) : (
                  <Text size="sm" c="dimmed">
                    Unassigned
                  </Text>
                )}
              </Stack>

              <Stack gap={4}>
                <Text size="xs" c="dimmed" fw={500}>
                  Due date
                </Text>
                <Text size="sm" c={overdue ? 'red' : undefined} fw={overdue ? 600 : 400}>
                  {overdue
                    ? `Overdue · ${formatDueDate(task.due_on)}`
                    : formatDueDate(task.due_on)}
                </Text>
              </Stack>
            </div>

            <Alert color="gray" variant="light">
              This is a read-only sample task and cannot be edited or deleted.
            </Alert>
          </Stack>
        </SurfaceCard>
      </Stack>
    );
  }

  return (
    <Stack gap="md" className={styles.container}>
      <Anchor component={Link} to="/tasks" size="sm" c="tide.6">
        ← Back to tasks
      </Anchor>

      <div className={styles.headerRow}>
        <Stack gap={2}>
          <Title order={1} size="h2" fw={600}>
            {isNew ? 'New task' : 'Edit task'}
          </Title>
          <Text size="sm" c="dimmed">
            {isNew
              ? 'Create a task in your GoREST workspace.'
              : 'Update details or remove this task.'}
          </Text>
        </Stack>

        {!isNew && task && (
          <Button
            color="red"
            variant="light"
            size="xs"
            onClick={openDeleteModal}
          >
            Delete task
          </Button>
        )}
      </div>

      <SurfaceCard>
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="md">
            {formError && (
              <Alert color="red" variant="light" title="Could not save task">
                {formError}
              </Alert>
            )}

            <TextInput
              label="Title"
              placeholder="e.g. Fix login redirect after token expires"
              value={values.title}
              onChange={(event) =>
                updateField('title', event.currentTarget.value)
              }
              error={errors.title}
              required
              withAsterisk
              disabled={isSaving}
            />

            <Textarea
              label="Description"
              placeholder="Add context or acceptance criteria..."
              value={values.description}
              onChange={(event) =>
                updateField('description', event.currentTarget.value)
              }
              error={errors.description}
              minRows={3}
              autosize
              disabled={isSaving}
            />

            <div className={styles.fieldRow}>
              <Select
                label="Status"
                data={STATUS_SELECT_DATA}
                value={values.status}
                onChange={(value) => {
                  if (value) updateField('status', value as TaskStatus);
                }}
                allowDeselect={false}
                error={errors.status}
                disabled={isSaving}
              />

              <Select
                label="Priority"
                data={PRIORITY_SELECT_DATA}
                value={values.priority}
                onChange={(value) => {
                  if (value) updateField('priority', value as TaskPriority);
                }}
                allowDeselect={false}
                error={errors.priority}
                disabled={isSaving}
              />
            </div>

            <div className={styles.fieldRow}>
              <DateInput
                label="Due date"
                placeholder="Select a date"
                value={values.due_on}
                onChange={(value) => updateField('due_on', value)}
                valueFormat="MMM D, YYYY"
                clearable
                error={errors.due_on}
                disabled={isSaving}
              />

              <Select
                label="Assignee"
                placeholder="Unassigned"
                data={userOptions}
                value={values.user_id}
                onChange={(value) => updateField('user_id', value)}
                searchable
                clearable
                error={errors.user_id}
                disabled={isSaving}
              />
            </div>

            <Group justify="flex-end" gap="sm" mt="xs">
              <Button
                component={Link}
                to="/tasks"
                variant="default"
                size="sm"
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button type="submit" color="tide" size="sm" loading={isSaving}>
                {isNew ? 'Create task' : 'Save changes'}
              </Button>
            </Group>
          </Stack>
        </form>
      </SurfaceCard>

      {task && (
        <DeleteTaskModal
          task={task}
          opened={deleteOpened}
          isDeleting={deleteMutation.isPending}
          onClose={closeDeleteModal}
          onConfirm={() => void handleConfirmDelete()}
        />
      )}
    </Stack>
  );
}

export default TaskFormPage;
