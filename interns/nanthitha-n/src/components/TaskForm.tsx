import { type FormEvent, useState } from 'react';
import {
  Alert,
  Button,
  Paper,
  Select,
  Stack,
  Textarea,
  TextInput,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import {
  ApiError,
  getFriendlyErrorMessage,
  getUsers,
  type TaskInput,
  type TaskPriority,
  type TaskStatus,
} from '../api';
import classes from './TaskForm.module.css';

export interface TaskFormValues {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_on: string | null;
  user_id: string | null;
}

interface TaskFormProps {
  initialValues?: Partial<TaskFormValues>;
  submitLabel: string;
  isSubmitting: boolean;
  readOnly?: boolean;
  onSubmit: (payload: TaskInput) => Promise<void>;
  onCancel: () => void;
}

const STATUS_OPTIONS: Array<{ value: TaskStatus; label: string }> = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

const PRIORITY_OPTIONS: Array<{ value: TaskPriority; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const VALID_STATUSES = new Set<string>(['todo', 'in_progress', 'done']);
const VALID_PRIORITIES = new Set<string>(['low', 'medium', 'high', 'urgent']);
const TITLE_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 2000;

function validateTaskValues(values: TaskFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const trimmedTitle = values.title.trim();

  if (!trimmedTitle) {
    errors.title = 'Title is required.';
  } else if (trimmedTitle.length > TITLE_MAX_LENGTH) {
    errors.title = `Title must be ${TITLE_MAX_LENGTH} characters or less.`;
  }

  if (values.description.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `Description must be ${DESCRIPTION_MAX_LENGTH} characters or less.`;
  }

  if (!VALID_STATUSES.has(values.status)) {
    errors.status = 'Choose a valid status.';
  }

  if (!VALID_PRIORITIES.has(values.priority)) {
    errors.priority = 'Choose a valid priority.';
  }

  if (values.due_on && !dayjs(values.due_on, 'YYYY-MM-DD', true).isValid()) {
    errors.due_on = 'Enter a valid date (YYYY-MM-DD).';
  }

  return errors;
}

export function TaskForm({
  initialValues,
  submitLabel,
  isSubmitting,
  readOnly = false,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const [values, setValues] = useState<TaskFormValues>({
    title: initialValues?.title ?? '',
    description: initialValues?.description ?? '',
    status: initialValues?.status ?? 'todo',
    priority: initialValues?.priority ?? 'medium',
    due_on: initialValues?.due_on ?? null,
    user_id: initialValues?.user_id ?? null,
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: getUsers,
    staleTime: 5 * 60 * 1000,
  });

  const assigneeOptions = (usersQuery.data?.data ?? []).map((user) => ({
    value: user.id,
    label: user.name,
  }));

  function clearFieldError(field: string) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleTitleBlur() {
    const errors = validateTaskValues(values);
    if (errors.title) {
      setFieldErrors((prev) => ({ ...prev, title: errors.title }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (readOnly) return;

    setFormError(null);
    const localErrors = validateTaskValues(values);
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    const payload: TaskInput = {
      title: values.title.trim(),
      description: values.description.trim() || null,
      status: values.status,
      priority: values.priority,
      due_on: values.due_on || null,
      user_id: values.user_id || null,
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 422 && Object.keys(error.fieldErrors).length > 0) {
          setFieldErrors(error.fieldErrors);
          return;
        }
        setFormError(getFriendlyErrorMessage(error));
        return;
      }
      setFormError(getFriendlyErrorMessage(error, 'Something went wrong while saving the task.'));
    }
  }

  return (
    <Paper withBorder radius="md" p="xl" className={classes.formCard}>
      <form onSubmit={handleSubmit} noValidate>
        <Stack gap="md">
          {formError && (
            <Alert color="red" title="Could not save task">
              {formError}
            </Alert>
          )}

          <TextInput
            label="Title"
            placeholder="e.g. Fix login redirect after token expires"
            withAsterisk
            disabled={readOnly}
            value={values.title}
            onChange={(event) => {
              const nextTitle = event.currentTarget.value;
              setValues((prev) => ({ ...prev, title: nextTitle }));
              clearFieldError('title');
            }}
            onBlur={handleTitleBlur}
            error={fieldErrors.title}
          />

          <Textarea
            label="Description"
            placeholder="Add context, acceptance criteria, or notes..."
            minRows={3}
            autosize
            disabled={readOnly}
            value={values.description}
            onChange={(event) => {
              const nextDescription = event.currentTarget.value;
              setValues((prev) => ({ ...prev, description: nextDescription }));
              clearFieldError('description');
            }}
            error={fieldErrors.description}
          />

          <div className={classes.twoCol}>
            <Select
              label="Status"
              data={STATUS_OPTIONS}
              disabled={readOnly}
              allowDeselect={false}
              value={values.status}
              onChange={(value) => {
                if (!value) return;
                setValues((prev) => ({ ...prev, status: value as TaskStatus }));
                clearFieldError('status');
              }}
              error={fieldErrors.status}
            />

            <Select
              label="Priority"
              data={PRIORITY_OPTIONS}
              disabled={readOnly}
              allowDeselect={false}
              value={values.priority}
              onChange={(value) => {
                if (!value) return;
                setValues((prev) => ({ ...prev, priority: value as TaskPriority }));
                clearFieldError('priority');
              }}
              error={fieldErrors.priority}
            />
          </div>

          <div className={classes.twoCol}>
            <DateInput
              label="Due date"
              placeholder="Pick a due date"
              valueFormat="YYYY-MM-DD"
              clearable
              disabled={readOnly}
              value={values.due_on}
              onChange={(value) => {
                setValues((prev) => ({ ...prev, due_on: value }));
                clearFieldError('due_on');
              }}
              error={fieldErrors.due_on}
            />

            <Select
              label="Assignee"
              placeholder="Unassigned"
              data={assigneeOptions}
              searchable
              clearable
              disabled={readOnly}
              value={values.user_id}
              onChange={(value) => {
                setValues((prev) => ({ ...prev, user_id: value }));
                clearFieldError('user_id');
              }}
              error={fieldErrors.user_id}
            />
          </div>

          <div className={classes.actionsRow}>
            <Button variant="default" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
            {!readOnly && (
              <Button type="submit" loading={isSubmitting}>
                {submitLabel}
              </Button>
            )}
          </div>
        </Stack>
      </form>
    </Paper>
  );
}
