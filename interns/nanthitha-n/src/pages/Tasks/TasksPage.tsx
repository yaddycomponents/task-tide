import { useEffect, useState } from 'react';
import {
  Badge,
  Button,
  Paper,
  Select,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Title,
  VisuallyHidden,
} from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { Link, useLocation } from 'react-router';
import {
  getUsers,
  useOptimisticStatusMutation,
  useTasksQuery,
  type Task,
  type TaskStatus,
} from '../../api';
import {
  DeleteTaskModal,
  PriorityBadge,
  QueryErrorAlert,
  SampleBadge,
  StatusBadge,
  StatusSelect,
} from '../../components';
import { useDebounce, useTaskFilters } from '../../hooks';
import classes from './TasksPage.module.css';

const STATUS_TABS: Array<{ value: TaskStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

function isTaskOverdue(task: Task, today: string): boolean {
  return Boolean(task.due_on && task.due_on < today && task.status !== 'done');
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return '-';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDueText(task: Task, overdue: boolean): string {
  if (!task.due_on) return 'No due date';
  const formatted = dayjs(task.due_on).format('MMM D');
  if (overdue) return `Overdue · ${formatted}`;
  if (task.status === 'done') return `Done ${formatted}`;
  return formatted;
}

export function TasksPage() {
  const location = useLocation();
  const { filters, setFilter, clearFilters } = useTaskFilters();
  const [searchInput, setSearchInput] = useState(filters.search);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const debouncedSearch = useDebounce(searchInput, 300);

  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      setFilter('search', debouncedSearch);
    }
  }, [debouncedSearch, filters.search, setFilter]);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useTasksQuery({
    status: filters.status,
    priority: filters.priority,
    userId: filters.assignee,
    search: filters.search || undefined,
  });

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: getUsers,
    staleTime: 5 * 60 * 1000,
  });
  const statusMutation = useOptimisticStatusMutation();

  const users = usersQuery.data?.data ?? [];
  const userNameById = new Map(users.map((user) => [user.id, user.name]));
  const assigneeOptions = users.map((user) => ({
    value: user.id,
    label: user.name,
  }));

  const tasks = data?.pages.flatMap((page) => page.data) ?? [];
  const totalCount = data?.pages[0]?.meta.total ?? null;
  const today = dayjs().format('YYYY-MM-DD');
  const overdueCount = tasks.filter((task) => isTaskOverdue(task, today)).length;
  const hasActiveFilters = Boolean(
    filters.status || filters.priority || filters.assignee || filters.search
  );
  const currentUrlPreview = `${location.pathname}${location.search}`;

  function handleClearFilters() {
    setSearchInput('');
    clearFilters();
  }

  return (
    <section aria-labelledby="tasks-heading">
      <div className={classes.header}>
        <div>
          <div className={classes.titleRow}>
            <Title id="tasks-heading" order={1} size="h2">
              Tasks
            </Title>
            <Badge color={overdueCount > 0 ? 'red' : 'gray'} variant="light" radius="xl">
              {overdueCount} overdue
            </Badge>
          </div>
          <Text size="sm" c="dimmed" mt={2}>
            Filters are saved in the URL, so you can share this view.
          </Text>
        </div>

        <Button component={Link} to="/tasks/new" size="sm">
          + New task
        </Button>
      </div>

      <Paper withBorder radius="md" className={classes.card}>
        <div className={classes.toolbar}>
          <div className={classes.segmentedGroup} role="group" aria-label="Filter by status">
            {STATUS_TABS.map((tab) => {
              const active =
                tab.value === 'all' ? !filters.status : filters.status === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  className={`${classes.segmentButton} ${
                    active ? classes.segmentButtonActive : ''
                  }`}
                  onClick={() =>
                    setFilter('status', tab.value === 'all' ? null : tab.value)
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className={classes.filterControls}>
            <TextInput
              size="xs"
              radius="md"
              placeholder="Search tasks"
              aria-label="Search tasks"
              className={classes.searchInput}
              value={searchInput}
              onChange={(event) => setSearchInput(event.currentTarget.value)}
              leftSection={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              }
            />

            <Select
              size="xs"
              radius="md"
              placeholder="Priority"
              aria-label="Filter by priority"
              className={classes.selectInput}
              data={PRIORITY_OPTIONS}
              value={filters.priority ?? null}
              onChange={(value) => setFilter('priority', value)}
              clearable
            />

            <Select
              size="xs"
              radius="md"
              placeholder="Assignee"
              aria-label="Filter by assignee"
              className={classes.selectInput}
              data={assigneeOptions}
              value={filters.assignee ?? null}
              onChange={(value) => setFilter('assignee', value)}
              searchable
              clearable
            />

            {hasActiveFilters && (
              <Button variant="subtle" color="gray" size="xs" onClick={handleClearFilters}>
                Clear
              </Button>
            )}
          </div>
        </div>

        <div className={classes.urlPreviewBar}>{currentUrlPreview}</div>

        {isLoading ? (
          <Stack gap="sm" className={classes.stateBox}>
            <Skeleton height={44} radius="sm" />
            <Skeleton height={44} radius="sm" />
            <Skeleton height={44} radius="sm" />
            <Skeleton height={44} radius="sm" />
          </Stack>
        ) : isError ? (
          <div className={classes.stateBox}>
            <QueryErrorAlert
              title="Could not load tasks"
              error={error}
              onRetry={() => refetch()}
            />
          </div>
        ) : tasks.length === 0 ? (
          <Stack align="center" gap="xs" className={classes.stateBox}>
            <Text fw={600}>
              {hasActiveFilters ? 'No tasks match your filters' : 'No tasks yet'}
            </Text>
            <Text size="sm" c="dimmed">
              {hasActiveFilters
                ? 'Try clearing or adjusting your search and filter selections.'
                : 'Create your first task to get started.'}
            </Text>
            {hasActiveFilters ? (
              <Button variant="light" size="xs" onClick={handleClearFilters} mt="xs">
                Reset filters
              </Button>
            ) : (
              <Button component={Link} to="/tasks/new" size="xs" mt="xs">
                + New task
              </Button>
            )}
          </Stack>
        ) : (
          <>
            <div className={classes.tableWrap}>
              <table className={classes.table}>
                <thead>
                  <tr>
                    <th scope="col">Task</th>
                    <th scope="col">Status</th>
                    <th scope="col">Priority</th>
                    <th scope="col">Assignee</th>
                    <th scope="col">Due</th>
                    <th scope="col">
                      <VisuallyHidden>Actions</VisuallyHidden>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => {
                    const overdue = isTaskOverdue(task, today);
                    const assigneeName =
                      (task.user_id && userNameById.get(task.user_id)) || 'Unassigned';
                    const initials =
                      assigneeName === 'Unassigned' ? '-' : getInitials(assigneeName);

                    return (
                      <tr key={task.id}>
                        <td>
                          <div className={classes.taskCell}>
                            <Link to={`/tasks/${task.id}`} className={classes.taskTitleLink}>
                              {task.title}
                            </Link>
                            {task.read_only && <SampleBadge />}
                          </div>
                        </td>
                        <td>
                          {task.read_only ? (
                            <StatusBadge status={task.status} />
                          ) : (
                            <StatusSelect
                              value={task.status}
                              taskTitle={task.title}
                              onChange={(nextStatus) =>
                                statusMutation.mutate({
                                  id: task.id,
                                  status: nextStatus,
                                })
                              }
                            />
                          )}
                        </td>
                        <td>
                          <PriorityBadge priority={task.priority} />
                        </td>
                        <td>
                          <div className={classes.assigneeCell}>
                            <span className={classes.assigneeAvatar} aria-hidden="true">
                              {initials}
                            </span>
                            <Text size="sm" c={assigneeName === 'Unassigned' ? 'dimmed' : undefined}>
                              {assigneeName}
                            </Text>
                          </div>
                        </td>
                        <td>
                          <span className={overdue ? classes.dueOverdue : classes.dueNormal}>
                            {formatDueText(task, overdue)}
                          </span>
                        </td>
                        <td>
                          {!task.read_only && (
                            <div className={classes.actionsCell}>
                              <Link to={`/tasks/${task.id}`} className={classes.actionEdit}>
                                Edit
                              </Link>
                              <button
                                type="button"
                                className={classes.actionDelete}
                                onClick={() => setTaskToDelete(task)}
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className={classes.footerBar}>
              <Text size="xs" c="dimmed">
                {totalCount !== null
                  ? `Showing ${tasks.length} of ${totalCount} matching tasks`
                  : `Showing ${tasks.length} matching tasks`}
              </Text>

              {hasNextPage && (
                <Button
                  variant="default"
                  size="xs"
                  onClick={() => fetchNextPage()}
                  loading={isFetchingNextPage}
                >
                  Load more
                </Button>
              )}
            </div>
          </>
        )}
      </Paper>

      <DeleteTaskModal
        task={taskToDelete}
        onClose={() => setTaskToDelete(null)}
      />
    </section>
  );
}
