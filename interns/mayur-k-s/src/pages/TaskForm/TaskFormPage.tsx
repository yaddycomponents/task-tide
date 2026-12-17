import { Alert, Button, Group, Input, Select, Skeleton, Stack, TextInput, Textarea, Title } from '@mantine/core';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import classes from './TaskFormPage.module.css';
import {
  ApiError,
  getTask,
  isReadOnlyApiError,
  getNextStatuses,
  isFinalTaskStatus,
  TASK_STATUSES,
  TASK_STATUS_OPTIONS,
  useUsersById,
  useSaveTaskMutation,
  type TaskInput,
  type TaskPriority,
  type TaskStatus,
} from '../../api';

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

interface TaskFormValues {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_on?: string | null;
  assigneeId: string;
}

export function TaskFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const saveTask = useSaveTaskMutation();
  const [draft, setDraft] = useState<{ id?: string; values: TaskFormValues } | null>(null);
  const { usersQuery, usersById } = useUsersById();
  const taskQuery = useQuery({
    queryKey: ['task', id],
    queryFn: () => getTask(id!),
    enabled: Boolean(id),
    staleTime: 30_000,
  });
  const initialValues: TaskFormValues = {
    title: '',
    description: '',
    status: TASK_STATUSES[0],
    priority: 'medium',
    due_on: null,
    assigneeId: '',
  };
  const taskValues: TaskFormValues | null = taskQuery.data
    ? {
        title: taskQuery.data.title,
        description: taskQuery.data.description,
        status: taskQuery.data.status,
        priority: taskQuery.data.priority,
        due_on: taskQuery.data.due_on,
        assigneeId: taskQuery.data.user_id ?? '',
      }
    : null;
  const values = (draft && draft.id === id ? draft.values : null) ?? taskValues ?? initialValues;
  const initialStatus = id ? taskQuery.data?.status : undefined;
  const allowedStatuses = initialStatus
    ? new Set([initialStatus, ...getNextStatuses(initialStatus)])
    : null;
  const statusOptions = TASK_STATUS_OPTIONS.filter(
    ({ value }) => !allowedStatuses || allowedStatuses.has(value),
  );
  const [titleError, setTitleError] = useState<string | null>(null);

  const setField = <K extends keyof TaskFormValues>(field: K, value: TaskFormValues[K]) => {
    setDraft((current) => ({
      id,
      values: { ...(current && current.id === id ? current.values : values), [field]: value },
    }));
  };

  const sortedUsers = [...(usersQuery.data ?? [])].sort((first, second) =>
    first.name.localeCompare(second.name),
  );
  const assigneeOptions = [
    { value: '', label: 'Unassigned' },
    ...sortedUsers.map((user) => ({ value: user.id, label: user.name })),
  ];
  if (values.assigneeId && !usersById.has(values.assigneeId)) {
    assigneeOptions.push({
      value: values.assigneeId,
      label: `Member #${values.assigneeId}`,
    });
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = values.title.trim();

    if (!title) {
      setTitleError('Enter a task title.');
      return;
    }

    setTitleError(null);
    const { assigneeId, ...taskFields } = values;
    saveTask.mutate(
      {
        id,
        values: {
          ...taskFields,
          title,
          user_id: assigneeId || null,
        } satisfies TaskInput,
      },
      { onSuccess: () => navigate('/tasks') },
    );
  };

  const apiError = saveTask.error;
  const fieldErrors =
    apiError instanceof ApiError && apiError.status === 422
      ? Object.fromEntries(
          apiError.errors.map((error) => [error.pointer.split('/').pop() ?? '', error.detail]),
        )
      : {};
  const hasFieldErrors = Object.keys(fieldErrors).length > 0;
  const generalError = apiError
    ? isReadOnlyApiError(apiError)
      ? "This task is read-only and can't be changed."
      : hasFieldErrors
        ? null
        : apiError instanceof ApiError
          ? apiError.problem?.detail ?? apiError.message
          : apiError.message
    : null;

  if (id && taskQuery.isPending) {
    return <Stack gap="md" className={classes.page}><Skeleton height={32} width={180} /><Skeleton height={220} /></Stack>;
  }

  if (id && taskQuery.isError) {
    return (
      <Alert color="red" title="Could not load task">
        {taskQuery.error instanceof Error ? taskQuery.error.message : 'Something went wrong.'}
      </Alert>
    );
  }

  if (taskQuery.data?.read_only) {
    return (
      <Alert color="gray" title="This task is read-only and can't be changed">
        <Stack gap="sm" align="flex-start">
          <span>GoREST marks sample tasks as read-only.</span>
          <Button component={Link} to="/tasks" variant="default" size="sm">
            Back to tasks
          </Button>
        </Stack>
      </Alert>
    );
  }

  return (
    <Stack gap="lg" className={classes.page}>
      <Title order={1} size="h2">{id ? 'Edit task' : 'New task'}</Title>

      {generalError && <Alert color="red" title="Could not save task">{generalError}</Alert>}

      <form key={taskQuery.data?.id ?? 'new'} onSubmit={handleSubmit} className={classes.form}>
        <Stack gap="md">
          <TextInput
            label="Title"
            placeholder="e.g. Prepare weekly report"
            value={values.title}
            onChange={(event) => {
              setField('title', event.currentTarget.value);
              if (titleError) setTitleError(null);
            }}
            error={titleError || fieldErrors.title}
            required
          />

          <Textarea
            label="Description"
            placeholder="Add details about this task"
            value={values.description ?? ''}
            onChange={(event) => setField('description', event.currentTarget.value)}
            error={fieldErrors.description}
            minRows={3}
            autosize
          />

          <Group grow align="flex-start" className={classes.fieldColumns}>
            <Select
              label="Status"
              data={statusOptions}
              value={values.status ?? TASK_STATUSES[0]}
              disabled={initialStatus ? isFinalTaskStatus(initialStatus) : false}
              description={initialStatus && isFinalTaskStatus(initialStatus) ? "Done tasks can't change status." : undefined}
              error={fieldErrors.status}
              onChange={(value) => {
                if (value) setField('status', value as TaskStatus);
              }}
            />
            <Select
              label="Priority"
              data={PRIORITY_OPTIONS}
              value={values.priority ?? 'medium'}
              error={fieldErrors.priority}
              onChange={(value) => {
                if (value) setField('priority', value as TaskPriority);
              }}
            />
          </Group>

          <Stack gap={4}>
            <Input.Label htmlFor="task-assignee">Assignee</Input.Label>
            <Select
              id="task-assignee"
              aria-label="Assignee"
              data={assigneeOptions}
              value={values.assigneeId}
              error={fieldErrors.user_id ?? fieldErrors.assigneeId}
              disabled={usersQuery.isPending}
              placeholder={usersQuery.isPending ? 'Loading members…' : undefined}
              onChange={(value) => setField('assigneeId', value ?? '')}
            />
            {usersQuery.isError && (
              <Alert color="red" title="Could not load members">
                <Group justify="space-between" align="center">
                  <span>You can still save this task as Unassigned.</span>
                  <Button size="xs" variant="light" onClick={() => void usersQuery.refetch()}>
                    Retry
                  </Button>
                </Group>
              </Alert>
            )}
          </Stack>

          <TextInput
            type="date"
            label="Due date"
            value={values.due_on ?? ''}
            error={fieldErrors.due_on}
            onChange={(event) => setField('due_on', event.currentTarget.value || null)}
          />

          <Group justify="flex-end" className={classes.formActions}>
            <Button variant="default" type="button" onClick={() => navigate('/tasks')}>
              Cancel
            </Button>
            <Button type="submit" loading={saveTask.isPending}>
              {id ? 'Save changes' : 'Create task'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Stack>
  );
}
