import { useEffect, useState, type FormEvent } from 'react';
import {
  Alert,
  Button,
  Group,
  Select,
  Skeleton,
  Stack,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import dayjs from 'dayjs';
import { Link, useNavigate, useParams } from 'react-router';
import { ApiError, type TaskPriority, type TaskStatus, type UpdateTaskInput } from '../../api/types';
import { useCreateTask, useTask, useUpdateTask } from '../../api/useTaskMutations';
import { useUsers } from '../../api/useUsers';
import { AppCard } from '../../components/AppCard';
import styles from './TaskFormPage.module.css';

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export function TaskFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const taskQuery = useTask(id);
  const usersQuery = useUsers();
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueOn, setDueOn] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const task = taskQuery.data;
    if (!task) return;
    setTitle(task.title);
    setDescription(task.description ?? '');
    setStatus(task.status);
    setPriority(task.priority);
    setDueOn(task.due_on);
    setUserId(task.user_id);
  }, [taskQuery.data]);

  const userOptions = (usersQuery.data?.data ?? []).map((user) => ({
    value: user.id,
    label: user.name,
  }));

  function validate(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!title.trim()) {
      errors.title = 'Title is required.';
    }
    if (!isEdit && dueOn && dayjs(dueOn).isBefore(dayjs(), 'day')) {
      errors.due_on = 'Due date cannot be in the past.';
    }
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});

    try {
      if (isEdit && id && taskQuery.data) {
        const original = taskQuery.data;
        const patch: UpdateTaskInput = {};
        const trimmedTitle = title.trim();
        const trimmedDesc = description.trim() || null;

        if (trimmedTitle !== original.title) patch.title = trimmedTitle;
        if (trimmedDesc !== (original.description ?? null)) patch.description = trimmedDesc;
        if (status !== original.status) patch.status = status;
        if (priority !== original.priority) patch.priority = priority;
        if (dueOn !== original.due_on) patch.due_on = dueOn;
        if (userId !== original.user_id) patch.user_id = userId;

        if (Object.keys(patch).length > 0) {
          await updateMutation.mutateAsync({ id, input: patch });
        }

        notifications.show({
          color: 'tide',
          title: 'Task updated',
          message: 'Your changes have been saved.',
        });
        navigate(`/tasks/${id}`);
      } else {
        await createMutation.mutateAsync({
          title: title.trim(),
          description: description.trim() || null,
          status,
          priority,
          due_on: dueOn,
          user_id: userId,
        });

        notifications.show({
          color: 'tide',
          title: 'Task created',
          message: 'Your new task has been added.',
        });
        navigate('/tasks');
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        setFieldErrors(err.fieldErrors);
        if (Object.keys(err.fieldErrors).length === 0) {
          setFormError(err.message);
        }
        return;
      }
      setFormError(err instanceof Error ? err.message : 'Could not save task.');
    }
  }

  if (isEdit && taskQuery.isLoading) {
    return (
      <AppCard className={styles.formCard}>
        <Stack gap="md">
          <Skeleton height={32} width="40%" />
          <Skeleton height={40} />
          <Skeleton height={90} />
          <Skeleton height={40} />
        </Stack>
      </AppCard>
    );
  }

  if (isEdit && taskQuery.isError) {
    return (
      <Alert color="red" title="Could not load task">
        <Stack gap="xs" align="flex-start">
          <span>
            {taskQuery.error instanceof Error ? taskQuery.error.message : 'Failed to load task.'}
          </span>
          <Button size="xs" variant="light" color="red" onClick={() => taskQuery.refetch()}>
            Retry
          </Button>
        </Stack>
      </Alert>
    );
  }

  if (isEdit && taskQuery.data?.read_only) {
    return (
      <Alert color="gray" title="Read-only sample task">
        <Stack gap="xs" align="flex-start">
          <span>Sample tasks are locked and cannot be edited.</span>
          <Button component={Link} to={`/tasks/${id}`} size="xs" variant="light">
            Back to task
          </Button>
        </Stack>
      </Alert>
    );
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <Stack gap="md">
      <Title order={2}>{isEdit ? 'Edit task' : 'New task'}</Title>

      <AppCard className={styles.formCard}>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            {formError && (
              <Alert color="red" title="Could not save">
                {formError}
              </Alert>
            )}

            <TextInput
              label="Title"
              placeholder="What needs to be done?"
              required
              value={title}
              onChange={(event) => {
                setTitle(event.currentTarget.value);
                if (fieldErrors.title) {
                  setFieldErrors((prev) => ({ ...prev, title: '' }));
                }
              }}
              error={fieldErrors.title || undefined}
            />

            <Textarea
              label="Description"
              placeholder="Add context or acceptance criteria..."
              minRows={3}
              value={description}
              onChange={(event) => {
                setDescription(event.currentTarget.value);
                if (fieldErrors.description) {
                  setFieldErrors((prev) => ({ ...prev, description: '' }));
                }
              }}
              error={fieldErrors.description || undefined}
            />

            <div className={styles.row}>
              <Select
                label="Status"
                data={STATUS_OPTIONS}
                value={status}
                onChange={(value) => {
                  if (value) setStatus(value as TaskStatus);
                }}
                error={fieldErrors.status || undefined}
              />

              <Select
                label="Priority"
                data={PRIORITY_OPTIONS}
                value={priority}
                onChange={(value) => {
                  if (value) setPriority(value as TaskPriority);
                }}
                error={fieldErrors.priority || undefined}
              />
            </div>

            <div className={styles.row}>
              <DateInput
                label="Due date"
                placeholder="Pick a date"
                valueFormat="YYYY-MM-DD"
                clearable
                value={dueOn}
                onChange={(value) => {
                  setDueOn(value);
                  if (fieldErrors.due_on) {
                    setFieldErrors((prev) => ({ ...prev, due_on: '' }));
                  }
                }}
                error={fieldErrors.due_on || undefined}
              />

              <Select
                label="Assignee"
                placeholder="Unassigned"
                data={userOptions}
                value={userId}
                onChange={setUserId}
                clearable
                searchable
                error={fieldErrors.user_id || undefined}
              />
            </div>

            <Group justify="flex-end" mt="xs">
              <Button
                component={Link}
                to={isEdit && id ? `/tasks/${id}` : '/tasks'}
                variant="subtle"
                color="gray"
              >
                Cancel
              </Button>
              <Button type="submit" loading={isSaving}>
                {isEdit ? 'Save changes' : 'Create task'}
              </Button>
            </Group>
          </Stack>
        </form>
      </AppCard>
    </Stack>
  );
}
