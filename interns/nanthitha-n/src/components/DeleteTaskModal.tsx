import { useState } from 'react';
import { Alert, Button, Group, Modal, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { getFriendlyErrorMessage, type Task, useDeleteTaskMutation } from '../api';

interface DeleteTaskModalProps {
  task: Task | null;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeleteTaskModal({ task, onClose, onDeleted }: DeleteTaskModalProps) {
  const deleteMutation = useDeleteTaskMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleClose() {
    if (deleteMutation.isPending) return;
    setErrorMessage(null);
    onClose();
  }

  async function handleConfirmDelete() {
    if (!task) return;
    setErrorMessage(null);

    try {
      await deleteMutation.mutateAsync(task.id);
      notifications.show({
        color: 'tide',
        title: 'Task deleted',
        message: `"${task.title}" was deleted.`,
      });
      onClose();
      onDeleted?.();
    } catch (error) {
      setErrorMessage(
        getFriendlyErrorMessage(error, 'Could not delete the task.')
      );
    }
  }

  return (
    <Modal
      opened={Boolean(task)}
      onClose={handleClose}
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

        {errorMessage && (
          <Alert color="red" title="Delete failed">
            {errorMessage}
          </Alert>
        )}

        <Group justify="flex-end" gap="sm">
          <Button
            variant="default"
            onClick={handleClose}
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
