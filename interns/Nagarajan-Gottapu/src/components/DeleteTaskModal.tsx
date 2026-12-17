import { Button, Group, Modal, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { Task } from '../api/types';
import { useDeleteTask } from '../api/useTaskMutations';

interface DeleteTaskModalProps {
  task: Task | null;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeleteTaskModal({ task, onClose, onDeleted }: DeleteTaskModalProps) {
  const deleteMutation = useDeleteTask();

  async function handleConfirmDelete() {
    if (!task) return;
    try {
      await deleteMutation.mutateAsync(task.id);
      notifications.show({
        color: 'tide',
        title: 'Task deleted',
        message: `"${task.title}" has been deleted.`,
      });
      onClose();
      onDeleted?.();
    } catch (err) {
      notifications.show({
        color: 'red',
        title: 'Could not delete task',
        message: err instanceof Error ? err.message : 'Something went wrong.',
      });
    }
  }

  return (
    <Modal
      opened={Boolean(task)}
      onClose={onClose}
      title="Delete task"
      centered
    >
      <Stack gap="md">
        <Text size="sm">
          Are you sure you want to delete{' '}
          <Text span fw={600}>
            {task?.title}
          </Text>
          ? This action cannot be undone.
        </Text>

        <Group justify="flex-end">
          <Button
            variant="subtle"
            color="gray"
            onClick={onClose}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            color="red"
            onClick={handleConfirmDelete}
            loading={deleteMutation.isPending}
          >
            Delete
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
