import { useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Group,
  Select,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { Link, useNavigate, useParams } from 'react-router';
import {
  useCreateTask,
  useTask,
  useUpdateTask,
  useUsers,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '../../api';
import {
  buildTaskCreateInput,
  buildTaskUpdateInput,
  mapApiErrorsToForm,
  validateTaskForm,
  type TaskFormErrors,
  type TaskFormValues,
} from '../../components/TaskForm/taskFormUtils';
import { SectionCard } from '../../components';
import styles from './TaskFormPage.module.css';

const EMPTY_VALUES: TaskFormValues = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  userId: null,
  dueOn: null,
};

const STATUS_OPTIONS: { label: string; value: TaskStatus }[] = [
  { label: 'To do', value: 'todo' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
];

const PRIORITY_OPTIONS: { label: string; value: TaskPriority }[] = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Urgent', value: 'urgent' },
];

function getInitialValues(task?: Task): TaskFormValues {
  if (!task) {
    return EMPTY_VALUES;
  }

  return {
    title: task.title,
    description: task.description ?? '',
    status: task.status,
    priority: task.priority,
    userId: task.user_id,
    dueOn: task.due_on ? dayjs(task.due_on).format('YYYY-MM-DD') : null,
  };
}

export function TaskFormPage() {
  const { id } = useParams();
  const taskQuery = useTask(id);

  if (id && taskQuery.isPending) {
    return (
      <Stack gap="md" className={styles.page}>
        <Skeleton height={34} width={220} />
        <Skeleton height={360} radius="md" />
      </Stack>
    );
  }

  if (id && taskQuery.isError) {
    return (
      <Stack gap="md" className={styles.page}>
        <Title order={1} size="h2">Could not load task</Title>
        <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
          {taskQuery.error instanceof Error ? taskQuery.error.message : 'Please try again.'}
        </Alert>
        <Group>
          <Button type="button" variant="default" onClick={() => taskQuery.refetch()}>
            Retry
          </Button>
          <Button component={Link} to="/tasks" variant="subtle">Back to tasks</Button>
        </Group>
      </Stack>
    );
  }

  if (id && taskQuery.data?.read_only) {
    return (
      <Stack gap="md" className={styles.page}>
        <Title order={1} size="h2">Task is read-only</Title>
        <Alert color="yellow" variant="light" icon={<IconAlertCircle size={18} />}>
          Sample tasks can be viewed but not edited.
        </Alert>
        <Button component={Link} to={`/tasks/${id}`} variant="default" w="fit-content">
          Back to task
        </Button>
      </Stack>
    );
  }

  return <TaskEditor key={id ?? 'new'} task={id ? taskQuery.data : undefined} />;
}

function TaskEditor({ task }: { task?: Task }) {
  const navigate = useNavigate();
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const usersQuery = useUsers();
  const [values, setValues] = useState<TaskFormValues>(() => getInitialValues(task));
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const isPending = createMutation.isPending || updateMutation.isPending;

  function updateField<K extends keyof TaskFormValues>(field: K, value: TaskFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      delete next.form;
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validateTaskForm(values, { isNew: !task });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      if (task) {
        const input = buildTaskUpdateInput(values, task);

        if (Object.keys(input).length > 0) {
          await updateMutation.mutateAsync({ id: task.id, input });
        }
        navigate(`/tasks/${task.id}`, { replace: true });
      } else {
        await createMutation.mutateAsync(buildTaskCreateInput(values));
        navigate('/tasks', { replace: true });
      }
    } catch (error) {
      setErrors(mapApiErrorsToForm(error));
    }
  }

  const userOptions =
    usersQuery.data?.map((user) => ({ value: String(user.id), label: user.name })) ?? [];

  return (
    <Stack gap="md" className={styles.page}>
      <Box>
        <Title order={1} size="h2">{task ? 'Edit task' : 'New task'}</Title>
        <Text size="sm" c="dimmed" mt={4}>
          {task ? 'Update the details for this task.' : 'Add the details and choose who owns this task.'}
        </Text>
      </Box>

      <SectionCard>
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="md">
            {errors.form && (
              <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
                {errors.form}
              </Alert>
            )}

            {usersQuery.isError && (
              <Alert color="yellow" variant="light" icon={<IconAlertCircle size={18} />}>
                Assignee options could not be loaded. You can still save an unassigned task.
              </Alert>
            )}

            <TextInput
              label="Title"
              placeholder="e.g. Prepare launch checklist"
              value={values.title}
              onChange={(event) => updateField('title', event.currentTarget.value)}
              error={errors.title}
              required
              maxLength={255}
              autoFocus
            />

            <Textarea
              label="Description"
              placeholder="Add more context (optional)"
              value={values.description}
              onChange={(event) => updateField('description', event.currentTarget.value)}
              error={errors.description}
              minRows={3}
              autosize
              maxLength={2000}
            />

            <Box className={styles.fields}>
              <Select
                label="Status"
                data={STATUS_OPTIONS}
                value={values.status}
                onChange={(value) => {
                  if (value === 'todo' || value === 'in_progress' || value === 'done') {
                    updateField('status', value);
                  }
                }}
                error={errors.status}
                allowDeselect={false}
              />

              <Select
                label="Priority"
                data={PRIORITY_OPTIONS}
                value={values.priority}
                onChange={(value) => {
                  if (value === 'low' || value === 'medium' || value === 'high' || value === 'urgent') {
                    updateField('priority', value);
                  }
                }}
                error={errors.priority}
                allowDeselect={false}
              />

              <Select
                label="Assignee"
                placeholder="Unassigned"
                data={userOptions}
                value={values.userId}
                onChange={(value) => updateField('userId', value)}
                error={errors.userId}
                clearable
                searchable
                disabled={usersQuery.isPending || usersQuery.isError}
              />

              <TextInput
                type="date"
                label="Due date"
                value={values.dueOn ?? ''}
                onChange={(event) => updateField('dueOn', event.currentTarget.value || null)}
                error={errors.dueOn}
              />
            </Box>

            <Group justify="flex-end" mt="xs">
              <Button component={Link} to={task ? `/tasks/${task.id}` : '/tasks'} variant="default">
                Cancel
              </Button>
              <Button type="submit" loading={isPending}>
                {task ? 'Save changes' : 'Create task'}
              </Button>
            </Group>
          </Stack>
        </form>
      </SectionCard>
    </Stack>
  );
}



