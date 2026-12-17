import { useEffect, useState } from 'react';
import {
  Avatar,
  Button,
  Group,
  Menu,
  SegmentedControl,
  Select,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
  Tooltip,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconChevronDown, IconLock, IconPlus, IconSearch } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { Link, useNavigate } from 'react-router';
import type { TaskStatus } from '../../api/types';
import { useActiveUsers, useTasksInfinite, useUpdateTaskStatus } from '../../api/useTasks';
import { PriorityBadge, StatusBadge } from '../../components/TaskBadges';
import { useDebounce } from '../../hooks/useDebounce';
import { useTaskFilters } from '../../hooks/useTaskFilters';
import styles from './TasksPage.module.css';

export default function TasksPage() {
  const navigate = useNavigate();
  const { filters, setFilter, clearFilters } = useTaskFilters();
  const [searchInput, setSearchInput] = useState(filters.search ?? '');
  const debouncedSearch = useDebounce(searchInput, 350);

  useEffect(() => {
    if (debouncedSearch !== (filters.search ?? '')) {
      setFilter('search', debouncedSearch);
    }
  }, [debouncedSearch, filters.search, setFilter]);

  const { data: usersPage } = useActiveUsers();
  const statusMutation = useUpdateTaskStatus();
  const usersById = new Map((usersPage?.data ?? []).map((user) => [user.id, user]));
  const assigneeOptions = (usersPage?.data ?? []).map((user) => ({
    value: String(user.id),
    label: user.name,
  }));

  const handleMoveStatus = (id: string, status: TaskStatus) => {
    statusMutation.mutate(
      { id, status },
      {
        onError: (err) => {
          notifications.show({
            title: 'Status update failed',
            message: err instanceof Error ? err.message : 'Could not update task status.',
            color: 'red',
          });
        },
      }
    );
  };

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useTasksInfinite(filters);

  const tasks = data?.pages.flatMap((page) => page.data) ?? [];
  const today = dayjs().startOf('day');

  return (
    <div>
      <div className={styles.header}>
        <Title order={2}>Tasks</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={() => navigate('/tasks/new')}>
          New task
        </Button>
      </div>

      <div className={styles.filters}>
        <SegmentedControl
          value={filters.status ?? ''}
          onChange={(value) => setFilter('status', value)}
          data={[
            { label: 'All', value: '' },
            { label: 'To do', value: 'todo' },
            { label: 'In progress', value: 'in_progress' },
            { label: 'Done', value: 'done' },
          ]}
        />

        <TextInput
          className={styles.searchInput}
          placeholder="Search tasks..."
          leftSection={<IconSearch size={16} />}
          value={searchInput}
          onChange={(event) => setSearchInput(event.currentTarget.value)}
        />

        <Select
          className={styles.selectInput}
          placeholder="Priority"
          clearable
          value={filters.priority || null}
          onChange={(value) => setFilter('priority', value)}
          data={[
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
            { value: 'urgent', label: 'Urgent' },
          ]}
        />

        <Select
          className={styles.selectInput}
          placeholder="Assignee"
          clearable
          searchable
          value={filters.user_id || null}
          onChange={(value) => setFilter('user_id', value)}
          data={assigneeOptions}
        />

        {(filters.status || filters.priority || filters.user_id || filters.search) && (
          <Button
            variant="subtle"
            color="gray"
            size="xs"
            onClick={() => {
              setSearchInput('');
              clearFilters();
            }}
          >
            Clear
          </Button>
        )}
      </div>

      {isLoading ? (
        <Stack gap="xs">
          <Skeleton height={40} />
          <Skeleton height={40} />
          <Skeleton height={40} />
          <Skeleton height={40} />
        </Stack>
      ) : isError ? (
        <Stack align="flex-start" gap="xs" py="md">
          <Text c="red" size="sm">
            {error instanceof Error ? error.message : 'Failed to load tasks.'}
          </Text>
          <Button variant="light" size="xs" onClick={() => refetch()}>
            Retry
          </Button>
        </Stack>
      ) : tasks.length === 0 ? (
        <Stack align="flex-start" gap="xs" py="xl">
          <Text c="dimmed" size="sm">
            No tasks match the current filters.
          </Text>
          <Button size="xs" variant="light" onClick={() => navigate('/tasks/new')}>
            Create a task
          </Button>
        </Stack>
      ) : (
        <>
          <Table.ScrollContainer minWidth={640}>
            <Table highlightOnHover verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Title</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Priority</Table.Th>
                  <Table.Th>Due date</Table.Th>
                  <Table.Th>Assignee</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {tasks.map((task) => {
                  const dueDate = task.due_on ? dayjs(task.due_on) : null;
                  const isOverdue =
                    dueDate !== null && dueDate.isBefore(today) && task.status !== 'done';

                  return (
                    <Table.Tr key={task.id}>
                      <Table.Td>
                        <Group gap="xs" wrap="nowrap">
                          {task.read_only && (
                            <Tooltip label="Read-only sample task">
                              <IconLock size={14} color="var(--mantine-color-dimmed)" />
                            </Tooltip>
                          )}
                          <Link to={`/tasks/${task.id}`} className={styles.titleLink}>
                            {task.title}
                          </Link>
                        </Group>
                      </Table.Td>
                      <Table.Td>
                        <StatusBadge status={task.status} />
                      </Table.Td>
                      <Table.Td>
                        <PriorityBadge priority={task.priority} />
                      </Table.Td>
                      <Table.Td>
                        {dueDate ? (
                          <Text size="sm" c={isOverdue ? 'red' : undefined} fw={isOverdue ? 500 : 400}>
                            {dueDate.format('MMM D, YYYY')}
                            {isOverdue ? ' (Overdue)' : ''}
                          </Text>
                        ) : (
                          <Text size="sm" c="dimmed">
                            —
                          </Text>
                        )}
                      </Table.Td>
                      <Table.Td>
                        {(() => {
                          const assignee =
                            task.user ??
                            (task.user_id ? usersById.get(task.user_id) : undefined);
                          if (assignee) {
                            return (
                              <Group gap="xs" wrap="nowrap">
                                <Avatar size="xs" radius="xl" color="tide">
                                  {assignee.name.slice(0, 2).toUpperCase()}
                                </Avatar>
                                <Text size="sm">{assignee.name}</Text>
                              </Group>
                            );
                          }
                          if (task.user_id) {
                            return <Text size="sm">User #{task.user_id}</Text>;
                          }
                          return (
                            <Text size="sm" c="dimmed">
                              Unassigned
                            </Text>
                          );
                        })()}
                      </Table.Td>
                      <Table.Td>
                        {!task.read_only && (
                          <Menu shadow="md" width={150}>
                            <Menu.Target>
                              <Button
                                variant="subtle"
                                size="xs"
                                rightSection={<IconChevronDown size={14} />}
                              >
                                Move to
                              </Button>
                            </Menu.Target>
                            <Menu.Dropdown>
                              <Menu.Item
                                disabled={task.status === 'todo'}
                                onClick={() => handleMoveStatus(task.id, 'todo')}
                              >
                                To do
                              </Menu.Item>
                              <Menu.Item
                                disabled={task.status === 'in_progress'}
                                onClick={() => handleMoveStatus(task.id, 'in_progress')}
                              >
                                In progress
                              </Menu.Item>
                              <Menu.Item
                                disabled={task.status === 'done'}
                                onClick={() => handleMoveStatus(task.id, 'done')}
                              >
                                Done
                              </Menu.Item>
                            </Menu.Dropdown>
                          </Menu>
                        )}
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>

          {hasNextPage && (
            <div className={styles.loadMoreWrap}>
              <Button
                variant="default"
                loading={isFetchingNextPage}
                onClick={() => fetchNextPage()}
              >
                Load more
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
