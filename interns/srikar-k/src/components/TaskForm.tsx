import { useState, type FormEvent } from 'react';
import dayjs from 'dayjs';
import { Alert, Button, Group, Select, Stack, Textarea, TextInput } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { IconAlertCircle } from '@tabler/icons-react';
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  useUsersQuery,
  type Task,
  type TaskFormField,
  type TaskPriority,
  type TaskStatus,
} from '../api';

export interface TaskFormValues {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_on: string | null;
  user_id: string | null;
}

interface TaskFormProps {
  mode: 'create' | 'edit';
  initialTask?: Task;
  isSubmitting: boolean;
  serverFieldErrors?: Partial<Record<TaskFormField, string>>;
  serverFormError?: string | null;
  onCancel?: () => void;
  onSubmit: (values: TaskFormValues) => void;
}

const STATUS_OPTIONS = TASK_STATUSES.map((value) => ({
  value,
  label: value === 'in_progress' ? 'In progress' : value === 'todo' ? 'To do' : 'Done',
}));

const PRIORITY_OPTIONS = TASK_PRIORITIES.map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export function TaskForm({
  mode,
  initialTask,
  isSubmitting,
  serverFieldErrors = {},
  serverFormError = null,
  onCancel,
  onSubmit,
}: TaskFormProps) {
  const usersQuery = useUsersQuery();

  const [values, setValues] = useState<TaskFormValues>(() => ({
    title: initialTask?.title ?? '',
    description: initialTask?.description ?? '',
    status: initialTask?.status ?? 'todo',
    priority: initialTask?.priority ?? 'medium',
    due_on: initialTask?.due_on ?? null,
    user_id: initialTask?.user_id ?? null,
  }));

  const [clientErrors, setClientErrors] = useState<Partial<Record<TaskFormField, string>>>({});
  const [clearedServerFields, setClearedServerFields] = useState<Set<TaskFormField>>(new Set());

  const assigneeOptions = (usersQuery.data?.data ?? []).map((user) => ({
    value: user.id,
    label: user.name,
  }));

  function setField<K extends keyof TaskFormValues>(field: K, value: TaskFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setClientErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setClearedServerFields((prev) => {
      if (prev.has(field)) return prev;
      const next = new Set(prev);
      next.add(field);
      return next;
    });
  }

  function getFieldError(field: TaskFormField): string | undefined {
    if (clientErrors[field]) return clientErrors[field];
    if (!clearedServerFields.has(field)) return serverFieldErrors[field];
    return undefined;
  }

  function validate(): Partial<Record<TaskFormField, string>> {
    const errors: Partial<Record<TaskFormField, string>> = {};
    if (!values.title.trim()) {
      errors.title = 'Title is required';
    }

    if (values.due_on) {
      const isPast = dayjs(values.due_on).isBefore(dayjs(), 'day');
      const changedDueOn = values.due_on !== (initialTask?.due_on ?? null);
      if (isPast && (mode === 'create' || changedDueOn)) {
        errors.due_on = 'Due date cannot be in the past';
      }
    }

    return errors;
  }

  const isUnchanged =
    mode === 'edit' &&
    initialTask !== undefined &&
    values.title.trim() === initialTask.title &&
    values.description === (initialTask.description ?? '') &&
    values.status === initialTask.status &&
    values.priority === initialTask.priority &&
    values.due_on === (initialTask.due_on ?? null) &&
    values.user_id === (initialTask.user_id ?? null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setClientErrors(errors);
      return;
    }

    setClearedServerFields(new Set());
    onSubmit({
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap="md">
        {serverFormError && (
          <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />} role="alert">
            {serverFormError}
          </Alert>
        )}

        <TextInput
          label="Title"
          placeholder="Short summary of the task"
          value={values.title}
          onChange={(event) => setField('title', event.currentTarget.value)}
          error={getFieldError('title')}
          disabled={isSubmitting}
          required
        />

        <Textarea
          label="Description"
          placeholder="Add context or acceptance notes"
          minRows={3}
          autosize
          value={values.description}
          onChange={(event) => setField('description', event.currentTarget.value)}
          error={getFieldError('description')}
          disabled={isSubmitting}
        />

        <Group grow align="flex-start">
          <Select
            label="Status"
            data={STATUS_OPTIONS}
            value={values.status}
            onChange={(value) => {
              if (value) setField('status', value as TaskStatus);
            }}
            error={getFieldError('status')}
            disabled={isSubmitting}
            allowDeselect={false}
          />

          <Select
            label="Priority"
            data={PRIORITY_OPTIONS}
            value={values.priority}
            onChange={(value) => {
              if (value) setField('priority', value as TaskPriority);
            }}
            error={getFieldError('priority')}
            disabled={isSubmitting}
            allowDeselect={false}
          />
        </Group>

        <Group grow align="flex-start">
          <DateInput
            label="Due date"
            placeholder="Pick a date"
            valueFormat="MMM D, YYYY"
            value={values.due_on}
            onChange={(value) => setField('due_on', value)}
            minDate={mode === 'create' ? dayjs().format('YYYY-MM-DD') : undefined}
            error={getFieldError('due_on')}
            disabled={isSubmitting}
            clearable
          />

          <Select
            label="Assignee"
            placeholder="Unassigned"
            data={assigneeOptions}
            value={values.user_id}
            onChange={(value) => setField('user_id', value)}
            error={getFieldError('user_id')}
            disabled={isSubmitting}
            searchable
            clearable
          />
        </Group>

        <Group justify="flex-end" gap="sm" mt="xs">
          {onCancel && (
            <Button variant="default" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={isSubmitting} disabled={isUnchanged}>
            {mode === 'create' ? 'Create task' : 'Save changes'}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
