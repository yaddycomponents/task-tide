// The "Delete this task?" dialog, used by the Tasks list and the task detail page.
import { Button, Group, Modal, Text } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import type { Task } from '../../api/types'
import { useDeleteTask } from '../../api/useTaskMutations'

type DeleteTaskDialogProps = {
  // The task to delete; null means the dialog is closed
  task: Task | null
  onClose: () => void
  // Optional extra step after a successful delete (the detail page leaves the page)
  onDeleted?: () => void
}

export function DeleteTaskDialog({
  task,
  onClose,
  onDeleted,
}: DeleteTaskDialogProps) {
  const deleteTask = useDeleteTask()

  function handleDelete() {
    if (!task) return

    deleteTask.mutate(task.id, {
      onSuccess: () => {
        notifications.show({ message: 'Task deleted' })
        onClose()
        onDeleted?.()
      },
      // The dialog stays open, so the user can try again
      onError: (error) => {
        notifications.show({ color: 'red', message: error.message })
      },
    })
  }

  return (
    <Modal
      opened={task !== null}
      onClose={onClose}
      title="Delete this task?"
      centered
    >
      <Text size="sm" mb="lg">
        "{task?.title}" will be deleted. This can't be undone.
      </Text>
      <Group justify="flex-end">
        <Button
          variant="default"
          onClick={onClose}
          disabled={deleteTask.isPending}
        >
          Cancel
        </Button>
        <Button
          color="red"
          onClick={handleDelete}
          loading={deleteTask.isPending}
        >
          Delete task
        </Button>
      </Group>
    </Modal>
  )
}
