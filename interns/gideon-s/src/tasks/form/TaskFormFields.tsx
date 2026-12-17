// The task form: starts from `task` when editing, checks the title, and shows GoREST's 422 errors under each field.
import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Anchor,
  Button,
  Group,
  Paper,
  Select,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core'
import { notifications } from '@mantine/notifications'
import dayjs from 'dayjs'
import { Link, useNavigate } from 'react-router'
import { ApiError } from '../../api/client'
import type { Task } from '../../api/types'
import { useCreateTask, useUpdateTask } from '../../api/useTaskMutations'
import { useUsers } from '../../api/useUsers'
import { AddPersonDialog } from './AddPersonDialog'
import { getDueDateError } from './taskValidation'
import classes from './TaskForm.module.css'

const statusOptions = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
]

const priorityOptions = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

type TaskFormFieldsProps = {
  // Missing when creating a new task
  task?: Task
}

export function TaskFormFields({ task }: TaskFormFieldsProps) {
  const isEditing = task !== undefined

  // The task has already loaded, so each field can start from it directly
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState<Task['status']>(task?.status ?? 'todo')
  const [priority, setPriority] = useState<Task['priority']>(
    task?.priority ?? 'medium',
  )
  const [userId, setUserId] = useState<string | null>(task?.user_id ?? null)
  // Dates as "YYYY-MM-DD", the format the date input uses
  const todayText = dayjs().format('YYYY-MM-DD')
  const [dueOn, setDueOn] = useState(
    task?.due_on ? dayjs(task.due_on).format('YYYY-MM-DD') : '',
  )
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [isAddingPerson, setIsAddingPerson] = useState(false)

  const createTask = useCreateTask()
  const updateTask = useUpdateTask()
  const users = useUsers()
  const navigate = useNavigate()
  const isSaving = createTask.isPending || updateTask.isPending

  const userOptions =
    users.data?.data.map((user) => ({ value: user.id, label: user.name })) ?? []
  // Keep an existing assignee readable while the people request is loading or fails.
  if (
    task?.user &&
    !userOptions.some((option) => option.value === task.user?.id)
  ) {
    userOptions.push({ value: task.user.id, label: task.user.name })
  }
  let peopleMessage = 'No matching people.'
  if (users.isPending) peopleMessage = 'Loading your people…'
  else if (users.isError)
    peopleMessage = 'Could not load people. Use Retry below.'
  else if (userOptions.length === 0)
    peopleMessage = 'No people yet. Use Add person below.'

  // Removes one field's message as soon as the user edits that field
  function clearError(name: string) {
    const next = { ...fieldErrors }
    delete next[name]
    setFieldErrors(next)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    setFieldErrors({})

    // 1. Catch obvious mistakes in the browser, without a request
    const errors: Record<string, string> = {}
    if (title.trim() === '') {
      errors.title = 'Enter a title.'
    }
    const dateError = getDueDateError(dueOn)
    if (dateError) errors.due_on = dateError
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    const input = {
      title: title.trim(),
      description,
      status,
      priority,
      user_id: userId,
      due_on: dueOn === '' ? null : dueOn,
    }

    // The same success and error handling for creating and editing
    const handlers = {
      onSuccess: () => {
        notifications.show({
          message: isEditing ? 'Task saved' : 'Task created',
        })
        navigate('/tasks')
      },
      onError: (error: Error) => {
        // 422: GoREST lists each bad field as { pointer: '/title', detail: '...' }.
        // slice(1) turns '/title' into 'title', the key each input reads its error from.
        if (error instanceof ApiError && error.status === 422) {
          setFieldErrors(
            Object.fromEntries(
              error.errors.map((item) => [item.pointer.slice(1), item.detail]),
            ),
          )
        } else {
          notifications.show({ color: 'red', message: error.message })
        }
      },
    }

    // 2. Send the task to GoREST
    if (task) {
      updateTask.mutate({ id: task.id, changes: input }, handlers)
    } else {
      createTask.mutate(input, handlers)
    }
  }

  return (
    <div className={classes.page}>
      <Anchor component={Link} to="/tasks" className={classes.backLink}>
        ← Back to tasks
      </Anchor>
      <div className={classes.heading}>
        <Title order={1}>{isEditing ? 'Edit task' : 'New task'}</Title>
        <Text size="sm" c="dimmed">
          {isEditing
            ? 'Update the details and save your changes.'
            : 'A clear title is a good place to start.'}
        </Text>
      </div>

      <Paper withBorder radius="lg" shadow="xs" className={classes.panel}>
        {/* noValidate: our own messages replace the browser's popups */}
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="md">
            <TextInput
              label="Title"
              withAsterisk
              required
              autoFocus
              placeholder="What needs to be done?"
              value={title}
              onChange={(event) => {
                setTitle(event.currentTarget.value)
                clearError('title')
              }}
              error={fieldErrors.title}
            />
            <Textarea
              label="Description"
              autosize
              minRows={3}
              maxRows={6}
              placeholder="Add a little context (optional)"
              value={description}
              onChange={(event) => {
                setDescription(event.currentTarget.value)
                clearError('description')
              }}
              error={fieldErrors.description}
            />
            <div className={classes.fieldRow}>
              <Select
                label="Status"
                data={statusOptions}
                value={status}
                allowDeselect={false}
                // Select gives a plain string; it can only be one of the options above
                onChange={(value) => {
                  if (value) setStatus(value as Task['status'])
                  clearError('status')
                }}
                error={fieldErrors.status}
              />
              <Select
                label="Priority"
                data={priorityOptions}
                value={priority}
                allowDeselect={false}
                onChange={(value) => {
                  if (value) setPriority(value as Task['priority'])
                  clearError('priority')
                }}
                error={fieldErrors.priority}
              />
            </div>
            <div className={classes.fieldRow}>
              <div>
                <Select
                  label="Assignee"
                  placeholder={
                    users.isPending ? 'Loading people…' : 'Unassigned'
                  }
                  data={userOptions}
                  nothingFoundMessage={peopleMessage}
                  searchable
                  clearable
                  value={userId}
                  onChange={(value) => {
                    setUserId(value)
                    clearError('user_id')
                  }}
                  error={
                    fieldErrors.user_id ||
                    (users.isError ? users.error.message : undefined)
                  }
                />
                <Group gap="xs" mt={4}>
                  <Button
                    type="button"
                    variant="subtle"
                    size="xs"
                    onClick={() => setIsAddingPerson(true)}
                  >
                    + Add person
                  </Button>
                  {users.isError && (
                    <Button
                      type="button"
                      variant="subtle"
                      size="xs"
                      onClick={() => users.refetch()}
                    >
                      Retry loading people
                    </Button>
                  )}
                </Group>
                {!users.isPending &&
                  !users.isError &&
                  userOptions.length === 0 && (
                    <Text size="xs" c="dimmed">
                      No personal people yet. Add a person or leave this task
                      unassigned.
                    </Text>
                  )}
              </div>
              <TextInput
                label="Due date"
                type="date"
                // min greys out past days in the browser's date picker
                min={todayText}
                max="9999-12-31"
                description="Today or later · optional"
                inputWrapperOrder={['label', 'input', 'description', 'error']}
                value={dueOn}
                // Check the date as soon as it changes, so a past date shows its error straight away
                onChange={(event) => {
                  const value = event.currentTarget.value
                  setDueOn(value)
                  setFieldErrors((errors) => ({
                    ...errors,
                    due_on: getDueDateError(value),
                  }))
                }}
                error={fieldErrors.due_on}
              />
            </div>
            <Group justify="flex-end" className={classes.actions}>
              <Button variant="default" component={Link} to="/tasks">
                Cancel
              </Button>
              <Button type="submit" loading={isSaving}>
                {isEditing ? 'Save changes' : 'Create task'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>
      {isAddingPerson && (
        <AddPersonDialog
          onClose={() => setIsAddingPerson(false)}
          onCreated={(user) => {
            setUserId(user.id)
            clearError('user_id')
          }}
        />
      )}
    </div>
  )
}
