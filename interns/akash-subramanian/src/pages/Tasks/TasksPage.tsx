import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import dayjs from 'dayjs';
import {
  Avatar,
  Badge,
  Button,
  Group,
  MultiSelect,
  SegmentedControl,
  Select,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { AlertCircle, Lock, Plus, Search } from 'lucide-react';
import {
  type Task,
  type TaskPriority,
  type TaskSort,
  useTasksInfiniteQuery,
  useUpdateTaskStatusMutation,
  useUsersQuery,
} from '../../api';
import {
  EmptyState,
  ErrorState,
  PriorityBadge,
  SurfaceCard,
  TaskStatusMenu,
} from '../../components';
import { type StatusFilter, useDebounce, useTaskFilters } from '../../hooks';
import styles from './TasksPage.module.css';

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const SORT_OPTIONS = [
  { value: '-created_at', label: 'Newest first' },
  { value: 'created_at', label: 'Oldest first' },
  { value: 'title', label: 'Title A–Z' },
  { value: '-title', label: 'Title Z–A' },
];

function getInitials(name: string | undefined): string {
  if (!name) return '-';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

function isTaskOverdue(task: Task): boolean {
  if (task.status === 'done' || !task.due_on) {
    return false;
  }

  const parsed = dayjs(task.due_on);
  return parsed.isValid() && parsed.isBefore(dayjs().startOf('day'));
}

function formatDueDate(task: Task): { text: string; isOverdue: boolean } {
  if (!task.due_on) {
    return { text: 'No due date', isOverdue: false };
  }

  const parsed = dayjs(task.due_on);
  if (!parsed.isValid()) {
    return { text: task.due_on, isOverdue: false };
  }

  const formatted = parsed.format('MMM D');
  const isOverdue = isTaskOverdue(task);

  return {
    text: isOverdue ? `Overdue · ${formatted}` : formatted,
    isOverdue,
  };
}

export function TasksPage() {
  const location = useLocation();
  const {
    filters,
    hasActiveFilters,
    setStatus,
    setPriorities,
    setAssignee,
    setSearch,
    setSort,
    clearFilters,
  } = useTaskFilters();

  const [searchInput, setSearchInput] = useState(filters.search);
  const [prevFilterSearch, setPrevFilterSearch] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput);

  if (filters.search !== prevFilterSearch) {
    setPrevFilterSearch(filters.search);
    setSearchInput(filters.search);
  }

  useEffect(() => {
    if (
      debouncedSearch === searchInput &&
      debouncedSearch.trim() !== filters.search
    ) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, searchInput, filters.search, setSearch]);

  const queryParams = useMemo(
    () => ({
      statuses: filters.status === 'all' ? undefined : [filters.status],
      priorities:
        filters.priorities.length > 0 ? filters.priorities : undefined,
      userId: filters.assignee,
      search: filters.search || undefined,
      sort: filters.sort,
    }),
    [filters]
  );

  const tasksQuery = useTasksInfiniteQuery(queryParams);
  const usersQuery = useUsersQuery();
  const statusMutation = useUpdateTaskStatusMutation();

  const assigneeOptions = useMemo(() => {
    const users = usersQuery.data?.data ?? [];
    return users.map((user) => ({
      value: user.id,
      label: user.name,
    }));
  }, [usersQuery.data]);

  const tasks = useMemo(() => {
    const pages = tasksQuery.data?.pages ?? [];
    const uniqueById = new Map<string, Task>();
    for (const page of pages) {
      for (const task of page.data) {
        if (!uniqueById.has(task.id)) {
          uniqueById.set(task.id, task);
        }
      }
    }
    return Array.from(uniqueById.values());
  }, [tasksQuery.data]);

  const overdueCount = useMemo(
    () => tasks.filter((task) => isTaskOverdue(task)).length,
    [tasks]
  );

  const totalCount =
    tasksQuery.data?.pages[0]?.meta.total ?? tasks.length;

  const urlPreview = `${location.pathname}${location.search}`;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <Group gap="sm" align="center" wrap="wrap">
            <Title order={1} size="h2">
              Tasks
            </Title>
            {!tasksQuery.isPending && !tasksQuery.isError && (
              <Badge
                variant="light"
                color={overdueCount > 0 ? 'red' : 'gray'}
                radius="sm"
                leftSection={
                  overdueCount > 0 ? (
                    <AlertCircle size={12} aria-hidden="true" />
                  ) : undefined
                }
              >
                {overdueCount} overdue
              </Badge>
            )}
          </Group>
          <Text size="sm" c="dimmed">
            Filters are saved in the URL, so you can share this view.
          </Text>
        </div>

        <Button
          component={Link}
          to="/tasks/new"
          leftSection={<Plus size={16} />}
        >
          New task
        </Button>
      </header>

      <SurfaceCard padding="md">
        <Stack gap="md">
          <div className={styles.controls}>
            <SegmentedControl
              value={filters.status}
              onChange={(value) => setStatus(value as StatusFilter)}
              data={[
                { value: 'all', label: 'All' },
                { value: 'todo', label: 'To do' },
                { value: 'in_progress', label: 'In progress' },
                { value: 'done', label: 'Done' },
              ]}
              aria-label="Filter by status"
            />

            <TextInput
              className={styles.searchInput}
              placeholder="Search tasks..."
              aria-label="Search tasks"
              leftSection={<Search size={14} />}
              value={searchInput}
              onChange={(event) => setSearchInput(event.currentTarget.value)}
            />

            <MultiSelect
              className={styles.filterSelect}
              placeholder="Priority"
              aria-label="Filter by priority"
              data={PRIORITY_OPTIONS}
              value={filters.priorities}
              onChange={(values) => setPriorities(values as TaskPriority[])}
              clearable
            />

            <Select
              className={styles.filterSelect}
              placeholder={usersQuery.isPending ? 'Loading team...' : 'Assignee'}
              aria-label="Filter by assignee"
              data={assigneeOptions}
              value={filters.assignee}
              onChange={(value) => setAssignee(value)}
              nothingFoundMessage={
                usersQuery.isPending ? 'Loading team...' : 'No users available'
              }
              searchable
              clearable
            />

            <Select
              className={styles.filterSelect}
              aria-label="Sort tasks"
              data={SORT_OPTIONS}
              value={filters.sort}
              onChange={(value) => {
                if (value) setSort(value as TaskSort);
              }}
              allowDeselect={false}
            />

            {hasActiveFilters && (
              <Button variant="subtle" color="gray" onClick={clearFilters}>
                Clear
              </Button>
            )}
          </div>

          <div className={styles.urlPreview} aria-label="Current filter URL">
            {urlPreview}
          </div>

          {usersQuery.isError && (
            <ErrorState
              title="Could not load assignees"
              message={
                usersQuery.error instanceof Error
                  ? usersQuery.error.message
                  : 'Team members could not be loaded.'
              }
              onRetry={() => void usersQuery.refetch()}
            />
          )}

          {tasksQuery.isPending ? (
            <Stack gap="xs">
              <Skeleton height={36} radius="sm" />
              <Skeleton height={44} radius="sm" />
              <Skeleton height={44} radius="sm" />
              <Skeleton height={44} radius="sm" />
            </Stack>
          ) : tasksQuery.isError ? (
            <ErrorState
              title="Could not load tasks"
              message={
                tasksQuery.error instanceof Error
                  ? tasksQuery.error.message
                  : 'Something went wrong while loading tasks.'
              }
              onRetry={() => void tasksQuery.refetch()}
            />
          ) : tasks.length === 0 ? (
            <EmptyState
              title="No matching tasks"
              description={
                hasActiveFilters
                  ? 'Try adjusting or clearing your active filters.'
                  : 'Create your first task to get started.'
              }
              action={
                hasActiveFilters ? (
                  <Button variant="default" size="xs" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button
                    component={Link}
                    to="/tasks/new"
                    size="xs"
                    leftSection={<Plus size={14} />}
                  >
                    New task
                  </Button>
                )
              }
            />
          ) : (
            <div className={styles.tableWrapper}>
              <Table verticalSpacing="sm" highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Task</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th>Priority</Table.Th>
                    <Table.Th>Assignee</Table.Th>
                    <Table.Th>Due</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {tasks.map((task) => {
                    const due = formatDueDate(task);
                    const assigneeName = task.user?.name ?? 'Unassigned';

                    return (
                      <Table.Tr key={task.id}>
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Link
                              to={`/tasks/${task.id}`}
                              className={styles.taskLink}
                            >
                              {task.title}
                            </Link>
                            {task.read_only && (
                              <Badge
                                size="xs"
                                variant="outline"
                                color="gray"
                                leftSection={<Lock size={10} aria-hidden="true" />}
                              >
                                Sample
                              </Badge>
                            )}
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <TaskStatusMenu
                            status={task.status}
                            readOnly={task.read_only}
                            onChangeStatus={(nextStatus) => {
                              if (task.read_only) return;
                              statusMutation.mutate({
                                taskId: task.id,
                                status: nextStatus,
                              });
                            }}
                          />
                        </Table.Td>
                        <Table.Td>
                          <PriorityBadge priority={task.priority} />
                        </Table.Td>
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Avatar size="xs" radius="xl" color="tide">
                              {getInitials(task.user?.name)}
                            </Avatar>
                            <Text size="sm" truncate="end">
                              {assigneeName}
                            </Text>
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Text
                            size="sm"
                            c={due.isOverdue ? 'red' : 'dimmed'}
                            fw={due.isOverdue ? 600 : 400}
                            className={styles.dueText}
                          >
                            {due.text}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          {task.read_only ? (
                            <Group gap={4} wrap="nowrap">
                              <Lock size={14} aria-hidden="true" />
                              <Text size="xs" c="dimmed">
                                Read-only
                              </Text>
                            </Group>
                          ) : (
                            <Link
                              to={`/tasks/${task.id}`}
                              className={styles.taskLink}
                            >
                              Open
                            </Link>
                          )}
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </div>
          )}

          {!tasksQuery.isPending && !tasksQuery.isError && tasks.length > 0 && (
            <div className={styles.footer}>
              <Text size="xs" c="dimmed">
                Showing {tasks.length} of {totalCount} matching tasks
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
          )}
        </Stack>
      </SurfaceCard>
    </div>
  );
}
