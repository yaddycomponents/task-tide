import { Alert, Button, Group, Select, SimpleGrid, Stack, Textarea, TextInput } from '@mantine/core'
import { DateInput } from '@mantine/dates'
import { useRef, useState, type FormEvent } from 'react'
import { GoRestError } from '../api/client'
import { taskFields, taskPriorities, taskStatuses, type TaskInput, type TaskPriority, type TaskStatus } from '../api/types'
import { isCalendarDate, validateTaskDraft, validateTaskField, type TaskFieldErrors } from '../utils/taskValidation'
import { AssigneeSelect } from './AssigneeSelect'
import { ContentPanel } from './ContentPanel'
import { priorityLabels, statusLabels } from './taskLabels'
import styles from './TaskForm.module.css'

type TaskFormProps = {
  mode: 'create' | 'edit'
  embedded?: boolean
  initialValues: TaskInput
  onSave: (values: TaskInput) => Promise<void>
  onCancel: () => void
}

export function TaskForm({ mode, embedded = false, initialValues, onSave, onCancel }: TaskFormProps) {
  const dateInput = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState(initialValues)
  const [errors, setErrors] = useState<TaskFieldErrors>({})
  const [formError, setFormError] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  function revalidateField<Key extends keyof TaskInput>(field: Key, value: TaskInput[Key]) {
    if (!hasSubmitted) return
    const error = validateTaskField(field, value, mode)
    setErrors((current) => ({ ...current, [field]: error }))
  }

  function changeField<Key extends keyof TaskInput>(field: Key, value: TaskInput[Key]) {
    setDraft((current) => ({ ...current, [field]: value }))
    revalidateField(field, value)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    setHasSubmitted(true)

    // DateInput can display typed text even when it has no parsed date.
    const dueOn = dateInput.current?.value.trim() || null
    const values = { ...draft, title: draft.title.trim(), due_on: dueOn }
    const validationErrors = validateTaskDraft(values, mode)
    setErrors(validationErrors)
    setFormError('')
    if (Object.keys(validationErrors).length > 0) return

    setIsSaving(true)
    try {
      await onSave(values)
    } catch (error) {
      if (error instanceof GoRestError && error.status === 422) {
        const serverErrors: TaskFieldErrors = {}
        let hasUnmappedError = error.fieldErrors.length === 0
        for (const { pointer, detail } of error.fieldErrors) {
          const field = taskFields.find((name) => pointer === `/${name}`)
          if (field) serverErrors[field] ??= detail
          else hasUnmappedError = true
        }
        setErrors(serverErrors)
        if (hasUnmappedError) setFormError(error.message)
      } else {
        setFormError(error instanceof Error ? error.message : 'Try saving the task again.')
      }
    } finally {
      setIsSaving(false)
    }
  }

  const form = (
    <form noValidate onSubmit={handleSubmit}>
      <Stack gap="lg">
        {formError && <Alert color="red" title="Could not save task">{formError}</Alert>}
        <fieldset disabled={isSaving} className={styles.fields}>
          <Stack>
            <TextInput
              label="Title"
              data-autofocus={embedded || undefined}
              required
              value={draft.title}
              error={errors.title}
              onChange={(event) => changeField('title', event.currentTarget.value)}
            />
            <Textarea
              label="Description"
              autosize
              minRows={3}
              value={draft.description}
              error={errors.description}
              onChange={(event) => changeField('description', event.currentTarget.value)}
            />
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <Select<TaskStatus>
                label="Status"
                data={taskStatuses.map((value) => ({ value, label: statusLabels[value].label }))}
                value={draft.status}
                error={errors.status}
                allowDeselect={false}
                onChange={(value) => { if (value) changeField('status', value) }}
              />
              <Select<TaskPriority>
                label="Priority"
                data={taskPriorities.map((value) => ({ value, label: priorityLabels[value].label }))}
                value={draft.priority}
                error={errors.priority}
                allowDeselect={false}
                onChange={(value) => { if (value) changeField('priority', value) }}
              />
              <DateInput
                ref={dateInput}
                label="Due date"
                placeholder="YYYY-MM-DD"
                valueFormat="YYYY-MM-DD"
                dateParser={(value) => isCalendarDate(value.trim()) ? value.trim() : null}
                fixOnBlur={false}
                clearable
                clearButtonProps={{ 'aria-label': 'Clear due date' }}
                value={draft.due_on}
                error={errors.due_on}
                onInput={(event) => revalidateField('due_on', event.currentTarget.value.trim() || null)}
                onChange={(value) => changeField('due_on', value)}
              />
              <AssigneeSelect
                label="Assignee"
                placeholder="Unassigned"
                value={draft.user_id}
                error={errors.user_id}
                onChange={(value) => changeField('user_id', value)}
              />
            </SimpleGrid>
          </Stack>
        </fieldset>
        <Group justify="flex-end">
          <Button type="button" variant="default" onClick={onCancel} disabled={isSaving}>Cancel</Button>
          <Button type="submit" loading={isSaving}>{mode === 'create' ? 'Create task' : 'Save changes'}</Button>
        </Group>
      </Stack>
    </form>
  )

  return embedded ? form : <ContentPanel p="lg">{form}</ContentPanel>
}
