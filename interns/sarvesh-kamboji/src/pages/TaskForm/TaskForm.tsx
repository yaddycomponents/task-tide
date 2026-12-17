import { Button, Group, Select, Stack, Text, TextInput, Textarea } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { type FormEvent, useState } from 'react'
import { ApiError, getErrorMessage } from '../../api/client.ts'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type User,
} from '../../api/types.ts'
import { priorityLabels, statusLabels } from '../../components/StatusBadge.tsx'
import styles from './TaskForm.module.css'

export type TaskFormValues = {
  description: string
  dueOn: string
  priority: TaskPriority | null
  status: TaskStatus | null
  title: string
  userId: string | null
}

type TaskFormProps = {
  cancelLabel?: string
  onCancel: () => void
  onSubmit: (values: TaskFormValues) => Promise<void>
  readOnly?: boolean
  submitLabel: string
  task?: Task
  users: User[]
}

function initialValues(task?: Task): TaskFormValues {
  return {
    description: task?.description ?? '',
    dueOn: task?.due_on ?? '',
    priority: task?.priority ?? null,
    status: task?.status ?? null,
    title: task?.title ?? '',
    userId: task?.user_id ?? null,
  }
}

function today() {
  const now = new Date()
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
}

function errorKeyFor(key: keyof TaskFormValues): string {
  if (key === 'dueOn') {
    return 'due_on'
  }
  if (key === 'userId') {
    return 'user_id'
  }
  return key
}

function validateField<Key extends keyof TaskFormValues>(
  key: Key,
  value: TaskFormValues[Key],
  isNewTask: boolean,
): string | null {
  switch (key) {
    case 'title':
      return String(value ?? '').trim() ? null : 'Title is required.'
    case 'description':
      return String(value ?? '').trim() ? null : 'Description is required.'
    case 'status':
      return value ? null : 'Status is required.'
    case 'priority':
      return value ? null : 'Priority is required.'
    case 'dueOn': {
      const due = String(value ?? '')
      if (!due) {
        return 'Due date is required.'
      }
      if (isNewTask && due < today()) {
        return 'A new task cannot have a past due date.'
      }
      return null
    }
    case 'userId':
      return value ? null : 'Assignee is required.'
  }
}

function validate(values: TaskFormValues, isNewTask: boolean) {
  const errors: Record<string, string> = {}

  ;(Object.keys(values) as Array<keyof TaskFormValues>).forEach((key) => {
    const message = validateField(key, values[key], isNewTask)
    if (message) {
      errors[errorKeyFor(key)] = message
    }
  })

  return errors
}

export function TaskForm({
  cancelLabel = 'Cancel',
  onCancel,
  onSubmit,
  readOnly = false,
  submitLabel,
  task,
  users,
}: TaskFormProps) {
  const [values, setValues] = useState<TaskFormValues>(() => initialValues(task))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isNewTask = !task

  function updateValue<Key extends keyof TaskFormValues>(key: Key, value: TaskFormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      const fieldErrorKey = errorKeyFor(key)
      if (!current[fieldErrorKey]) {
        return current
      }

      const nextErrors = { ...current }
      const nextMessage = validateField(key, value, isNewTask)
      if (nextMessage) {
        nextErrors[fieldErrorKey] = nextMessage
      } else {
        delete nextErrors[fieldErrorKey]
      }
      return nextErrors
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(values, isNewTask)

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setIsSubmitting(true)

    try {
      await onSubmit(values)
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        setErrors(error.fieldErrors)
      } else {
        notifications.show({
          color: 'red',
          message: getErrorMessage(error),
          title: 'Task was not saved',
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const statusOptions = TASK_STATUSES.map((status) => ({
    label: statusLabels[status],
    value: status,
  }))
  const priorityOptions = TASK_PRIORITIES.map((priority) => ({
    label: priorityLabels[priority],
    value: priority,
  }))
  const assigneeOptions = users.map((user) => ({ label: user.name, value: user.id }))

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Stack gap="md">
        <div className={styles.formGrid}>
          <TextInput
            className={styles.fullWidth}
            disabled={readOnly}
            error={errors.title}
            label="Title"
            onChange={(event) => updateValue('title', event.currentTarget.value)}
            placeholder="Enter task title"
            required
            value={values.title}
          />
          <Textarea
            autosize
            className={styles.fullWidth}
            disabled={readOnly}
            error={errors.description}
            label="Description"
            minRows={4}
            onChange={(event) => updateValue('description', event.currentTarget.value)}
            placeholder="Enter task description"
            required
            value={values.description}
          />
          <Select
            clearable
            data={statusOptions}
            disabled={readOnly}
            error={errors.status}
            label="Status"
            onChange={(value) => {
              updateValue(
                'status',
                value && TASK_STATUSES.includes(value as TaskStatus) ? (value as TaskStatus) : null,
              )
            }}
            placeholder="Select status"
            required
            value={values.status}
          />
          <Select
            clearable
            data={priorityOptions}
            disabled={readOnly}
            error={errors.priority}
            label="Priority"
            onChange={(value) => {
              updateValue(
                'priority',
                value && TASK_PRIORITIES.includes(value as TaskPriority)
                  ? (value as TaskPriority)
                  : null,
              )
            }}
            placeholder="Select priority"
            required
            value={values.priority}
          />
          <TextInput
            disabled={readOnly}
            error={errors.due_on}
            label="Due date"
            min={isNewTask ? today() : undefined}
            onChange={(event) => updateValue('dueOn', event.currentTarget.value)}
            required
            type="date"
            value={values.dueOn}
          />
          <Select
            clearable
            data={assigneeOptions}
            disabled={readOnly}
            error={errors.user_id}
            label="Assignee"
            nothingFoundMessage="No matching users"
            onChange={(value) => updateValue('userId', value)}
            placeholder="Select assignee"
            required
            searchable
            value={values.userId}
          />
        </div>

        {!readOnly && (
          <Group className={styles.actions} justify="flex-end">
            <Button onClick={onCancel} type="button" variant="default">
              {cancelLabel}
            </Button>
            <Button loading={isSubmitting} type="submit">
              {submitLabel}
            </Button>
          </Group>
        )}

        {readOnly && (
          <Text c="dimmed" size="sm">
            This GoREST sample task is read-only and cannot be edited or deleted.
          </Text>
        )}
      </Stack>
    </form>
  )
}
