import dayjs from 'dayjs';
import {
  ApiError,
  type Task,
  type TaskCreateInput,
  type TaskPriority,
  type TaskStatus,
  type TaskUpdateInput,
} from '../../api';

export interface TaskFormValues {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  userId: string | null;
  dueOn: string | null;
}

export interface TaskFormErrors {
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  userId?: string;
  dueOn?: string;
  form?: string;
}

const POINTER_TO_FIELD: Record<string, keyof Omit<TaskFormErrors, 'form'>> = {
  title: 'title',
  description: 'description',
  status: 'status',
  priority: 'priority',
  user_id: 'userId',
  due_on: 'dueOn',
};

export function buildTaskCreateInput(values: TaskFormValues): TaskCreateInput {
  const description = values.description.trim();

  return {
    title: values.title.trim(),
    ...(description ? { description } : {}),
    status: values.status,
    priority: values.priority,
    due_on: values.dueOn || null,
    user_id: values.userId,
  };
}

export function buildTaskUpdateInput(values: TaskFormValues, task: Task): TaskUpdateInput {
  const input: TaskUpdateInput = {};
  const title = values.title.trim();
  const description = values.description.trim();
  const existingDescription = task.description ?? '';
  const dueOn = values.dueOn || null;
  const existingDueOn = task.due_on ? dayjs(task.due_on).format('YYYY-MM-DD') : null;

  if (title !== task.title) input.title = title;
  if (description !== existingDescription) input.description = description;
  if (values.status !== task.status) input.status = values.status;
  if (values.priority !== task.priority) input.priority = values.priority;
  if (values.userId !== task.user_id) input.user_id = values.userId;
  if (dueOn !== existingDueOn) input.due_on = dueOn;

  return input;
}
export function validateTaskForm(
  values: TaskFormValues,
  options: { isNew: boolean }
): TaskFormErrors {
  const errors: TaskFormErrors = {};

  if (!values.title.trim()) {
    errors.title = 'Title is required.';
  }

  if (options.isNew && values.dueOn) {
    const parsedDue = dayjs(values.dueOn);
    if (!parsedDue.isValid()) {
      errors.dueOn = 'Please enter a valid date.';
    } else if (parsedDue.isBefore(dayjs(), 'day')) {
      errors.dueOn = 'Due date cannot be in the past for a new task.';
    }
  }

  return errors;
}

export function mapApiErrorsToForm(error: unknown): TaskFormErrors {
  if (!(error instanceof ApiError)) {
    return {
      form: error instanceof Error ? error.message : 'Something went wrong. Please try again.',
    };
  }

  if (error.status === 422 && error.errors.length > 0) {
    const fieldErrors: TaskFormErrors = {};
    const generalMessages: string[] = [];

    for (const item of error.errors) {
      const normalized = item.pointer?.replace(/^\/+/, '').trim() ?? '';
      const mappedField = POINTER_TO_FIELD[normalized];

      if (mappedField) {
        fieldErrors[mappedField] = item.detail;
      } else if (item.detail) {
        generalMessages.push(item.detail);
      }
    }

    if (generalMessages.length > 0) {
      fieldErrors.form = generalMessages.join(' ');
    }

    return Object.keys(fieldErrors).length > 0 ? fieldErrors : { form: error.message };
  }

  return { form: error.message };
}


