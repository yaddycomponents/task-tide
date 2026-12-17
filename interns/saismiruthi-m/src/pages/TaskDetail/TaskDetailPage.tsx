import { useState } from 'react';
import {
  Alert,
  Avatar,
  Button,
  Group,
  Modal,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconLock } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { Link, useNavigate, useParams } from 'react-router';
import { useDeleteTask, useTask } from '../../api';
import { PriorityBadge, SectionCard, StatusBadge } from '../../components';

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const taskQuery = useTask(id);
  const deleteMutation = useDeleteTask();
  const [deleteModalOpen, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const task = taskQuery.data;

  async function handleConfirmDelete() {
    if (!task || task.read_only) {
      return;
    }

    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(task.id);
      closeDeleteModal();
      navigate('/tasks', { replace: true });
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete this task.');
    }
  }

  if (taskQuery.isPending) {
    return (
      <Stack gap="md">
        <Skeleton height={36} width={240} />
        <Skeleton height={220} radius="md" />
      </Stack>
    );
  }

  if (taskQuery.isError || !task) {
    return (
      <Stack gap="md">
        <Title order={1} size="h2">Could not load task</Title>
        <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
          {taskQuery.error instanceof Error ? taskQuery.error.message : 'Please try again.'}
        </Alert>
        <Group>
          <Button type="button" variant="default" onClick={() => taskQuery.refetch()}>
            Retry
          </Button>
          <Button component={Link} to="/tasks" variant="subtle">Back to tasks</Button>
        </Group>
      </Stack>
    );
  }

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-start" wrap="wrap">
        <div>
          <Group gap="xs" align="center">
            <Title order={1} size="h2">{task.title}</Title>
            {task.read_only && <IconLock size={17} aria-label="Read-only sample task" />}
          </Group>
          <Text size="sm" c="dimmed" mt={4}>Task details</Text>
        </div>
        {!task.read_only && (
          <Group gap="xs">
            <Button component={Link} to={`/tasks/${task.id}/edit`} variant="default">
              Edit task
            </Button>
            <Button
              type="button"
              color="red"
              variant="light"
              onClick={() => {
                setDeleteError(null);
                openDeleteModal();
              }}
            >
              Delete task
            </Button>
          </Group>
        )}
      </Group>

      {task.read_only && (
        <Alert color="yellow" variant="light" icon={<IconLock size={18} />}>
          This sample task is read-only and cannot be edited or deleted.
        </Alert>
      )}

      <SectionCard>
        <Stack gap="md">
          <Group gap="sm">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </Group>

          <div>
            <Text size="xs" tt="uppercase" fw={600} c="dimmed">Description</Text>
            <Text mt={4}>{task.description || 'No description provided.'}</Text>
          </div>

          <Group grow align="flex-start">
            <div>
              <Text size="xs" tt="uppercase" fw={600} c="dimmed">Assignee</Text>
              <Group gap="xs" mt={6}>
                {task.user ? (
                  <>
                    <Avatar size={24} radius="xl" color="tide" variant="light">
                      {task.user.name.slice(0, 1).toUpperCase()}
                    </Avatar>
                    <Text size="sm">{task.user.name}</Text>
                  </>
                ) : (
                  <Text size="sm" c="dimmed">Unassigned</Text>
                )}
              </Group>
            </div>
            <div>
              <Text size="xs" tt="uppercase" fw={600} c="dimmed">Due date</Text>
              <Text size="sm" mt={6}>
                {task.due_on ? dayjs(task.due_on).format('MMM D, YYYY') : 'No due date'}
              </Text>
            </div>
          </Group>
        </Stack>
      </SectionCard>

      <Modal
        opened={deleteModalOpen}
        onClose={closeDeleteModal}
        title="Delete this task?"
        centered
        closeOnClickOutside={!deleteMutation.isPending}
        closeOnEscape={!deleteMutation.isPending}
      >
        <Stack gap="md">
          <Text size="sm">
            This will permanently delete “{task.title}”. This action cannot be undone.
          </Text>
          {deleteError && (
            <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
              {deleteError}
            </Alert>
          )}
          <Group justify="flex-end">
            <Button type="button" variant="default" onClick={closeDeleteModal} disabled={deleteMutation.isPending}>
              Cancel
            </Button>
            <Button type="button" color="red" loading={deleteMutation.isPending} onClick={handleConfirmDelete}>
              Delete task
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
