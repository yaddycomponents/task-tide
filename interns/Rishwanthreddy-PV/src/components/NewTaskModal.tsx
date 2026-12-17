import { Modal } from '@mantine/core'
import type { TaskInput } from '../api/types'
import { useCreateTask } from '../api/useTasks'
import { TaskForm } from './TaskForm'

const initialValues: TaskInput = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  due_on: null,
  user_id: null,
}

export function NewTaskModal({ opened, onClose }: { opened: boolean; onClose: () => void }) {
  const create = useCreateTask()

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="New task"
      centered
      size="lg"
      closeOnClickOutside={false}
      closeOnEscape={!create.isPending}
      withCloseButton={!create.isPending}
    >
      {opened && (
        <TaskForm
          mode="create"
          embedded
          initialValues={initialValues}
          onSave={async (values) => {
            await create.mutateAsync(values, { onSuccess: onClose })
          }}
          onCancel={onClose}
        />
      )}
    </Modal>
  )
}
