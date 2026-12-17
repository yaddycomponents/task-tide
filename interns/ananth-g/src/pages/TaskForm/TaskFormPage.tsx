import { useEffect, useState, type FormEvent } from 'react';
import {
  Alert,
  Button,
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
import { notifications } from '@mantine/notifications';
import { IconAlertCircle, IconArrowLeft } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useNavigate, useParams } from 'react-router';
import { ApiError } from '../../api/client';
import type { TaskPriority, TaskStatus, UpdateTaskInput } from '../../api/types';
import {
  useActiveUsers,
  useCreateTask,
  useTask,
  useUpdateTask,
} from '../../api/useTasks';
import { CardBox } from '../../components/CardBox';
import styles from './TaskFormPage.module.css';

type FieldErrors = Partial<Record<'title' | 'description' | 'status' | 'priority' | 'due_on' | 'user_id', string>>;

export default function TaskFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { data: existingTask, isLoading: isLoadingTask, isError: isTaskError, error: taskError, refetch } = useTask(id);
  const { data: usersPage } = useActiveUsers();
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask(id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueOn, setDueOn] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(!isEdit);

  useEffect(() => {
    if (isEdit && existingTask && !initialized) {
      setTitle(existingTask.title);
      setDescription(existingTask.description ?? '');
      setStatus(existingTask.status);
      setPriority(existingTask.priority);
      setDueOn(existingTask.due_on ? dayjs(existingTask.due_on).format('YYYY-MM-DD') : null);
      setUserId(existingTask.user_id ?? null);
      setInitialized(true);
    }
  }, [isEdit, existingTask, initialized]);

  const assigneeOptions = (usersPage?.data ?? []).map((user) => ({
    value: String(user.id),
    label: user.name,
  }));

  const clearFieldError = (field: keyof FieldErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const nextErrors: FieldErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Title is required.';
    }

    if (!isEdit && dueOn) {
      const selected = dayjs(dueOn).startOf('day');
      const today = dayjs().startOf('day');
      if (!selected.isValid()) {
        nextErrors.due_on = 'Please choose a valid date.';
      } else if (selected.isBefore(today)) {
        nextErrors.due_on = 'Due date cannot be in the past for a new task.';
      }
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleApiError = (err: unknown) => {
    if (err instanceof ApiError) {
      if (err.status === 422 && err.errors.length > 0) {
        const nextErrors: FieldErrors = {};
        for (const item of err.errors) {
          const rawKey = item.pointer ? item.pointer.replace(/^\//, '') : item.field;
          const message = item.detail ?? item.message;
          if (rawKey && message) {
            nextErrors[rawKey as keyof FieldErrors] = message;
          }
        }
        setFieldErrors(nextErrors);
        return;
      }
      setFormError(err.message);
      return;
    }
    setFormError('Something went wrong while saving the task.');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!validate()) {
      return;
    }

    try {
      if (!isEdit) {
        const created = await createMutation.mutateAsync({
          title: title.trim(),
          description: description.trim() || null,
          status,
          priority,
          due_on: dueOn ? dayjs(dueOn).format('YYYY-MM-DD') : null,
          user_id: userId,
        });
        notifications.show({
          title: 'Task created',
          message: `"${created.title}" was created.`,
          color: 'tide',
        });
        navigate(`/tasks/${created.id}`, { replace: true });
      } else if (existingTask) {
        const patch: UpdateTaskInput = {};
        const trimmedTitle = title.trim();
        const trimmedDesc = description.trim() || null;
        const formattedDue = dueOn ? dayjs(dueOn).format('YYYY-MM-DD') : null;
        const existingDue = existingTask.due_on
          ? dayjs(existingTask.due_on).format('YYYY-MM-DD')
          : null;

        if (trimmedTitle !== existingTask.title) patch.title = trimmedTitle;
        if (trimmedDesc !== (existingTask.description ?? null)) patch.description = trimmedDesc;
        if (status !== existingTask.status) patch.status = status;
        if (priority !== existingTask.priority) patch.priority = priority;
        if (formattedDue !== existingDue) patch.due_on = formattedDue;
        if (userId !== (existingTask.user_id ?? null)) patch.user_id = userId;

        if (Object.keys(patch).length === 0) {
          navigate(`/tasks/${existingTask.id}`);
          return;
        }

        await updateMutation.mutateAsync(patch);
        notifications.show({
          title: 'Task updated',
          message: `"${trimmedTitle}" was saved.`,
          color: 'tide',
        });
        navigate(`/tasks/${existingTask.id}`, { replace: true });
      }
    } catch (err) {
      handleApiError(err);
    }
  };

  if (isEdit && isLoadingTask) {
    return (
      <div className={styles.container}>
        <Stack gap="sm">
          <Skeleton height={36} width={220} />
          <Skeleton height={280} />
        </Stack>
      </div>
    );
  }

  if (isEdit && isTaskError) {
    return (
      <Stack align="flex-start" gap="xs">
        <Text c="red" size="sm">
          {taskError instanceof Error ? taskError.message : 'Failed to load task.'}
        </Text>
        <Button variant="light" size="xs" onClick={() => refetch()}>
          Retry
        </Button>
      </Stack>
    );
  }

  if (isEdit && existingTask?.read_only) {
    return (
      <div className={styles.container}>
        <Alert icon={<IconAlertCircle size={16} />} color="yellow" title="Read-only task">
          Sample tasks with <code>read_only: true</code> cannot be edited.
        </Alert>
        <Button
          mt="md"
          variant="subtle"
          leftSection={<IconArrowLeft size={16} />}
          onClick={() => navigate(`/tasks/${existingTask.id}`)}
        >
          Back to task
        </Button>
      </div>
    );
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Title order={2}>{isEdit ? 'Edit task' : 'New task'}</Title>
        <Button
          variant="subtle"
          color="gray"
          size="xs"
          leftSection={<IconArrowLeft size={16} />}
          onClick={() => navigate(isEdit && id ? `/tasks/${id}` : '/tasks')}
        >
          Cancel
        </Button>
      </div>

      <CardBox>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            {formError && (
              <Alert icon={<IconAlertCircle size={16} />} color="red">
                {formError}
              </Alert>
            )}

            <TextInput
              label="Title"
              placeholder="e.g. Review Q4 sprint backlog"
              required
              value={title}
              onChange={(event) => {
                setTitle(event.currentTarget.value);
                clearFieldError('title');
              }}
              error={fieldErrors.title}
            />

            <Textarea
              label="Description"
              placeholder="Optional details..."
              minRows={3}
              autosize
              value={description}
              onChange={(event) => {
                setDescription(event.currentTarget.value);
                clearFieldError('description');
              }}
              error={fieldErrors.description}
            />

            <div className={styles.row}>
              <Select
                label="Status"
                value={status}
                onChange={(value) => {
                  if (value) setStatus(value as TaskStatus);
                  clearFieldError('status');
                }}
                data={[
                  { value: 'todo', label: 'To do' },
                  { value: 'in_progress', label: 'In progress' },
                  { value: 'done', label: 'Done' },
                ]}
                error={fieldErrors.status}
              />

              <Select
                label="Priority"
                value={priority}
                onChange={(value) => {
                  if (value) setPriority(value as TaskPriority);
                  clearFieldError('priority');
                }}
                data={[
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                  { value: 'urgent', label: 'Urgent' },
                ]}
                error={fieldErrors.priority}
              />
            </div>

            <div className={styles.row}>
              <DateInput
                label="Due date"
                placeholder="Pick a date"
                valueFormat="YYYY-MM-DD"
                clearable
                allowDeselect={false}
                value={dueOn}
                onChange={(value) => {
                  setDueOn(value);
                  clearFieldError('due_on');
                }}
                error={fieldErrors.due_on}
              />

              <Select
                label="Assignee"
                placeholder="Unassigned"
                clearable
                searchable
                value={userId}
                onChange={(value) => {
                  setUserId(value);
                  clearFieldError('user_id');
                }}
                data={assigneeOptions}
                error={fieldErrors.user_id}
              />
            </div>

            <Group justify="flex-end" mt="xs">
              <Button type="submit" loading={isSaving}>
                {isEdit ? 'Save changes' : 'Create task'}
              </Button>
            </Group>
          </Stack>
        </form>
      </CardBox>
    </div>
  );
}
