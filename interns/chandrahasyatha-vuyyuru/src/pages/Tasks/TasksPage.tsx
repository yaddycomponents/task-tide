import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Checkbox,
  Group,
  Modal,
  Menu,
  Popover,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconChevronDown, IconFilter, IconLock, IconPlus, IconSearch, IconTrash } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import dayjs from 'dayjs';
import { Link, useSearchParams } from 'react-router';
import {
  useTasks,
  useUpdateTaskStatus,
  useDeleteTask,
  useUsers,
  type TaskPriority,
  type TaskStatus,
} from '../../api';
import { AppCard, PriorityBadge, StatusBadge } from '../../components';
import { useDebounce, useTaskFilters } from '../../hooks';
import { CreateTaskModal } from './CreateTaskModal';
import styles from './TasksPage.module.css';

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
};

function getNextStatus(status: TaskStatus): TaskStatus | null {
  if (status === 'todo') return 'in_progress';
  if (status === 'in_progress') return 'done';
  return null;
}

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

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
    filters,
    hasActiveFilters,
    setStatus,
    setPriority,
    setUserId,
    setSearch,
    clearFilters,
  } = useTaskFilters();

  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput, 350);
  const [prevUrlSearch, setPrevUrlSearch] = useState(filters.search);

  if (filters.search !== prevUrlSearch) {
    setPrevUrlSearch(filters.search);
    if (filters.search !== debouncedSearch) {
      setSearchInput(filters.search);
    }
  }

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, filters.search, setSearch]);

  const activeFilters = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [filters, debouncedSearch]
  );

  const tasksQuery = useTasks(activeFilters);
  const usersQuery = useUsers();
  const updateStatusMutation = useUpdateTaskStatus();
  const deleteTaskMutation = useDeleteTask();
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

  const tasks = useMemo(
    () => tasksQuery.data?.pages.flatMap((page) => page.data) ?? [],
    [tasksQuery.data]
  );

  const userOptions = useMemo(
    () =>
      (usersQuery.data?.data ?? []).map((user) => ({
        value: user.id,
        label: user.name,
      })),
    [usersQuery.data]
  );
  const [assigneeSearch, setAssigneeSearch] = useState('');
  const visibleUsers = userOptions.filter((user) => user.label.toLowerCase().includes(assigneeSearch.toLowerCase()));

  const todayIso = dayjs().format('YYYY-MM-DD');
  const overdueCount = tasks.filter(
    (task) => task.status !== 'done' && Boolean(task.due_on) && (task.due_on ?? '') < todayIso
  ).length;

  const totalCount = tasksQuery.data?.pages[0]?.meta.total ?? null;

  const [searchParams, setSearchParams] = useSearchParams();
  const [createModalOpened, { open: openCreateModal, close: closeCreateModal }] =
    useDisclosure(false);
  const isNewFromUrl = searchParams.get('new') === '1';

  function handleCloseCreateModal() {
    closeCreateModal();
    if (isNewFromUrl) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete('new');
          return next;
        },
        { replace: true }
      );
    }
  }

  function handleClearFilters() {
    setSearchInput('');
    clearFilters();
  }

  return (
    <Stack gap="md">
      <div className={styles.pageHeader}>
        <Stack gap={2}>
          <Title order={1} className={styles.pageTitle}>
            Tasks
          </Title>
          <Group gap="xs" align="center">
            <Text size="sm" c="dimmed">
              {totalCount !== null ? `${totalCount} tasks` : `${tasks.length} loaded`}
            </Text>
            <Text size="sm" c="dimmed" aria-hidden="true">
              ·
            </Text>
            <Badge color={overdueCount > 0 ? 'red' : 'gray'} variant="light" size="sm">
              {overdueCount} overdue
            </Badge>
          </Group>
        </Stack>

        <Button
          type="button"
          onClick={openCreateModal}
          leftSection={<IconPlus size={16} stroke={1.75} />}
          size="sm"
        >
          New task
        </Button>
      </div>

      <AppCard>
        <Stack gap="md">
          <div className={styles.filterBar}>
            <div className={styles.statusTabs} role="group" aria-label="Filter tasks by status">
              {([
                { label: 'All', value: null },
                { label: 'To do', value: 'todo' },
                { label: 'In progress', value: 'in_progress' },
                { label: 'Done', value: 'done' },
              ] as const).map((item) => (
                <Button key={item.label} size="xs" variant={item.value === null ? (filters.status.length === 0 ? 'light' : 'subtle') : (filters.status.length === 1 && filters.status[0] === item.value ? 'light' : 'subtle')} color="tide" onClick={() => setStatus(item.value ? [item.value] : [])} aria-pressed={item.value === null ? filters.status.length === 0 : filters.status.length === 1 && filters.status[0] === item.value}>
                  {item.label}
                </Button>
              ))}
            </div>
            <div className={styles.trailingFilters}>
              <TextInput
                aria-label="Search tasks"
                placeholder="Search tasks"
                leftSection={<IconSearch size={16} stroke={1.75} />}
                value={searchInput}
                onChange={(event) => setSearchInput(event.currentTarget.value)}
              />
              <Popover position="bottom-end" shadow="sm" withArrow>
                <Popover.Target><Button variant="default" size="xs" leftSection={<IconFilter size={14} />}>Priority{filters.priority.length ? ` (${filters.priority.length})` : ''}</Button></Popover.Target>
                <Popover.Dropdown><Stack gap="xs"><Checkbox.Group value={filters.priority} onChange={(values) => setPriority(values as TaskPriority[])}><Stack gap="xs">{PRIORITY_OPTIONS.map((option) => <Checkbox key={option.value} value={option.value} label={option.label} />)}</Stack></Checkbox.Group><Button size="xs" variant="subtle" onClick={() => setPriority([])}>Clear</Button></Stack></Popover.Dropdown>
              </Popover>
              <Popover position="bottom-end" shadow="sm" withArrow>
                <Popover.Target><Button variant="default" size="xs">Assignee{filters.user_ids.length ? ` (${filters.user_ids.length})` : ''}</Button></Popover.Target>
                <Popover.Dropdown><Stack gap="xs"><TextInput aria-label="Search assignees" placeholder="Search users" value={assigneeSearch} onChange={(event) => setAssigneeSearch(event.currentTarget.value)} />{usersQuery.isError ? <Text size="xs" c="red">Could not load members</Text> : <Checkbox.Group value={filters.user_ids} onChange={setUserId}><Stack gap="xs">{visibleUsers.map((user) => <Checkbox key={user.value} value={user.value} label={user.label} />)}</Stack></Checkbox.Group>}<Button size="xs" variant="subtle" onClick={() => setUserId([])}>Clear</Button></Stack></Popover.Dropdown>
              </Popover>
            </div>
          </div>

          <div className={styles.filterSummary} aria-live="polite">/tasks{searchParams.toString() ? `?${searchParams.toString()}` : ''}</div>

          {hasActiveFilters && (
            <Group justify="flex-end">
              <Button type="button" variant="subtle" size="xs" onClick={handleClearFilters}>
                Clear filters
              </Button>
            </Group>
          )}
        </Stack>
      </AppCard>

      <AppCard>
        {tasksQuery.isPending ? (
          <Stack gap="sm">
            <Skeleton height={36} radius="sm" />
            <Skeleton height={44} radius="sm" />
            <Skeleton height={44} radius="sm" />
            <Skeleton height={44} radius="sm" />
          </Stack>
        ) : tasksQuery.isError ? (
          <Alert
            color="red"
            variant="light"
            icon={<IconAlertCircle size={18} />}
            title="Could not load tasks"
          >
            <Stack gap="sm" align="flex-start">
              <Text size="sm">
                {tasksQuery.error instanceof Error
                  ? tasksQuery.error.message
                  : 'Something went wrong while loading tasks.'}
              </Text>
              <Button type="button" size="xs" variant="default" onClick={() => tasksQuery.refetch()}>
                Retry
              </Button>
            </Stack>
          </Alert>
        ) : tasks.length === 0 ? (
          <Stack gap="xs" align="center" py="xl">
            <Text fw={600} size="sm">
              {hasActiveFilters ? 'No tasks match your filters' : 'No tasks yet'}
            </Text>
            <Text size="sm" c="dimmed">
              {hasActiveFilters
                ? 'Try clearing or changing your search and filter selections.'
                : 'Create your first task to start tracking work.'}
            </Text>
            {hasActiveFilters ? (
              <Button type="button" variant="default" size="xs" mt="xs" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button type="button" onClick={openCreateModal} size="xs" mt="xs">
                New task
              </Button>
            )}
          </Stack>
        ) : (
          <Stack gap={0}>
            <Table.ScrollContainer minWidth={700}>
              <Table className={styles.tasksTable} verticalSpacing={0} highlightOnHover>
                <Table.Thead className={styles.tableHeader}>
                  <Table.Tr>
                    <Table.Th>Task</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th>Priority</Table.Th>
                    <Table.Th>Assignee</Table.Th>
                    <Table.Th>Due date</Table.Th>
                    <Table.Th aria-label="Actions" />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {tasks.map((task) => {
                    const isOverdue =
                      task.status !== 'done' &&
                      Boolean(task.due_on) &&
                      (task.due_on ?? '') < todayIso;

                    return (
                      <Table.Tr key={task.id}>
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Link to={`/tasks/${task.id}`} className={styles.taskLink}>
                              {task.title}
                            </Link>
                            {task.read_only && (
                              <IconLock
                                size={14}
                                stroke={1.75}
                                aria-label="Read-only sample task"
                              />
                            )}
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          {(() => {
                            const nextStatus = task.read_only ? null : getNextStatus(task.status);
                            if (task.read_only) {
                              return <StatusBadge status={task.status} />;
                            }
                            return <Menu position="bottom-start" withinPortal>
                              <Menu.Target>
                                <button type="button" className={styles.statusButton} disabled={!nextStatus} aria-label={nextStatus ? `Change ${task.title} status to ${STATUS_LABELS[nextStatus]}` : `${task.title} is done`}>
                                  <StatusBadge status={task.status} />
                                  <IconChevronDown size={12} aria-hidden="true" />
                                </button>
                              </Menu.Target>
                              {nextStatus && <Menu.Dropdown><Menu.Item onClick={() => updateStatusMutation.mutate({ id: task.id, status: nextStatus })}>{STATUS_LABELS[nextStatus]}</Menu.Item></Menu.Dropdown>}
                            </Menu>;
                          })()}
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
                              <Text size="sm">{task.user.name}</Text>
                            </Group>
                          ) : (
                            <Text size="sm" c="dimmed">
                              Unassigned
                            </Text>
                          )}
                        </Table.Td>
                        <Table.Td>
                          {!task.due_on ? (
                            <Text size="sm" c="dimmed">
                              —
                            </Text>
                          ) : isOverdue ? (
                            <Text size="sm" c="red" fw={500}>
                              Overdue · {dayjs(task.due_on).format('MMM D')}
                            </Text>
                          ) : (
                            <Text size="sm">{dayjs(task.due_on).format('MMM D, YYYY')}</Text>
                          )}
                        </Table.Td>
                        <Table.Td className={styles.actionsCell}>
                          {!task.read_only && (
                            <Group gap="sm" wrap="nowrap" justify="flex-end">
                              <Link className={styles.rowAction} to={`/tasks/${task.id}`}>Edit</Link>
                              <button type="button" className={styles.rowAction} onClick={() => setDeleteTarget({ id: task.id, title: task.title })} aria-label={`Delete ${task.title}`}>
                                <IconTrash size={14} /> Delete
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

            <div className={styles.paginationRow}>
              <Text size="xs" c="dimmed">
                Showing {tasks.length} of {totalCount ?? tasks.length} matching tasks
              </Text>

              {tasksQuery.hasNextPage && (
                <Button
                  type="button"
                  variant="default"
                  size="xs"
                  loading={tasksQuery.isFetchingNextPage}
                  onClick={() => tasksQuery.fetchNextPage()}
                >
                  Load more
                </Button>
              )}
            </div>
          </Stack>
        )}
      </AppCard>

      <CreateTaskModal
        opened={createModalOpened || isNewFromUrl}
        onClose={handleCloseCreateModal}
      />
      <Modal opened={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete task?" centered size="sm">
        <Stack gap="md"><Text size="sm">Delete <strong>{deleteTarget?.title}</strong>? This cannot be undone.</Text><Group justify="flex-end"><Button variant="default" onClick={() => setDeleteTarget(null)}>Cancel</Button><Button color="red" loading={deleteTaskMutation.isPending} onClick={async () => {
          if (!deleteTarget) return;
          try {
            await deleteTaskMutation.mutateAsync(deleteTarget.id);
            notifications.show({ color: 'tide', title: 'Task deleted', message: 'The task has been removed.' });
            setDeleteTarget(null);
          } catch (error) {
            notifications.show({ color: 'red', title: 'Delete failed', message: error instanceof Error ? error.message : 'Could not delete task.' });
          }
        }}>Delete task</Button></Group></Stack>
      </Modal>
    </Stack>
  );
}
