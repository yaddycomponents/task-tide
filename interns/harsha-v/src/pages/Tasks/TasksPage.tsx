import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Center,
  Checkbox,
  Group,
  Menu,
  Modal,
  Paper,
  Popover,
  SegmentedControl,
  Select,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
  VisuallyHidden,
} from '@mantine/core';
import dayjs from 'dayjs';
import { AlertCircle, ArrowDownWideNarrow, Check, ListFilter, Lock, Plus, Search } from 'lucide-react';
import { Link } from 'react-router';
import {
  ApiError,
  useDeleteTaskMutation,
  useTasksQuery,
  useUpdateTaskStatusMutation,
  useUsersQuery,
  type Task,
  type TaskPriority,
  type TaskSort,
  type TaskStatus,
} from '../../api';
import { PriorityBadge, StatusBadge } from '../../components';
import { useDebounce, useTaskFilters } from '../../hooks';
import { TaskStatusControl } from './TaskStatusControl';
import styles from './TasksPage.module.css';

const STATUS_OPTIONS = [
  { label: 'All', value: '' },
  { label: 'To do', value: 'todo' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
];

const PRIORITY_OPTIONS = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Urgent', value: 'urgent' },
];

const SORT_OPTIONS = [
  { label: 'Newest first', value: '-created_at' },
  { label: 'Oldest first', value: 'created_at' },
  { label: 'Title A–Z', value: 'title' },
  { label: 'Title Z–A', value: '-title' },
];

