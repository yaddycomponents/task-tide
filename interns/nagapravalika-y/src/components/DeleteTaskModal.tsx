import { Button, Group, Modal, Stack, Text } from '@mantine/core';
import type { Task } from '../api';

interface DeleteTaskModalProps {
  task: Task | null;
  opened: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteTaskModal({
  task,
  opened,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteTaskModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Delete task"
      centered
      size="sm"
    >
      <Stack gap="md">
        <Text size="sm">
          Are you sure you want to delete{' '}
          <Text span fw={600}>
            {task?.title ?? 'this task'}
          </Text>
          ? This action cannot be undone.
        </Text>

        <Group justify="flex-end" gap="sm">
          <Button
            variant="default"
            size="xs"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            color="red"
            size="xs"
            loading={isDeleting}
            onClick={onConfirm}
          >
            Delete
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
