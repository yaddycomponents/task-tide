import { useState, type FormEvent } from 'react';
import {
  Alert,
  Button,
  Group,
  Modal,
  Select,
  Stack,
  Textarea,
  TextInput,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import dayjs from 'dayjs';
import { ApiError, type TaskPriority, type TaskStatus } from '../api/types';
import { useCreateTask } from '../api/useTaskMutations';
import { useUsers } from '../api/useUsers';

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

interface TaskFormModalProps {
  opened: boolean;
  onClose: () => void;
}

export function TaskFormModal({ opened, onClose }: TaskFormModalProps) {
  const usersQuery = useUsers();
  const createMutation = useCreateTask();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueOn, setDueOn] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const userOptions = (usersQuery.data?.data ?? []).map((user) => ({
    value: user.id,
    label: user.name,
  }));

  function resetForm() {
    setTitle('');
    setDescription('');
    setStatus('todo');
    setPriority('medium');
    setDueOn(null);
    setUserId(null);
    setFieldErrors({});
    setFormError(null);
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function validate(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!title.trim()) {
      errors.title = 'Title is required.';
    }
    if (dueOn && dayjs(dueOn).isBefore(dayjs(), 'day')) {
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
      handleClose();
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        setFieldErrors(err.fieldErrors);
        if (Object.keys(err.fieldErrors).length === 0) {
          setFormError(err.message);
        }
        return;
      }
      setFormError(err instanceof Error ? err.message : 'Could not create task.');
    }
  }

  return (
    <Modal opened={opened} onClose={handleClose} title="New task" size="lg">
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

          <Group grow>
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
          </Group>

          <Group grow>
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
          </Group>

          <Group justify="flex-end" mt="xs">
            <Button variant="subtle" color="gray" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" loading={createMutation.isPending}>
              Create task
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
