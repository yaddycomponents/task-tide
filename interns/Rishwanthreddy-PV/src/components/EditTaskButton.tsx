import { Button, Modal, UnstyledButton } from '@mantine/core'
import { useIsMutating } from '@tanstack/react-query'
import { useState } from 'react'
import { taskEditKey } from '../api/taskKeys'
import type { Task, TaskInput } from '../api/types'
import { useTaskEdit } from '../api/useTaskEdit'
import { getTaskPatch } from '../utils/taskPatch'
import { TaskForm } from './TaskForm'
import styles from './EditTaskButton.module.css'

export function EditTaskButton({ task, compact }: { task: Task; compact?: boolean }) {
  const update = useTaskEdit(task)
  const saving = useIsMutating({ mutationKey: taskEditKey(task.id), exact: true }) > 0
  const [initialValues, setInitialValues] = useState<TaskInput | null>(null)

  if (task.read_only || (task.status === 'done' && !update.isPending)) return null

  function openEditor() {
    setInitialValues({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      due_on: task.due_on,
      user_id: task.user_id,
    })
  }

  function closeEditor() {
    setInitialValues(null)
  }

  return (
    <>
      {task.status !== 'done' && (compact ? (
        <UnstyledButton aria-label={`Edit ${task.title}`} className={styles.compact} disabled={saving} onClick={openEditor}>
          Edit
        </UnstyledButton>
      ) : (
        <Button disabled={saving} onClick={openEditor}>Edit task</Button>
      ))}
      <Modal
        opened={initialValues !== null}
        onClose={() => { if (!update.isPending) closeEditor() }}
        title="Edit task"
        centered
        size="lg"
        closeOnClickOutside={false}
        closeOnEscape={!update.isPending}
        withCloseButton={!update.isPending}
      >
        {initialValues && (
          <TaskForm
            mode="edit"
            embedded
            initialValues={initialValues}
            onSave={async (values) => {
              const patch = getTaskPatch(initialValues, values)
              if (Object.keys(patch).length === 0) {
                closeEditor()
                return
              }
              await update.mutateAsync(patch, { onSuccess: closeEditor })
            }}
            onCancel={closeEditor}
          />
        )}
      </Modal>
    </>
  )
}
