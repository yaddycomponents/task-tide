import {
  Alert,
  Button,
  Group,
  Paper,
  Select,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { AlertCircle, Save } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ApiError,
  createTask,
  updateTask,
  useTaskQuery,
  useUsersQuery,
  type TaskInput,
  type TaskPriority,
  type TaskStatus,
  type Task,
} from '../../api';
import { NotFoundPage } from '../NotFound';
import styles from './TaskFormPage.module.css';

const EMPTY_FORM: TaskInput = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  due_on: null,
  user_id: null,
};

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
  const taskQuery = useTaskQuery(id);

  if (id && taskQuery.isPending) {
    return (
      <Stack className={styles.page}>
        <Skeleton height={36} />
        <Skeleton height={240} />
      </Stack>
    );
  }

  if (id && taskQuery.error instanceof ApiError && taskQuery.error.status === 404) {
    return <NotFoundPage />;
  }

  if (id && taskQuery.isError) {
    return (
      <Alert color="red" variant="light" icon={<AlertCircle size={16} />} title="Could not load task">
        <Stack gap="sm" align="flex-start">
          <Text size="sm">
            {taskQuery.error instanceof ApiError
              ? taskQuery.error.message
              : 'Something went wrong while fetching this task.'}
          </Text>
          <Button size="xs" variant="default" onClick={() => taskQuery.refetch()}>
            Retry
          </Button>
        </Stack>
      </Alert>
    );
  }

  const task = taskQuery.data;
  if (id && !task) return <NotFoundPage />;

  if (task?.read_only) {
    return (
      <Alert color="yellow" variant="light" icon={<AlertCircle size={16} />} title="Sample task is read-only">
        <Stack gap="sm" align="flex-start">
          <Text size="sm">This sample task cannot be edited. Your own tasks can be changed.</Text>
          <Button component={Link} to={`/tasks/${task.id}`} size="xs" variant="default">
            Back to task
          </Button>
        </Stack>
      </Alert>
    );
  }

  return <TaskFormFields key={task?.id ?? 'new'} task={task ?? null} />;
}

interface TaskFormFieldsProps {
  task: Task | null;
}

function TaskFormFields({ task }: TaskFormFieldsProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const usersQuery = useUsersQuery();
  const id = task?.id;
  const [form, setForm] = useState<TaskInput>(() =>
    task
      ? {
          title: task.title,
          description: task.description ?? '',
          status: task.status,
          priority: task.priority,
          due_on: task.due_on,
          user_id: task.user_id,
        }
      : EMPTY_FORM,
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const today = dayjs().format('YYYY-MM-DD');

  const saveMutation = useMutation({
    mutationFn: (input: TaskInput) => (id ? updateTask(id, input) : createTask(input)),
    onSuccess: async (savedTask) => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
      if (id) {
        await queryClient.invalidateQueries({ queryKey: ['task', id] });
      }
      navigate(`/tasks/${savedTask.id}`);
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');

    const nextErrors: Record<string, string> = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Enter a task title.';
    }
    if (form.due_on && Number.isNaN(Date.parse(form.due_on))) {
      nextErrors.due_on = 'Enter a valid due date.';
    } else if (form.due_on && form.due_on < today) {
      nextErrors.due_on = 'Due date must be today or later.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    const trimmedDescription = form.description?.trim();
    const input: TaskInput = {
      ...form,
      title: form.title.trim(),
      description: id ? trimmedDescription ?? '' : trimmedDescription || undefined,
      due_on: form.due_on || null,
    };

    saveMutation.mutate(input, {
      onError: (error) => {
        if (error instanceof ApiError) {
          setFieldErrors(error.fieldErrors);
          setFormError(Object.keys(error.fieldErrors).length ? '' : error.message);
        } else {
          setFormError('Something went wrong while saving the task.');
        }
      },
    });
  }

  const assigneeOptions = (usersQuery.data?.data ?? []).map((user) => ({
    value: user.id,
    label: user.name,
  }));

  return (
    <div className={styles.page}>
      <Group justify="space-between" align="center" wrap="wrap" gap="sm">
        <Stack gap={4}>
          <Title order={1} className={styles.title}>
            {id ? 'Edit task' : 'New task'}
          </Title>
          <Text size="sm" c="dimmed">
            {id ? 'Update the task details.' : 'Create a new GoREST task.'}
          </Text>
        </Stack>

      </Group>

      <Paper withBorder radius="md" p="lg" shadow="xs">
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="md">
            {formError ? (
              <Alert color="red" variant="light" icon={<AlertCircle size={16} />}>
                {formError}
              </Alert>
            ) : null}

            <TextInput
              label="Title"
              placeholder="e.g. Prepare sprint review"
              value={form.title}
              onChange={(event) => {
                const title = event.currentTarget.value;
                setForm((prevForm) => ({ ...prevForm, title }));
              }}
              error={fieldErrors.title}
              required
              maxLength={120}
              className={styles.fullWidth}
            />

            <Textarea
              label="Description"
              placeholder="Add useful details for this task"
              value={form.description ?? ''}
              onChange={(event) => {
                const description = event.currentTarget.value;
                setForm((prevForm) => ({ ...prevForm, description }));
              }}
              error={fieldErrors.description}
              minRows={4}
              className={styles.fullWidth}
            />

            <div className={styles.fieldsGrid}>
              <Select
                label="Status"
                data={STATUS_OPTIONS}
                value={form.status}
                onChange={(value) => {
                  if (value) setForm((prevForm) => ({ ...prevForm, status: value as TaskStatus }));
                }}
                error={fieldErrors.status}
              />
              <Select
                label="Priority"
                data={PRIORITY_OPTIONS}
                value={form.priority}
                onChange={(value) => {
                  if (value) setForm((prevForm) => ({ ...prevForm, priority: value as TaskPriority }));
                }}
                error={fieldErrors.priority}
              />
              <TextInput
                label="Due date"
                type="date"
                min={today}
                value={form.due_on ?? ''}
                onChange={(event) => {
                  const dueOn = event.currentTarget.value || null;
                  setForm((prevForm) => ({ ...prevForm, due_on: dueOn }));
                }}
                error={fieldErrors.due_on}
              />
              <Select
                label="Assignee"
                placeholder="Unassigned"
                data={assigneeOptions}
                value={form.user_id}
                onChange={(value) => setForm((prevForm) => ({ ...prevForm, user_id: value }))}
                error={fieldErrors.user_id || (usersQuery.isError ? 'Could not load assignees' : undefined)}
                disabled={usersQuery.isPending || usersQuery.isError}
                clearable
                searchable
              />
            </div>

            <Group justify="flex-end" mt="sm">
              <Button component={Link} to={id && task ? `/tasks/${task.id}` : '/tasks'} variant="default">
                Cancel
              </Button>
              <Button type="submit" leftSection={<Save size={16} />} loading={saveMutation.isPending}>
                {id ? 'Save changes' : 'Create task'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </div>
  );
}

