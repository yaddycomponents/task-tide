import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Anchor,
  Avatar,
  Badge,
  Button,
  Checkbox,
  Group,
  Menu,
  SegmentedControl,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import dayjs from 'dayjs';
import { Link, useLocation, useNavigate } from 'react-router';
import { useOptimisticTaskStatus } from '../../api/useOptimisticTaskStatus';
import { useTasks } from '../../api/useTasks';
import { useUsers } from '../../api/useUsers';
import type { Task, TaskPriority, TaskStatus } from '../../api/types';
import { AppCard } from '../../components/AppCard';
import { DeleteTaskModal } from '../../components/DeleteTaskModal';
import { PriorityBadge, StatusBadge } from '../../components/TaskBadges';
import { TaskFormModal } from '../../components/TaskFormModal';
import { useDebounce } from '../../hooks/useDebounce';
import { useTaskFilters } from '../../hooks/useTaskFilters';
import styles from './TasksPage.module.css';

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

function SearchIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  );
}

function isOverdue(dueOn: string | null, status: TaskStatus): boolean {
  if (!dueOn || status === 'done') return false;
  return dayjs(dueOn).isBefore(dayjs(), 'day');
}

export function TasksPage({ openNewOnMount = false }: { openNewOnMount?: boolean }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { filters, setStatuses, setPriorities, setUserId, setSearch, clearFilters } =
    useTaskFilters();
  const [newModalOpened, { open: openNewModal, close: closeNewModal }] =
    useDisclosure(openNewOnMount);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  function handleCloseNewModal() {
    closeNewModal();
    if (location.pathname === '/tasks/new') {
      navigate('/tasks', { replace: true });
    }
  }

  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput, 350);
  const prevDebouncedRef = useRef(debouncedSearch);

  useEffect(() => {
    if (prevDebouncedRef.current === debouncedSearch) {
      return;
    }
    prevDebouncedRef.current = debouncedSearch;
    setSearch(debouncedSearch);
  }, [debouncedSearch, setSearch]);

  const tasksQuery = useTasks(filters);
  const usersQuery = useUsers();
  const statusMutation = useOptimisticTaskStatus();

  const pages = tasksQuery.data?.pages ?? [];
  const tasks = pages.flatMap((page) => page.data);
  const totalCount = pages[0]?.meta.total;
  const users = usersQuery.data?.data ?? [];
  const selectedUser = users.find((u) => u.id === filters.userId);

  const statusSegment = filters.statuses.length === 1 ? filters.statuses[0] : 'all';
  const hasActiveFilters =
    filters.statuses.length > 0 ||
    filters.priorities.length > 0 ||
    Boolean(filters.userId) ||
    Boolean(filters.search);

  function togglePriority(priority: TaskPriority) {
    if (filters.priorities.includes(priority)) {
      setPriorities(filters.priorities.filter((p) => p !== priority));
    } else {
      setPriorities([...filters.priorities, priority]);
    }
  }

  return (
    <Stack gap="md">
      <div className={styles.header}>
        <div>
          <Title order={2}>Tasks</Title>
          <Text size="sm" c="dimmed">
            Filters are saved in the URL, so you can share this view.
          </Text>
        </div>

        <Button onClick={openNewModal}>+ New task</Button>
      </div>

      <AppCard className={styles.mainCard}>
        <div className={styles.toolbar}>
          <SegmentedControl
            value={statusSegment}
            onChange={(value) => {
              setStatuses(value === 'all' ? [] : [value as TaskStatus]);
            }}
            data={[
              { label: 'All', value: 'all' },
              { label: 'To do', value: 'todo' },
              { label: 'In progress', value: 'in_progress' },
              { label: 'Done', value: 'done' },
            ]}
          />

          <div className={styles.filterControls}>
            <TextInput
              aria-label="Search tasks"
              placeholder="Search tasks..."
              leftSection={<SearchIcon />}
              value={searchInput}
              onChange={(event) => setSearchInput(event.currentTarget.value)}
              className={styles.searchInput}
            />

            <Menu closeOnItemClick={false} position="bottom-end">
              <Menu.Target>
                <Button variant="default" leftSection={<FilterIcon />}>
                  {filters.priorities.length > 0
                    ? `Priority (${filters.priorities.length})`
                    : 'Priority'}
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                {PRIORITY_OPTIONS.map((opt) => (
                  <Menu.Item key={opt.value} onClick={() => togglePriority(opt.value)}>
                    <Checkbox
                      label={opt.label}
                      checked={filters.priorities.includes(opt.value)}
                      onChange={() => {}}
                      readOnly
                    />
                  </Menu.Item>
                ))}
                {filters.priorities.length > 0 && (
                  <>
                    <Menu.Divider />
                    <Menu.Item color="red" onClick={() => setPriorities([])}>
                      Clear priority
                    </Menu.Item>
                  </>
                )}
              </Menu.Dropdown>
            </Menu>

            <Menu position="bottom-end">
              <Menu.Target>
                <Button variant="default">
                  {selectedUser ? selectedUser.name : 'Assignee'}
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item onClick={() => setUserId('')}>Anyone</Menu.Item>
                {users.map((user) => (
                  <Menu.Item key={user.id} onClick={() => setUserId(user.id)}>
                    {user.name}
                  </Menu.Item>
                ))}
              </Menu.Dropdown>
            </Menu>

            {hasActiveFilters && (
              <Button
                variant="subtle"
                color="gray"
                onClick={() => {
                  prevDebouncedRef.current = '';
                  setSearchInput('');
                  clearFilters();
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        <div className={styles.urlBar}>
          {location.pathname}
          {location.search}
        </div>

        {tasksQuery.isLoading ? (
          <Stack gap="xs" p="md">
            <Skeleton height={36} />
            <Skeleton height={36} />
            <Skeleton height={36} />
            <Skeleton height={36} />
          </Stack>
        ) : tasksQuery.isError ? (
          <Stack p="md">
            <Alert color="red" title="Could not load tasks">
              <Stack gap="xs" align="flex-start">
                <Text size="sm">
                  {tasksQuery.error instanceof Error
                    ? tasksQuery.error.message
                    : 'Something went wrong while fetching tasks.'}
                </Text>
                <Button size="xs" variant="light" color="red" onClick={() => tasksQuery.refetch()}>
                  Retry
                </Button>
              </Stack>
            </Alert>
          </Stack>
        ) : tasks.length === 0 ? (
          <Stack align="center" py="xl" px="md" gap="xs">
            <Text fw={600}>No tasks found</Text>
            <Text size="sm" c="dimmed">
              {hasActiveFilters
                ? 'Try clearing or adjusting your filters.'
                : 'Create your first task to get started.'}
            </Text>
            {hasActiveFilters ? (
              <Button
                variant="light"
                onClick={() => {
                  prevDebouncedRef.current = '';
                  setSearchInput('');
                  clearFilters();
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button onClick={openNewModal}>+ New task</Button>
            )}
          </Stack>
        ) : (
          <>
            <div className={styles.tableWrap}>
              <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Task</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th>Priority</Table.Th>
                    <Table.Th>Assignee</Table.Th>
                    <Table.Th>Due</Table.Th>
                    <Table.Th />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {tasks.map((task) => {
                    const overdue = isOverdue(task.due_on, task.status);
                    return (
                      <Table.Tr key={task.id}>
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Anchor
                              component={Link}
                              to={`/tasks/${task.id}`}
                              className={styles.titleLink}
                            >
                              {task.title}
                            </Anchor>
                            {task.read_only && (
                              <Badge variant="light" color="gray" size="xs">
                                Sample
                              </Badge>
                            )}
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          {task.read_only ? (
                            <StatusBadge status={task.status} />
                          ) : (
                            <Menu position="bottom-start">
                              <Menu.Target>
                                <UnstyledButton aria-label={`Change status for ${task.title}`}>
                                  <StatusBadge status={task.status} />
                                </UnstyledButton>
                              </Menu.Target>
                              <Menu.Dropdown>
                                <Menu.Label>Move to</Menu.Label>
                                {(['todo', 'in_progress', 'done'] as TaskStatus[]).map((next) => (
                                  <Menu.Item
                                    key={next}
                                    disabled={task.status === next}
                                    onClick={() =>
                                      statusMutation.mutate({ id: task.id, status: next })
                                    }
                                  >
                                    <StatusBadge status={next} />
                                  </Menu.Item>
                                ))}
                              </Menu.Dropdown>
                            </Menu>
                          )}
                        </Table.Td>
                        <Table.Td>
                          <PriorityBadge priority={task.priority} />
                        </Table.Td>
                        <Table.Td>
                          {task.user ? (
                            <Group gap="xs" wrap="nowrap">
                              <Avatar size="sm" radius="xl" color="tide">
                                {task.user.name.slice(0, 2).toUpperCase()}
                              </Avatar>
                              <Text size="sm">{task.user.name}</Text>
                            </Group>
                          ) : (
                            <Group gap="xs" wrap="nowrap">
                              <Avatar size="sm" radius="xl" color="gray">
                                -
                              </Avatar>
                              <Text size="sm" c="dimmed">
                                Unassigned
                              </Text>
                            </Group>
                          )}
                        </Table.Td>
                        <Table.Td>
                          {task.due_on ? (
                            overdue ? (
                              <Text size="sm" fw={600} c="red">
                                Overdue · {dayjs(task.due_on).format('MMM D')}
                              </Text>
                            ) : (
                              <Text size="sm" c="dimmed">
                                {dayjs(task.due_on).format('MMM D')}
                              </Text>
                            )
                          ) : (
                            <Text size="sm" c="dimmed">
                              No due date
                            </Text>
                          )}
                        </Table.Td>
                        <Table.Td className={styles.actionsCell}>
                          {!task.read_only && (
                            <Group gap="sm" justify="flex-end" wrap="nowrap">
                              <Link to={`/tasks/${task.id}/edit`} className={styles.editLink}>
                                Edit
                              </Link>
                              <Button
                                variant="subtle"
                                color="dark"
                                size="compact-xs"
                                onClick={() => setTaskToDelete(task)}
                              >
                                Delete
                              </Button>
                            </Group>
                          )}
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </div>

            <div className={styles.footer}>
              <Text size="xs" c="dimmed">
                {typeof totalCount === 'number'
                  ? `Showing ${tasks.length} of ${totalCount} matching tasks`
                  : `Showing ${tasks.length} tasks`}
              </Text>

              {tasksQuery.hasNextPage && (
                <Button
                  variant="default"
                  size="xs"
                  onClick={() => tasksQuery.fetchNextPage()}
                  loading={tasksQuery.isFetchingNextPage}
                >
                  Load more
                </Button>
              )}
            </div>
          </>
        )}
      </AppCard>

      <TaskFormModal opened={newModalOpened} onClose={handleCloseNewModal} />
      <DeleteTaskModal task={taskToDelete} onClose={() => setTaskToDelete(null)} />
    </Stack>
  );
}
