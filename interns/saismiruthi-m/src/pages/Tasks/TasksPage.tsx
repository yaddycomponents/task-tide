import { useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Checkbox,
  CloseButton,
  Group,
  Modal,
  Popover,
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
import {
  IconAlertCircle,
  IconChecklist,
  IconFilter,
  IconLock,
  IconPlus,
  IconRefresh,
  IconSearch,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import dayjs from 'dayjs';
import { Link, useLocation } from 'react-router';
import {
  useDeleteTask,
  useTasks,
  useUpdateTaskStatus,
  useUsers,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '../../api';
import { PriorityBadge, SectionCard, StatusBadge } from '../../components';
import { useDebounce, useTaskFilters } from '../../hooks';
import styles from './TasksPage.module.css';

const STATUS_OPTIONS = [
  { label: 'All', value: 'all' },
  { label: 'To do', value: 'todo' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
];

const TASK_STATUS_OPTIONS: { label: string; value: TaskStatus }[] = [
  { label: 'To do', value: 'todo' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
];
const PRIORITY_OPTIONS: { label: string; value: TaskPriority }[] = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Urgent', value: 'urgent' },
];

function isTaskOverdue(task: Task): boolean {
  if (task.status === 'done' || !task.due_on) {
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
  const { pathname, search: locationSearch } = useLocation();
  const tasksUrl = `${pathname}${locationSearch}`;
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
    clearFilters,
  } = useTaskFilters();

  const [searchDraft, setSearchDraft] = useState({ source: search, value: search });
  const searchInput = searchDraft.source === search ? searchDraft.value : search;
  const debouncedSearch = useDebounce(searchInput, 300);

  useEffect(() => {
    if (
      searchDraft.source === search &&
      debouncedSearch === searchInput &&
      debouncedSearch !== search
    ) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, search, searchDraft.source, searchInput, setSearch]);

  const tasksQuery = useTasks({
    status,
    priority,
    userId,
    search,
    sort,
  });

  const usersQuery = useUsers();
  const statusUpdate = useUpdateTaskStatus();
  const deleteTaskMutation = useDeleteTask();
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const tasks = tasksQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const totalCount = tasksQuery.data?.pages[0]?.meta.total;
  const overdueCount = tasks.filter(isTaskOverdue).length;
  const hasActiveFilters =
    status.length > 0 ||
    priority.length > 0 ||
    userId !== null ||
    search.length > 0 ||
    sort !== '-created_at';

  const statusSegmentValue = status.length === 1 ? status[0] : 'all';

  const userOptions =
    usersQuery.data?.map((user) => ({
      value: String(user.id),
      label: user.name,
    })) ?? [];

  function handleClearAll() {
    clearFilters();
  }

  async function handleConfirmDelete() {
    if (!taskToDelete || taskToDelete.read_only) {
      return;
    }

    try {
      await deleteTaskMutation.mutateAsync(taskToDelete.id);
      notifications.show({
        color: 'teal',
        title: 'Task deleted',
        message: `“${taskToDelete.title}” was deleted.`,
      });
      setTaskToDelete(null);
    } catch (error) {
      notifications.show({
        color: 'red',
        title: 'Could not delete task',
        message: error instanceof Error ? error.message : 'Please try again.',
      });
    }
  }

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-start" wrap="wrap" gap="sm">
        <Box>
          <Group gap="sm" align="center" wrap="nowrap" className={styles.headingRow}>
            <Title order={1} size="h2">
              Tasks
            </Title>
            <Badge
              color="red"
              variant="light"
              radius="xl"
              size="sm"
              className={styles.overdueBadge}
            >
              OVERDUE: {overdueCount}
            </Badge>
          </Group>
          <Text size="sm" c="dimmed" mt={4}>
            Filters are saved in the URL, so you can share this view.
          </Text>
        </Box>

        <Button component={Link} to="/tasks/new" leftSection={<IconPlus size={16} />}>
          New task
        </Button>
      </Group>

      <SectionCard padding={0} className={styles.tasksCard}>
        <Box className={styles.toolbar}>
          <Group justify="space-between" align="center" wrap="wrap" gap="sm">
            <SegmentedControl
              aria-label="Filter by status"
              value={statusSegmentValue}
              onChange={(value) => {
                setStatus(value === 'all' ? [] : [value as TaskStatus]);
              }}
              data={STATUS_OPTIONS}
              className={styles.statusTabs}
            />
            <Group className={styles.filterControls} gap="xs" wrap="wrap">
              <TextInput
                aria-label="Search tasks"
                placeholder="Search"
                value={searchInput}
                onChange={(event) =>
                  setSearchDraft({ source: search, value: event.currentTarget.value })
                }
                leftSection={<IconSearch size={14} />}
                rightSection={
                  searchInput ? (
                    <CloseButton
                      aria-label="Clear search"
                      onClick={() => {
                        setSearchDraft({ source: search, value: '' });
                        setSearch('');
                      }}
                    />
                  ) : null
                }
              />

              <Popover position="bottom-end" shadow="sm" withinPortal>
                <Popover.Target>
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    leftSection={<IconFilter size={14} />}
                    className={styles.filterButton}
                    aria-label={`Filter by priority${priority.length ? ` (${priority.length} selected)` : ''}`}
                  >
                    Priority{priority.length > 0 ? ` (${priority.length})` : ''}
                  </Button>
                </Popover.Target>
                <Popover.Dropdown>
                  <Checkbox.Group
                    aria-label="Filter tasks by priority"
                    value={priority}
                    onChange={(values) => setPriority(values as TaskPriority[])}
                  >
                    <Stack gap="xs">
                      {PRIORITY_OPTIONS.map((option) => (
                        <Checkbox key={option.value} value={option.value} label={option.label} />
                      ))}
                    </Stack>
                  </Checkbox.Group>
                </Popover.Dropdown>
              </Popover>

              <Select
                aria-label="Filter by assignee"
                placeholder="Assignee"
                data={userOptions}
                value={userId}
                onChange={(value) => setUserId(typeof value === 'string' ? value : null)}
                clearable
                searchable
                disabled={usersQuery.isPending}
              />

            </Group>
          </Group>
        </Box>
        <Box className={styles.urlPreview} role="group" aria-label="Current Tasks URL">
          <Text component="code" size="xs" c="dimmed">
            {tasksUrl}
          </Text>
        </Box>
        {tasksQuery.isPending ? (
          <Stack gap="xs" p="md">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} height={42} radius="sm" />
            ))}
          </Stack>
        ) : tasksQuery.isError ? (
          <Box p="md">
            <Alert
              color="red"
              variant="light"
              title="Could not load tasks"
              icon={<IconAlertCircle size={18} />}
            >
              <Stack gap="sm" align="flex-start">
                <Text size="sm">
                  {tasksQuery.error instanceof Error
                    ? tasksQuery.error.message
                    : 'Something went wrong while fetching tasks.'}
                </Text>
                <Button
                  type="button"
                  size="xs"
                  variant="default"
                  leftSection={<IconRefresh size={14} />}
                  onClick={() => tasksQuery.refetch()}
                >
                  Retry
                </Button>
              </Stack>
            </Alert>
          </Box>
        ) : tasks.length === 0 ? (
          <Stack align="center" gap="sm" className={styles.emptyState}>
            <IconChecklist size={32} color="var(--mantine-color-dimmed)" />
            <Text fw={600} size="sm">
              {hasActiveFilters ? 'No tasks match these filters' : 'No tasks yet'}
            </Text>
            <Text size="sm" c="dimmed">
              {hasActiveFilters
                ? 'Try clearing or adjusting your active filters.'
                : 'Create your first task to start tracking work.'}
            </Text>
            {hasActiveFilters ? (
              <Button type="button" variant="default" size="xs" onClick={handleClearAll}>
                Clear filters
              </Button>
            ) : (
              <Button component={Link} to="/tasks/new" size="xs" leftSection={<IconPlus size={14} />}>
                New task
              </Button>
            )}
          </Stack>
        ) : (
          <>
            <Table.ScrollContainer minWidth={780}>
              <Table highlightOnHover verticalSpacing="xs" horizontalSpacing="md">
                <Table.Thead className={styles.tableHead}>
                  <Table.Tr>
                    <Table.Th>Task</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th>Priority</Table.Th>
                    <Table.Th>Assignee</Table.Th>
                    <Table.Th>Due date</Table.Th>
                    <Table.Th className={styles.actionsHeader}>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {tasks.map((task) => {
                    const overdue = isTaskOverdue(task);

                    return (
                      <Table.Tr key={task.id}>
                        <Table.Td className={styles.taskTitleCell}>
                          <Group gap="xs" wrap="nowrap">
                            <Link to={`/tasks/${task.id}`} className={styles.taskLink}>
                              {task.title}
                            </Link>
                            {task.read_only && (
                              <Tooltip label="Sample task (read-only)">
                                <IconLock
                                  size={14}
                                  aria-label="Read-only sample task"
                                  className={styles.lockIcon}
                                />
                              </Tooltip>
                            )}
                          </Group>
                        </Table.Td>

                        <Table.Td>
                          {task.read_only ? (
                            <StatusBadge status={task.status} />
                          ) : (
                            <Select
                              aria-label={`Change status for ${task.title}`}
                              data={TASK_STATUS_OPTIONS}
                              value={task.status}
                              onChange={(value) => {
                                if (value === 'todo' || value === 'in_progress' || value === 'done') {
                                  statusUpdate.mutate(
                                    { id: task.id, status: value },
                                    {
                                      onError: (error) => {
                                        notifications.show({
                                          color: 'red',
                                          title: 'Status update failed',
                                          message: error instanceof Error
                                            ? error.message
                                            : 'The status could not be saved. Please try again.',
                                          icon: <IconAlertCircle size={16} />,
                                        });
                                      },
                                    }
                                  );
                                }
                              }}
                              allowDeselect={false}
                              size="xs"
                              disabled={statusUpdate.isPending}
                              className={styles.statusSelect}
                            />
                          )}
                        </Table.Td>

                        <Table.Td>
                          <PriorityBadge priority={task.priority} />
                        </Table.Td>

                        <Table.Td>
                          {task.user ? (
                            <Group gap="xs" wrap="nowrap">
                              <Avatar size={24} radius="xl" color="tide" variant="light">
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
                            <Text size="xs" c={overdue ? 'red.7' : undefined}>
                              {overdue ? 'Overdue · ' : ''}
                              {dayjs(task.due_on).format('MMM D')}
                            </Text>
                          ) : (
                            <Text size="xs" c="dimmed">
                              No due date
                            </Text>
                          )}
                        </Table.Td>

                        <Table.Td className={styles.actionsCell}>
                          {!task.read_only && (
                            <div className={styles.rowActions}>
                              <Link
                                to={`/tasks/${task.id}/edit`}
                                className={`${styles.actionLink} ${styles.editAction}`}
                              >
                                Edit
                              </Link>
                              <button
                                type="button"
                                className={`${styles.actionLink} ${styles.deleteAction}`}
                                onClick={() => setTaskToDelete(task)}
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>

            <Group justify="space-between" className={styles.loadMoreRow}>
              <Text size="xs" c="dimmed">
                {totalCount !== undefined
                  ? `Showing ${tasks.length} of ${totalCount} matching tasks`
                  : `Showing ${tasks.length} loaded tasks`}
              </Text>
              <Group gap="xs">
                {hasActiveFilters && (
                  <Button type="button" variant="subtle" size="xs" onClick={handleClearAll}>
                    Clear filters
                  </Button>
                )}
                {tasksQuery.hasNextPage ? (
                  <Button
                    type="button"
                    variant="default"
                    loading={tasksQuery.isFetchingNextPage}
                    onClick={() => tasksQuery.fetchNextPage()}
                  >
                    Load more
                  </Button>
                ) : (
                  <Text size="xs" c="dimmed">
                    All matching tasks loaded
                  </Text>
                )}
              </Group>
            </Group>
          </>
        )}
      </SectionCard>

      <Modal
        opened={taskToDelete !== null}
        onClose={() => {
          if (!deleteTaskMutation.isPending) {
            setTaskToDelete(null);
          }
        }}
        title="Delete this task?"
        centered
        closeOnClickOutside={!deleteTaskMutation.isPending}
        closeOnEscape={!deleteTaskMutation.isPending}
      >
        <Stack gap="md">
          <Text size="sm">
            This will permanently delete “{taskToDelete?.title}”. This action cannot be undone.
          </Text>
          <Group justify="flex-end">
            <Button
              type="button"
              variant="default"
              onClick={() => setTaskToDelete(null)}
              disabled={deleteTaskMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              color="red"
              loading={deleteTaskMutation.isPending}
              onClick={handleConfirmDelete}
            >
              Delete task
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}




