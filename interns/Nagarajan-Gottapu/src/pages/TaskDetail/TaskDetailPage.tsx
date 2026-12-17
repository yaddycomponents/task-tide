import { useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Divider,
  Group,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import dayjs from 'dayjs';
import { Link, useNavigate, useParams } from 'react-router';
import type { Task } from '../../api/types';
import { useTask } from '../../api/useTaskMutations';
import { AppCard } from '../../components/AppCard';
import { DeleteTaskModal } from '../../components/DeleteTaskModal';
import { PriorityBadge, StatusBadge } from '../../components/TaskBadges';

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const taskQuery = useTask(id);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  if (taskQuery.isLoading) {
    return (
      <AppCard>
        <Stack gap="md">
          <Skeleton height={32} width="55%" />
          <Skeleton height={24} width="30%" />
          <Skeleton height={80} />
        </Stack>
      </AppCard>
    );
  }

  if (taskQuery.isError || !taskQuery.data) {
    return (
      <Alert color="red" title="Could not load task">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">
            {taskQuery.error instanceof Error
              ? taskQuery.error.message
              : 'Task not found.'}
          </Text>
          <Group>
            <Button size="xs" variant="light" color="red" onClick={() => taskQuery.refetch()}>
              Retry
            </Button>
            <Button component={Link} to="/tasks" size="xs" variant="subtle">
              Back to Tasks
            </Button>
          </Group>
        </Stack>
      </Alert>
    );
  }

  const task = taskQuery.data;
  const overdue =
    Boolean(task.due_on) &&
    task.status !== 'done' &&
    dayjs(task.due_on).isBefore(dayjs(), 'day');

  return (
    <Stack gap="md" maw={720}>
      <Group justify="space-between" align="center">
        <Button component={Link} to="/tasks" variant="subtle" color="gray" size="sm">
          ← Back to Tasks
        </Button>

        {!task.read_only && (
          <Group gap="xs">
            <Button component={Link} to={`/tasks/${task.id}/edit`} variant="light">
              Edit
            </Button>
            <Button color="red" variant="light" onClick={() => setTaskToDelete(task)}>
              Delete
            </Button>
          </Group>
        )}
      </Group>

      <AppCard>
        <Stack gap="md">
          <Group justify="space-between" align="flex-start" wrap="wrap">
            <Title order={2}>{task.title}</Title>
            {task.read_only && (
              <Badge variant="light" color="gray">
                Sample · Read-only
              </Badge>
            )}
          </Group>

          <Group gap="xs">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </Group>

          <Divider />

          <div>
            <Text size="xs" c="dimmed" fw={600} tt="uppercase" mb={4}>
              Description
            </Text>
            <Text size="sm" c={task.description ? undefined : 'dimmed'}>
              {task.description || 'No description provided.'}
            </Text>
          </div>

          <Divider />

          <Group gap="xl" wrap="wrap">
            <div>
              <Text size="xs" c="dimmed" fw={600} tt="uppercase" mb={4}>
                Assignee
              </Text>
              {task.user ? (
                <Group gap="xs">
                  <Avatar size="sm" radius="xl" color="tide">
                    {task.user.name.slice(0, 2).toUpperCase()}
                  </Avatar>
                  <Text size="sm">{task.user.name}</Text>
                </Group>
              ) : (
                <Text size="sm" c="dimmed">
                  Unassigned
                </Text>
              )}
            </div>

            <div>
              <Text size="xs" c="dimmed" fw={600} tt="uppercase" mb={4}>
                Due date
              </Text>
              {task.due_on ? (
                <Text size="sm" c={overdue ? 'red' : undefined} fw={overdue ? 600 : 400}>
                  {overdue
                    ? `Overdue · ${dayjs(task.due_on).format('MMM D, YYYY')}`
                    : dayjs(task.due_on).format('MMM D, YYYY')}
                </Text>
              ) : (
                <Text size="sm" c="dimmed">
                  No due date
                </Text>
              )}
            </div>
          </Group>
        </Stack>
      </AppCard>

      <DeleteTaskModal
        task={taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onDeleted={() => navigate('/tasks', { replace: true })}
      />
    </Stack>
  );
}
