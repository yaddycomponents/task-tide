import {
  Anchor,
  Avatar,
  Badge,
  Button,
  Checkbox,
  Group,
  Menu,
  Popover,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
  Tooltip,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  ApiError,
  type Task,
  type TaskPriority,
  type TaskStatus,
  useDeleteTaskMutation,
  useTasksQuery,
  useUpdateTaskStatusMutation,
  useUsersQuery,
} from '../../api';
import {
  DeleteTaskModal,
  PriorityBadge,
  StatusBadge,
  SurfaceCard,
} from '../../components';
import { useDebounce, useTaskFilters } from '../../hooks';
import { formatDueDate, getInitials, isTaskOverdue } from '../../utils/taskUtils';
import styles from './TasksPage.module.css';

const STATUS_OPTIONS: Array<{ label: string; value: TaskStatus | undefined }> = [
  { label: 'All', value: undefined },
  { label: 'To do', value: 'todo' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
];

const PRIORITY_OPTIONS: Array<{ label: string; value: TaskPriority }> = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Urgent', value: 'urgent' },
];

const STATUS_MENU_OPTIONS: TaskStatus[] = ['todo', 'in_progress', 'done'];

function ChevronDownIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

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
      width="13"
      height="13"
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

function LockIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function TasksPage() {
  const location = useLocation();
  const {
    filters,
    setStatus,
    setPriorities,
    setUserId,
    setSearch,
    clearFilters,
  } = useTaskFilters();

  const [searchInput, setSearchInput] = useState(filters.search);
  const [prevFilterSearch, setPrevFilterSearch] = useState(filters.search);
  const [priorityOpen, setPriorityOpen] = useState(false);
  const [assigneeOpen, setAssigneeOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const debouncedSearch = useDebounce(searchInput, 350);

  const deleteMutation = useDeleteTaskMutation();
  const statusMutation = useUpdateTaskStatusMutation();

  async function handleConfirmDelete() {
    if (!taskToDelete) return;
    try {
      await deleteMutation.mutateAsync(taskToDelete.id);
      notifications.show({
        title: 'Task deleted',
        message: `"${taskToDelete.title}" was deleted.`,
        color: 'tide',
      });
      setTaskToDelete(null);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not delete this task. Please try again.';
      notifications.show({
        title: 'Delete failed',
        message,
        color: 'red',
      });
    }
  }

  if (filters.search !== prevFilterSearch) {
    setPrevFilterSearch(filters.search);
    setSearchInput(filters.search);
  }

  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== filters.search) {
      setSearch(trimmed);
    }
  }, [debouncedSearch, filters.search, setSearch]);

  const tasksQuery = useTasksQuery(filters);
  const usersQuery = useUsersQuery();

  const tasks = useMemo(
    () => tasksQuery.data?.pages.flatMap((page) => page.data) ?? [],
    [tasksQuery.data],
  );

  const totalCount = tasksQuery.data?.pages[0]?.meta.total ?? null;

  const overdueCount = useMemo(
    () => tasks.filter((task) => isTaskOverdue(task)).length,
    [tasks],
  );

  const users = useMemo(() => usersQuery.data?.data ?? [], [usersQuery.data]);

  const selectedAssignee = useMemo(
    () => users.find((user) => user.id === filters.userId),
    [users, filters.userId],
  );

  const hasActiveFilters = Boolean(
    filters.status ||
      filters.priorities.length > 0 ||
      filters.userId ||
      filters.search,
  );

  const currentUrlPreview = `${location.pathname}${location.search}`;

  return (
    <Stack gap="lg">
      <div className={styles.headerRow}>
        <Stack gap={2}>
          <Group gap="sm" align="center">
            <Title order={1} size="h2" fw={600}>
              Tasks
            </Title>
            <Badge
              color={overdueCount > 0 ? 'red' : 'gray'}
              variant="light"
              size="sm"
              radius="xl"
            >
              Overdue: {overdueCount}
            </Badge>
          </Group>
          <Text size="sm" c="dimmed">
            Filters are saved in the URL, so you can share this view.
          </Text>
        </Stack>

        <Button
          component={Link}
          to="/tasks/new"
          color="tide"
          size="sm"
          leftSection={<PlusIcon />}
        >
          New task
        </Button>
      </div>

      <SurfaceCard noPadding>
        <div className={styles.toolbar}>
          <div
            role="group"
            aria-label="Filter by status"
            className={styles.statusGroup}
          >
            {STATUS_OPTIONS.map((option) => {
              const isActive = filters.status === option.value;
              return (
                <button
                  key={option.label}
                  type="button"
                  className={styles.statusButton}
                  data-active={isActive ? 'true' : 'false'}
                  aria-pressed={isActive}
                  onClick={() => setStatus(option.value)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className={styles.filterControls}>
            <TextInput
              aria-label="Search tasks"
              placeholder="Search tasks"
              leftSection={<SearchIcon />}
              value={searchInput}
              onChange={(event) => setSearchInput(event.currentTarget.value)}
              size="xs"
              className={styles.searchInput}
            />

            <Popover
              opened={priorityOpen}
              onChange={setPriorityOpen}
              position="bottom-end"
              withArrow
              shadow="sm"
            >
              <Popover.Target>
                <Button
                  variant="default"
                  size="xs"
                  leftSection={<FilterIcon />}
                  onClick={() => setPriorityOpen((open) => !open)}
                >
                  {filters.priorities.length > 0
                    ? `Priority (${filters.priorities.length})`
                    : 'Priority'}
                </Button>
              </Popover.Target>
              <Popover.Dropdown p="sm" w={180}>
                <Stack gap="xs">
                  <Checkbox.Group
                    value={filters.priorities}
                    onChange={(values) => setPriorities(values as TaskPriority[])}
                  >
                    <Stack gap="xs">
                      {PRIORITY_OPTIONS.map((option) => (
                        <Checkbox
                          key={option.value}
                          value={option.value}
                          label={option.label}
                          size="sm"
                          color="tide"
                        />
                      ))}
                    </Stack>
                  </Checkbox.Group>
                  {filters.priorities.length > 0 && (
                    <Button
                      variant="subtle"
                      size="xs"
                      color="gray"
                      onClick={() => {
                        setPriorities([]);
                        setPriorityOpen(false);
                      }}
                    >
                      Clear priority
                    </Button>
                  )}
                </Stack>
              </Popover.Dropdown>
            </Popover>

            <Popover
              opened={assigneeOpen}
              onChange={setAssigneeOpen}
              position="bottom-end"
              withArrow
              shadow="sm"
            >
              <Popover.Target>
                <Button
                  variant="default"
                  size="xs"
                  onClick={() => setAssigneeOpen((open) => !open)}
                >
                  {selectedAssignee ? selectedAssignee.name : 'Assignee'}
                </Button>
              </Popover.Target>
              <Popover.Dropdown p="xs" w={240}>
                {usersQuery.isLoading ? (
                  <Stack gap="xs" p="xs">
                    <Skeleton height={24} radius="sm" />
                    <Skeleton height={24} radius="sm" />
                    <Skeleton height={24} radius="sm" />
                  </Stack>
                ) : usersQuery.isError ? (
                  <Stack gap="xs" p="xs" align="flex-start">
                    <Text size="xs" c="red" fw={500}>
                      Could not load assignees
                    </Text>
                    <Text size="xs" c="dimmed">
                      {usersQuery.error.message}
                    </Text>
                    <Button
                      variant="default"
                      size="xs"
                      onClick={() => void usersQuery.refetch()}
                    >
                      Retry
                    </Button>
                  </Stack>
                ) : (
                  <div
                    className={styles.assigneeDropdown}
                    role="listbox"
                    aria-label="Filter by assignee"
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={!filters.userId}
                      className={styles.assigneeOption}
                      data-active={!filters.userId ? 'true' : 'false'}
                      onClick={() => {
                        setUserId(undefined);
                        setAssigneeOpen(false);
                      }}
                    >
                      All assignees
                    </button>
                    {users.length === 0 ? (
                      <Text size="xs" c="dimmed" px="xs" py="xs">
                        No active assignees found.
                      </Text>
                    ) : (
                      users.map((user) => {
                        const isSelected = filters.userId === user.id;
                        return (
                          <button
                            key={user.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            className={styles.assigneeOption}
                            data-active={isSelected ? 'true' : 'false'}
                            onClick={() => {
                              setUserId(user.id);
                              setAssigneeOpen(false);
                            }}
                          >
                            {user.name}
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </Popover.Dropdown>
            </Popover>

            {hasActiveFilters && (
              <Button
                variant="subtle"
                size="xs"
                color="gray"
                onClick={clearFilters}
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        <div className={styles.urlBar}>
          <Text className={styles.urlText}>{currentUrlPreview}</Text>
        </div>

        {tasksQuery.isLoading ? (
          <Stack gap="sm" className={styles.stateSection}>
            <Skeleton height={28} radius="sm" />
            <Skeleton height={36} radius="sm" />
            <Skeleton height={36} radius="sm" />
            <Skeleton height={36} radius="sm" />
            <Skeleton height={36} radius="sm" />
          </Stack>
        ) : tasksQuery.isError ? (
          <Stack gap="sm" align="flex-start" className={styles.stateSection}>
            <Text fw={600} size="sm" c="red">
              Could not load tasks
            </Text>
            <Text size="sm" c="dimmed">
              {tasksQuery.error.message}
            </Text>
            <Button
              variant="default"
              size="xs"
              onClick={() => void tasksQuery.refetch()}
            >
              Retry
            </Button>
          </Stack>
        ) : tasks.length === 0 ? (
          <Stack gap="sm" align="flex-start" className={styles.stateSection}>
            <Title order={2} size="h4">
              {hasActiveFilters ? 'No matching tasks' : 'No tasks yet'}
            </Title>
            <Text size="sm" c="dimmed">
              {hasActiveFilters
                ? 'Try clearing or adjusting your active filters.'
                : 'Create your first task to get started.'}
            </Text>
            {hasActiveFilters ? (
              <Button variant="default" size="xs" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button component={Link} to="/tasks/new" color="tide" size="xs">
                New task
              </Button>
            )}
          </Stack>
        ) : (
          <>
            <Table.ScrollContainer minWidth={680}>
              <Table verticalSpacing="sm" horizontalSpacing="md" highlightOnHover>
                <Table.Thead className={styles.tableHeader}>
                  <Table.Tr>
                    <Table.Th className={styles.tableHeadCell}>Task</Table.Th>
                    <Table.Th className={styles.tableHeadCell}>Status</Table.Th>
                    <Table.Th className={styles.tableHeadCell}>Priority</Table.Th>
                    <Table.Th className={styles.tableHeadCell}>Assignee</Table.Th>
                    <Table.Th className={styles.tableHeadCell}>Due</Table.Th>
                    <Table.Th className={styles.tableHeadCell}>
                      <span className={styles.srOnly}>Actions</span>
                    </Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {tasks.map((task) => {
                    const overdue = isTaskOverdue(task);
                    return (
                      <Table.Tr key={task.id}>
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Anchor
                              component={Link}
                              to={`/tasks/${task.id}`}
                              className={styles.titleLink}
                              size="sm"
                            >
                              {task.title}
                            </Anchor>
                            {task.read_only && (
                              <Tooltip label="Read-only sample task">
                                <Badge
                                  color="gray"
                                  variant="light"
                                  size="xs"
                                  radius="xl"
                                  leftSection={<LockIcon />}
                                  aria-label="Read-only sample task"
                                >
                                  Sample
                                </Badge>
                              </Tooltip>
                            )}
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          {task.read_only ? (
                            <StatusBadge status={task.status} />
                          ) : (
                            <Menu position="bottom-start" withArrow shadow="sm">
                              <Menu.Target>
                                <button
                                  type="button"
                                  className={styles.statusTrigger}
                                  aria-label={`Change status for ${task.title}`}
                                >
                                  <StatusBadge status={task.status} />
                                  <ChevronDownIcon />
                                </button>
                              </Menu.Target>
                              <Menu.Dropdown>
                                {STATUS_MENU_OPTIONS.map((option) => (
                                  <Menu.Item
                                    key={option}
                                    disabled={option === task.status}
                                    onClick={() =>
                                      statusMutation.mutate({
                                        id: task.id,
                                        status: option,
                                      })
                                    }
                                  >
                                    <StatusBadge status={option} />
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
                              <Avatar
                                size={24}
                                radius="xl"
                                classNames={{ placeholder: styles.assigneeAvatar }}
                              >
                                {getInitials(task.user.name)}
                              </Avatar>
                              <Text size="sm">{task.user.name}</Text>
                            </Group>
                          ) : (
                            <Group gap="xs" wrap="nowrap">
                              <Avatar
                                size={24}
                                radius="xl"
                                classNames={{ placeholder: styles.unassignedAvatar }}
                              >
                                -
                              </Avatar>
                              <Text size="sm" c="dimmed">
                                Unassigned
                              </Text>
                            </Group>
                          )}
                        </Table.Td>
                        <Table.Td>
                          {overdue ? (
                            <Text size="sm" c="red" fw={600}>
                              Overdue · {formatDueDate(task.due_on)}
                            </Text>
                          ) : (
                            <Text size="sm" c={task.due_on ? undefined : 'dimmed'}>
                              {formatDueDate(task.due_on)}
                            </Text>
                          )}
                        </Table.Td>
                        <Table.Td className={styles.actionsCell}>
                          {!task.read_only && (
                            <Group gap="sm" justify="flex-end" wrap="nowrap">
                              <Link
                                to={`/tasks/${task.id}`}
                                className={styles.editAction}
                              >
                                Edit
                              </Link>
                              <button
                                type="button"
                                className={styles.deleteAction}
                                onClick={() => setTaskToDelete(task)}
                              >
                                Delete
                              </button>
                            </Group>
                          )}
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>

            <div className={styles.footerBar}>
              <Text size="xs" c="dimmed">
                {totalCount != null
                  ? `Showing ${tasks.length} of ${totalCount} matching tasks`
                  : `Showing ${tasks.length} matching ${tasks.length === 1 ? 'task' : 'tasks'}`}
              </Text>

              {tasksQuery.hasNextPage && (
                <Button
                  variant="default"
                  size="xs"
                  loading={tasksQuery.isFetchingNextPage}
                  onClick={() => void tasksQuery.fetchNextPage()}
                >
                  Load more
                </Button>
              )}
            </div>
          </>
        )}
      </SurfaceCard>

      <DeleteTaskModal
        task={taskToDelete}
        opened={Boolean(taskToDelete)}
        isDeleting={deleteMutation.isPending}
        onClose={() => {
          if (!deleteMutation.isPending) setTaskToDelete(null);
        }}
        onConfirm={() => void handleConfirmDelete()}
      />
    </Stack>
  );
}

export default TasksPage;
