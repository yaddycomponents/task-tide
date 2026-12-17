import { useMemo, useState, type FormEvent } from 'react';
import {
  Alert,
  Button,
  Group,
  Modal,
  Select,
  SimpleGrid,
  Stack,
  Textarea,
  TextInput,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import { IconAlertCircle } from '@tabler/icons-react';
import dayjs from 'dayjs';
import {
  ApiError,
  useCreateTask,
  useUsers,
  type TaskPriority,
  type TaskStatus,
} from '../../api';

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

interface CreateTaskModalProps {
  opened: boolean;
  onClose: () => void;
}

export function CreateTaskModal({ opened, onClose }: CreateTaskModalProps) {
  const usersQuery = useUsers();
  const createTaskMutation = useCreateTask();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [userId, setUserId] = useState<string | null>(null);
  const [dueOn, setDueOn] = useState<string | null>(null);
  const [minDate] = useState(() => new Date());

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const userOptions = useMemo(
    () =>
      (usersQuery.data?.data ?? []).map((user) => ({
        value: user.id,
        label: user.name,
      })),
    [usersQuery.data]
  );

  function resetForm() {
    setTitle('');
    setDescription('');
    setStatus('todo');
    setPriority('medium');
    setUserId(null);
    setDueOn(null);
    setFieldErrors({});
    setFormError(null);
  }

  function handleClose() {
    if (createTaskMutation.isPending) return;
    resetForm();
    onClose();
  }

  function validateField(name: 'title' | 'due_on', value: string | null): string | undefined {
    if (name === 'title') {
      if (!value || !value.trim()) {
        return 'Title is required.';
      }
      return undefined;
    }

    if (name === 'due_on' && value) {
      const todayIso = dayjs().format('YYYY-MM-DD');
      if (value < todayIso) {
        return 'Due date cannot be in the past.';
      }
    }
    return undefined;
  }

  function validateAll(): FieldErrors {
    const errors: FieldErrors = {};
    const titleError = validateField('title', title);
    const dueError = validateField('due_on', dueOn);
    if (titleError) errors.title = titleError;
    if (dueError) errors.due_on = dueError;
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const clientErrors = validateAll();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    try {
      await createTaskMutation.mutateAsync({
        title: title.trim(),
        description: description.trim() ? description.trim() : null,
        status,
        priority,
        due_on: dueOn,
        user_id: userId,
      });

      notifications.show({
        color: 'tide',
        title: 'Task created',
        message: 'Your new task has been added to the list.',
      });

      resetForm();
      onClose();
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

      setFormError(err instanceof Error ? err.message : 'Could not create task.');
    }
  }

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Create task"
      size="md"
      centered
      closeOnClickOutside={!createTaskMutation.isPending}
    >
      <form onSubmit={handleSubmit} noValidate>
        <Stack gap="sm">
          {formError && (
            <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />}>
              {formError}
            </Alert>
          )}

          <TextInput
            label="Title"
            placeholder="What needs to be done?"
            withAsterisk
            value={title}
            onChange={(event) => {
              const nextValue = event.currentTarget.value;
              setTitle(nextValue);
              if (fieldErrors.title) {
                setFieldErrors((prev) => ({ ...prev, title: undefined }));
              }
            }}
            onBlur={() => {
              const err = validateField('title', title);
              setFieldErrors((prev) => ({ ...prev, title: err }));
            }}
            error={fieldErrors.title}
            disabled={createTaskMutation.isPending}
            autoFocus
          />

          <Textarea
            label="Description"
            placeholder="Optional context or acceptance notes"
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
            disabled={createTaskMutation.isPending}
          />

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            <Select
              label="Status"
              data={STATUS_OPTIONS}
              value={status}
              onChange={(value) => {
                if (value) {
                  setStatus(value as TaskStatus);
                  if (fieldErrors.status) {
                    setFieldErrors((prev) => ({ ...prev, status: undefined }));
                  }
                }
              }}
              error={fieldErrors.status}
              allowDeselect={false}
              disabled={createTaskMutation.isPending}
            />

            <Select
              label="Priority"
              data={PRIORITY_OPTIONS}
              value={priority}
              onChange={(value) => {
                if (value) {
                  setPriority(value as TaskPriority);
                  if (fieldErrors.priority) {
                    setFieldErrors((prev) => ({ ...prev, priority: undefined }));
                  }
                }
              }}
              error={fieldErrors.priority}
              allowDeselect={false}
              disabled={createTaskMutation.isPending}
            />
          </SimpleGrid>

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            <Select
              label="Assignee"
              placeholder={usersQuery.isPending ? 'Loading members...' : 'Unassigned'}
              data={userOptions}
              value={userId}
              onChange={(value) => {
                setUserId(value);
                if (fieldErrors.user_id) {
                  setFieldErrors((prev) => ({ ...prev, user_id: undefined }));
                }
              }}
              error={
                fieldErrors.user_id ??
                (usersQuery.isError ? 'Could not load members' : undefined)
              }
              clearable
              searchable
              disabled={createTaskMutation.isPending}
            />

            <DateInput
              label="Due date"
              placeholder="Pick a date"
              valueFormat="MMM D, YYYY"
              minDate={minDate}
              value={dueOn}
              onChange={(value) => {
                setDueOn(value);
                const err = validateField('due_on', value);
                setFieldErrors((prev) => ({ ...prev, due_on: err }));
              }}
              error={fieldErrors.due_on}
              clearable
              disabled={createTaskMutation.isPending}
            />
          </SimpleGrid>

          <Group justify="flex-end" gap="sm" mt="sm">
            <Button
              type="button"
              variant="default"
              onClick={handleClose}
              disabled={createTaskMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" loading={createTaskMutation.isPending}>
              Create task
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
