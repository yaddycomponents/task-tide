import { useMemo, useState, type FormEvent } from 'react';
import dayjs from 'dayjs';
import {
  Alert,
  Button,
  Select,
  SimpleGrid,
  Stack,
  Textarea,
  TextInput,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { AlertCircle } from 'lucide-react';
import {
  ApiError,
  type CreateTaskInput,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type UpdateTaskInput,
  type User,
} from '../api';
import styles from './TaskForm.module.css';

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

interface TaskFormBaseProps {
  users: User[];
  isUsersLoading?: boolean;
  isSubmitting: boolean;
  onCancel: () => void;
}

interface CreateTaskFormProps extends TaskFormBaseProps {
  mode: 'create';
  initialTask?: never;
  onSubmit: (payload: CreateTaskInput) => Promise<void>;
}

interface EditTaskFormProps extends TaskFormBaseProps {
  mode: 'edit';
  initialTask: Task;
  onSubmit: (payload: UpdateTaskInput) => Promise<void>;
}

type TaskFormProps = CreateTaskFormProps | EditTaskFormProps;

export function TaskForm(props: TaskFormProps) {
  const { mode, users, isUsersLoading, isSubmitting, onCancel } = props;
  const initialTask = mode === 'edit' ? props.initialTask : undefined;

  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [description, setDescription] = useState(initialTask?.description ?? '');
  const [status, setStatus] = useState<TaskStatus>(initialTask?.status ?? 'todo');
  const [priority, setPriority] = useState<TaskPriority>(
    initialTask?.priority ?? 'medium'
  );
  const [dueOn, setDueOn] = useState<string | null>(initialTask?.due_on ?? null);
  const [userId, setUserId] = useState<string | null>(initialTask?.user_id ?? null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const assigneeOptions = useMemo(
    () =>
      users.map((user) => ({
        value: user.id,
        label: user.name,
      })),
    [users]
  );

  function clearFieldError(field: string) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validateDueOn(value: string | null): string | undefined {
    if (mode !== 'create') {
      return undefined;
    }

    if (!value) {
      return 'Due date is required.';
    }

    const parsed = dayjs(value);
    if (!parsed.isValid()) {
      return 'Please select a valid due date.';
    }

    if (parsed.isBefore(dayjs().startOf('day'))) {
      return 'Due date cannot be in the past for a new task.';
    }

    return undefined;
  }

  function validateClient(): Record<string, string> {
    const errors: Record<string, string> = {};

    if (!title.trim()) {
      errors.title = 'Title is required.';
    }

    if (mode === 'create') {
      const dueError = validateDueOn(dueOn);
      if (dueError) {
        errors.due_on = dueError;
      }

      if (!userId || !userId.trim()) {
        errors.user_id = 'Assigned user is required.';
      }
    }

    return errors;
  }

  function buildPatchPayload(original: Task): UpdateTaskInput {
    const patch: UpdateTaskInput = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const originalDescription = original.description ?? '';

    if (trimmedTitle !== original.title) {
      patch.title = trimmedTitle;
    }

    if (trimmedDescription !== originalDescription) {
      patch.description = trimmedDescription;
    }

    if (status !== original.status) {
      patch.status = status;
    }

    if (priority !== original.priority) {
      patch.priority = priority;
    }

    if (dueOn !== (original.due_on ?? null)) {
      patch.due_on = dueOn;
    }

    if (userId !== (original.user_id ?? null)) {
      patch.user_id = userId;
    }

    return patch;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});

    try {
      if (mode === 'create') {
        const payload: CreateTaskInput = {
          title: title.trim(),
          description: description.trim() || null,
          status,
          priority,
          due_on: dueOn,
          user_id: userId,
        };
        await props.onSubmit(payload);
      } else {
        const patch = buildPatchPayload(props.initialTask);
        if (Object.keys(patch).length === 0) {
          onCancel();
          return;
        }
        await props.onSubmit(patch);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 422 && Object.keys(error.fieldErrors).length > 0) {
          setFieldErrors(error.fieldErrors);
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError('Something went wrong while saving the task.');
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap="md">
        {formError && (
          <Alert
            color="red"
            variant="light"
            icon={<AlertCircle size={16} />}
            role="alert"
          >
            {formError}
          </Alert>
        )}

        <TextInput
          label="Title"
          placeholder="e.g., Fix login redirect after token expires"
          value={title}
          onChange={(event) => {
            setTitle(event.currentTarget.value);
            clearFieldError('title');
          }}
          onBlur={() => {
            if (!title.trim()) {
              setFieldErrors((prev) => ({
                ...prev,
                title: 'Title is required.',
              }));
            }
          }}
          error={fieldErrors.title}
          withAsterisk
          disabled={isSubmitting}
        />

        <Textarea
          label="Description"
          placeholder="Add context, links, or acceptance criteria..."
          value={description}
          onChange={(event) => {
            setDescription(event.currentTarget.value);
            clearFieldError('description');
          }}
          error={fieldErrors.description}
          minRows={3}
          autosize
          disabled={isSubmitting}
        />

        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          <Select
            label="Status"
            data={STATUS_OPTIONS}
            value={status}
            onChange={(value) => {
              if (value) {
                setStatus(value as TaskStatus);
                clearFieldError('status');
              }
            }}
            error={fieldErrors.status}
            allowDeselect={false}
            disabled={isSubmitting}
          />

          <Select
            label="Priority"
            data={PRIORITY_OPTIONS}
            value={priority}
            onChange={(value) => {
              if (value) {
                setPriority(value as TaskPriority);
                clearFieldError('priority');
              }
            }}
            error={fieldErrors.priority}
            allowDeselect={false}
            disabled={isSubmitting}
          />
        </SimpleGrid>

        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          <DateInput
            label="Due date"
            placeholder="Pick a date"
            valueFormat="MMM D, YYYY"
            value={dueOn}
            onChange={(value) => {
              setDueOn(value);
              const dueError = validateDueOn(value);
              if (dueError) {
                setFieldErrors((prev) => ({
                  ...prev,
                  due_on: dueError,
                }));
              } else {
                clearFieldError('due_on');
              }
            }}
            onBlur={() => {
              const dueError = validateDueOn(dueOn);
              if (dueError) {
                setFieldErrors((prev) => ({
                  ...prev,
                  due_on: dueError,
                }));
              }
            }}
            error={fieldErrors.due_on}
            withAsterisk={mode === 'create'}
            clearable
            disabled={isSubmitting}
          />

          <Select
            label="Assignee"
            placeholder={
              isUsersLoading
                ? 'Loading team...'
                : mode === 'create'
                  ? 'Select assignee'
                  : 'Unassigned'
            }
            data={assigneeOptions}
            value={userId}
            onChange={(value) => {
              setUserId(value);
              if (mode === 'create' && (!value || !value.trim())) {
                setFieldErrors((prev) => ({
                  ...prev,
                  user_id: 'Assigned user is required.',
                }));
              } else {
                clearFieldError('user_id');
              }
            }}
            onBlur={() => {
              if (mode === 'create' && (!userId || !userId.trim())) {
                setFieldErrors((prev) => ({
                  ...prev,
                  user_id: 'Assigned user is required.',
                }));
              }
            }}
            error={fieldErrors.user_id}
            withAsterisk={mode === 'create'}
            nothingFoundMessage={
              isUsersLoading ? 'Loading team...' : 'No users available'
            }
            searchable
            clearable
            disabled={isSubmitting}
          />
        </SimpleGrid>

        <div className={styles.actions}>
          <Button variant="default" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {mode === 'create' ? 'Create task' : 'Save changes'}
          </Button>
        </div>
      </Stack>
    </form>
  );
}