function isTaskOverdue(task: Task): boolean {
  if (!task.due_on || task.status === 'done') {
    return false;
  }
  return dayjs(task.due_on).isBefore(dayjs(), 'day');
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function TasksPage() {
  const {
    status,
    priority,
    userId,
    search,
    sort,
    setStatus,
    setPriority,
    setUserId,
    setSearch,
    setSort,
    resetFilters,
  } = useTaskFilters();

  const [searchInput, setSearchInput] = useState(search);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [deleteOpened, setDeleteOpened] = useState(false);
  const [prevUrlSearch, setPrevUrlSearch] = useState(search);
  if (search !== prevUrlSearch) {
    setPrevUrlSearch(search);
    setSearchInput(search);
  }

  const debouncedSearch = useDebounce(searchInput, 400);
  const prevDebouncedSearchRef = useRef(debouncedSearch);

  useEffect(() => {
    if (debouncedSearch !== prevDebouncedSearchRef.current) {
      prevDebouncedSearchRef.current = debouncedSearch;
      if (debouncedSearch !== search) {
        setSearch(debouncedSearch);
      }
    }
  }, [debouncedSearch, search, setSearch]);

  const tasksQuery = useTasksQuery({
    status: status ? [status] : undefined,
    priority: priority.length > 0 ? priority : undefined,
    userId,
    search: search || undefined,
    sort,
  });

  const usersQuery = useUsersQuery();
  const deleteMutation = useDeleteTaskMutation();
  const statusMutation = useUpdateTaskStatusMutation();

  const tasks = tasksQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const overdueCount = tasks.filter(isTaskOverdue).length;

  const hasActiveFilters = Boolean(status || priority.length > 0 || userId !== null || search);

  const assigneeOptions = (usersQuery.data?.data ?? []).map((user) => ({
    value: user.id,
    label: user.name,
  }));

  function handleClearFilters() {
    setSearchInput('');
    resetFilters();
  }

  function openDeleteConfirmation(task: Task) {
    deleteMutation.reset();
    setSelectedTask(task);
    setDeleteOpened(true);
  }

  function closeDeleteConfirmation() {
    if (deleteMutation.isPending) return;
    setDeleteOpened(false);
    setSelectedTask(null);
  }

  return (
    <div className={styles.page}>
      <Group justify="space-between" align="center" wrap="wrap" gap="sm">
        <Stack gap={4}>
          <Group gap="sm" align="center" wrap="wrap">
            <Title order={1} className={styles.title}>
              Tasks
            </Title>
            {tasksQuery.data ? (
              <Badge color={overdueCount > 0 ? 'red' : 'gray'} variant="light" radius="xl">
                {overdueCount} overdue
              </Badge>
            ) : null}
          </Group>
          <Text size="sm" c="dimmed">
            Filters are saved in the URL, so you can share this view.
          </Text>
        </Stack>

        <Button component={Link} to="/tasks/new" leftSection={<Plus size={16} />}>
          New task
        </Button>
      </Group>

      <Paper withBorder radius="md" p="sm" shadow="xs">
        <Group className={styles.toolbar} justify="space-between" align="center">
          <SegmentedControl
            value={status}
            onChange={(value) => setStatus(value as TaskStatus | '')}
            data={STATUS_OPTIONS}
            aria-label="Filter by status"
          />

          <Group className={styles.toolbarFilters} justify="flex-end" wrap="wrap" gap="xs">
            <TextInput
              placeholder="Search"
              leftSection={<Search size={16} />}
              value={searchInput}
              onChange={(event) => setSearchInput(event.currentTarget.value)}
              className={styles.searchInput}
              aria-label="Search tasks"
            />

            <Popover position="bottom-end" shadow="md" withArrow>
              <Popover.Target>
                <Button
                  variant="default"
                  leftSection={<ListFilter size={15} />}
                  className={styles.filterButton}
                  aria-label={`Filter by priority${priority.length ? ` (${priority.length})` : ''}`}
                >
                  Priority{priority.length ? ` (${priority.length})` : ''}
                </Button>
              </Popover.Target>
              <Popover.Dropdown>
                <Checkbox.Group value={priority} onChange={(values) => setPriority(values as TaskPriority[])}>
                  <Stack gap="xs">
                    {PRIORITY_OPTIONS.map((option) => (
                      <Checkbox key={option.value} value={option.value} label={option.label} />
                    ))}
                  </Stack>
                </Checkbox.Group>
              </Popover.Dropdown>
            </Popover>

            <Select
              placeholder="Assignee"
              data={assigneeOptions}
              value={userId}
              onChange={(value) => setUserId(value)}
              clearable
              searchable
              disabled={usersQuery.isPending}
              error={usersQuery.isError ? 'Could not load assignees' : undefined}
              className={styles.assigneeSelect}
              aria-label="Filter by assignee"
            />

            <Menu position="bottom-end" shadow="md">
              <Menu.Target>
                <Button variant="default" px="xs" aria-label="Sort tasks" title="Sort tasks">
                  <ArrowDownWideNarrow size={16} />
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                {SORT_OPTIONS.map((option) => (
                  <Menu.Item
                    key={option.value}
                    rightSection={sort === option.value ? <Check size={14} /> : null}
                    onClick={() => setSort(option.value as TaskSort)}
                  >
                    {option.label}
                  </Menu.Item>
                ))}
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </Paper>

      {statusMutation.isError ? (
        <Alert
          color="red"
          variant="light"
          icon={<AlertCircle size={16} />}
          title="Could not update task status"
        >
          {statusMutation.error instanceof ApiError
            ? statusMutation.error.message
            : 'Something went wrong while updating this task.'}
        </Alert>
      ) : null}

      {tasksQuery.isPending ? (
        <Paper withBorder radius="md" p="md" shadow="xs">
          <Stack gap="sm">
            <Skeleton height={36} radius="sm" />
            <Skeleton height={36} radius="sm" />
            <Skeleton height={36} radius="sm" />
            <Skeleton height={36} radius="sm" />
            <Skeleton height={36} radius="sm" />
          </Stack>
        </Paper>
      ) : tasksQuery.isError ? (
        <Alert
          color="red"
          variant="light"
          icon={<AlertCircle size={16} />}
          title="Could not load tasks"
        >
          <Stack gap="sm" align="flex-start">
            <Text size="sm">
              {tasksQuery.error instanceof ApiError
                ? tasksQuery.error.message
                : 'Something went wrong while fetching tasks.'}
            </Text>
            <Button size="xs" variant="default" onClick={() => tasksQuery.refetch()}>
              Retry
            </Button>
          </Stack>
        </Alert>
      ) : tasks.length === 0 ? (
        <Paper withBorder radius="md" p="xl" shadow="xs">
          <Center>
            <Stack gap="xs" align="center">
              <Title order={2} size="h4">
                {hasActiveFilters ? 'No matching tasks' : 'No tasks yet'}
              </Title>
              <Text size="sm" c="dimmed">
                {hasActiveFilters
                  ? 'Try clearing or adjusting your filters.'
                  : 'Create your first task to start tracking work.'}
              </Text>
              {hasActiveFilters ? (
                <Button variant="default" size="xs" onClick={handleClearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button component={Link} to="/tasks/new" size="xs">
                  New task
                </Button>
              )}
            </Stack>
          </Center>
        </Paper>
      ) : (
        <Paper withBorder radius="md" shadow="xs" className={styles.tableCard}>
          <Table.ScrollContainer minWidth={800}>
            <Table verticalSpacing="sm" horizontalSpacing="md" highlightOnHover>
              <Table.Thead className={styles.tableHeader}>
                <Table.Tr>
                  <Table.Th>Task</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Priority</Table.Th>
                  <Table.Th>Assignee</Table.Th>
                  <Table.Th>Due</Table.Th>
                  <Table.Th><VisuallyHidden>Actions</VisuallyHidden></Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {tasks.map((task) => {
                  const overdue = isTaskOverdue(task);

                  return (
                    <Table.Tr key={task.id}>
                      <Table.Td>
                        <Group gap="xs" wrap="nowrap">
                          <Link to={`/tasks/${task.id}`} className={styles.taskLink}>
                            {task.title}
                          </Link>
                          {task.read_only ? (
                            <Lock
                              size={14}
                              className={styles.lockIcon}
                              aria-label="Read-only sample task"
                            />
                          ) : null}
                        </Group>
                      </Table.Td>
                      <Table.Td>
                        {task.read_only ? (
                          <StatusBadge status={task.status} />
                        ) : (
                          <TaskStatusControl
                            taskId={task.id}
                            taskTitle={task.title}
                            status={task.status}
                            disabled={statusMutation.isPending && statusMutation.variables?.taskId === task.id}
                            onChange={(taskId, nextStatus) =>
                              statusMutation.mutate({ taskId, status: nextStatus })
                            }
                          />
                        )}
                      </Table.Td>
                      <Table.Td>
                        <PriorityBadge priority={task.priority} />
                      </Table.Td>
                      <Table.Td>
                        {task.user ? (
                          <Group gap="xs" wrap="nowrap">
                            <Avatar color="tide" radius="xl" size={24}>
                              {getInitials(task.user.name)}
                            </Avatar>
                            <Text size="sm" truncate="end">
                              {task.user.name}
                            </Text>
                          </Group>
                        ) : (
                          <Text size="sm" c="dimmed">
                            Unassigned
                          </Text>
                        )}
                      </Table.Td>
                      <Table.Td>
                        {task.due_on ? (
                          <Text size="sm" c={overdue ? 'red' : undefined}>
                            {overdue ? 'Overdue - ' : ''}{dayjs(task.due_on).format('MMM D')}
                          </Text>
                        ) : (
                          <Text size="sm" c="dimmed">No due date</Text>
                        )}
                      </Table.Td>
                      <Table.Td>
                        {!task.read_only ? (
                          <Group gap="xs" wrap="nowrap">
                            <Button
                              component={Link}
                              to={`/tasks/${task.id}/edit`}
                              variant="transparent"
                              color="tide"
                              size="xs"
                            >
                              Edit
                            </Button>
                            <Button
                              variant="transparent"
                              color="dark"
                              size="xs"
                              onClick={() => openDeleteConfirmation(task)}
                            >
                              Delete
                            </Button>
                          </Group>
                        ) : (
                          <Text size="xs" c="dimmed">Read only</Text>
                        )}
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>

          <div className={styles.tableFooter}>
            {tasksQuery.hasNextPage ? (
              <div className={styles.loadMoreRow}>
                <Button
                  variant="default"
                  onClick={() => tasksQuery.fetchNextPage()}
                  loading={tasksQuery.isFetchingNextPage}
                >
                  Load more
                </Button>
              </div>
            ) : null}
          </div>
        </Paper>
      )}
      <Modal
        opened={deleteOpened}
        onClose={closeDeleteConfirmation}
        title="Delete task?"
        centered
      >
        <Stack gap="md">
          {deleteMutation.isError ? (
            <Alert color="red" variant="light" icon={<AlertCircle size={16} />} title="Could not delete task">
              {deleteMutation.error instanceof ApiError
                ? deleteMutation.error.message
                : 'Something went wrong while deleting this task.'}
            </Alert>
          ) : null}
          <Text size="sm">
            Delete “{selectedTask?.title}”? This action cannot be undone.
          </Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={closeDeleteConfirmation} disabled={deleteMutation.isPending}>
              Cancel
            </Button>
            <Button
              color="red"
              loading={deleteMutation.isPending}
              disabled={!selectedTask || selectedTask.read_only}
              onClick={() => {
                if (!selectedTask || selectedTask.read_only) return;
                deleteMutation.mutate(selectedTask.id, {
                  onSuccess: () => {
                    setDeleteOpened(false);
                    setSelectedTask(null);
                  },
                });
              }}
            >
              Delete task
            </Button>
          </Group>
        </Stack>
      </Modal>
    </div>
  );
}
