import { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Group,
  Menu,
  Modal,
  Paper,
  Popover,
  Radio,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { Link, useLocation } from 'react-router';
import {
  ApiError,
  deleteTask,
  isReadOnlyApiError,
  getNextStatuses,
  isFinalTaskStatus,
  TASK_STATUS_LABELS,
  TASK_STATUS_OPTIONS,
  useUsersById,
  useTasksQuery,
  useUpdateTaskStatusMutation,
  type Task,
  type TaskPriority,
} from '../../api';
import { SearchIcon } from '../../components/Sidebar/SidebarIcons';
import { useDebounce, useTaskFilters } from '../../hooks';
import classes from './TasksPage.module.css';

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

function isSampleTask(task: Task) {
  return task.read_only === true;
}

function TaskStatusMenu({
  task,
  mutation,
}: {
  task: Task;
  mutation: ReturnType<typeof useUpdateTaskStatusMutation>;
}) {
  const nextStatuses = getNextStatuses(task.status);
  const pending = mutation.isPending && mutation.variables?.id === task.id;

  if (nextStatuses.length === 0) {
    return (
      <Badge variant="light" color="gray" className={classes.statusBadge}>
        {TASK_STATUS_LABELS[task.status]}
      </Badge>
    );
  }

  return (
    <Menu withinPortal position="bottom-start" closeOnEscape>
      <Menu.Target>
        <button
          type="button"
          className={classes.statusMenuButton}
          aria-label={`Change status of ${task.title}`}
          aria-haspopup="menu"
          disabled={pending}
        >
          <span className={classes.statusBadge}>{TASK_STATUS_LABELS[task.status]}</span>
        </button>
      </Menu.Target>
      <Menu.Dropdown>
        {nextStatuses.map((nextStatus) => (
          <Menu.Item
            key={nextStatus}
            onClick={() => mutation.mutate({
              id: task.id,
              currentStatus: task.status,
              nextStatus,
            })}
          >
            {TASK_STATUS_LABELS[nextStatus]}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 4.2v11.6M4.2 10h11.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 4.5h14l-5.5 6v4.2l-3 1.2v-5.4L3 4.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function Assignee({
  task,
  usersById,
  isLoading,
}: {
  task: Task;
  usersById: Map<string, { id: string; name: string }>;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <Group gap="xs" wrap="nowrap" aria-label="Loading assignee">
        <Skeleton circle height={24} width={24} />
        <Skeleton height={14} width={84} />
      </Group>
    );
  }

  const user = task.user_id ? usersById.get(task.user_id) : undefined;
  const name = task.user_id
    ? user?.name ?? `Member #${task.user_id}`
    : 'Unassigned';

  return (
    <Group gap="xs" wrap="nowrap">
      <span className={classes.assigneeAvatar}>{user ? initials(user.name) : '–'}</span>
      <Text size="sm" className={classes.assigneeName}>{name}</Text>
    </Group>
  );
}

function DueDate({ task }: { task: Task }) {
  if (!task.due_on) return <Text size="sm" className={classes.normalDate}>No due date</Text>;

  const overdue = !isFinalTaskStatus(task.status) && dayjs(task.due_on).isBefore(dayjs(), 'day');
  return overdue ? (
    <Text size="sm" className={classes.overdueDate}>Overdue · {dayjs(task.due_on).format('MMM D')}</Text>
  ) : (
    <Text size="sm" className={classes.normalDate}>{dayjs(task.due_on).format('MMM D')}</Text>
  );
}

function isOverdueTask(task: Task): boolean {
  return Boolean(
    task.due_on
      && !isFinalTaskStatus(task.status)
      && dayjs(task.due_on).isBefore(dayjs(), 'day'),
  );
}

function TaskSearchInput({
  value,
  setFilter,
}: {
  value: string;
  setFilter: (key: 'search', value: string | null) => void;
}) {
  const [searchInput, setSearchInput] = useState(value);
  const debouncedSearch = useDebounce(searchInput, 300);

  useEffect(() => {
    if (debouncedSearch !== value) setFilter('search', debouncedSearch);
  }, [debouncedSearch, value, setFilter]);

  return (
    <TextInput
      aria-label="Search tasks"
      placeholder="Search"
      value={searchInput}
      onChange={(event) => setSearchInput(event.currentTarget.value)}
      leftSection={<SearchIcon width={20} height={20} />}
      leftSectionWidth={40}
      className={classes.searchInput}
    />
  );
}

export function TasksPage() {
  const location = useLocation();
  const queryClient = useQueryClient();
  const { filters, setFilter, setPriorities, setAssignee } = useTaskFilters();
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [assigneePopoverOpened, setAssigneePopoverOpened] = useState(false);
  const [assigneeSearch, setAssigneeSearch] = useState('');
  const statusMutation = useUpdateTaskStatusMutation();

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetching,
    isPlaceholderData,
  } = useTasksQuery({
    status: filters.status,
    priority: filters.priority,
    search: filters.search,
    assignee: filters.assignee,
  });
  const { usersQuery, usersById } = useUsersById();
  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: async () => {
      setTaskToDelete(null);
      await queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
  const tasks = data?.pages.flatMap((page) => page.data) ?? [];
  const total = data?.pages[0]?.meta.total ?? tasks.length;
  const overdueCount = tasks.filter(isOverdueTask).length;
  const urlText = `${location.pathname}${location.search}`;
  const priorityCount = filters.priority.length;
  const assigneeLabel = filters.assignee ? 'Assignee (1)' : 'Assignee';
  const filteredMembers = [...(usersQuery.data ?? [])]
    .sort((first, second) => first.name.localeCompare(second.name))
    .filter((user) => user.name.toLocaleLowerCase().includes(assigneeSearch.trim().toLocaleLowerCase()));
  const unresolvedAssignee = filters.assignee && !usersById.has(filters.assignee)
    ? { id: filters.assignee, name: `Member #${filters.assignee}` }
    : null;
  const showUnresolvedAssignee = unresolvedAssignee
    && unresolvedAssignee.name.toLocaleLowerCase().includes(assigneeSearch.trim().toLocaleLowerCase());

  const togglePriority = (priority: TaskPriority) => {
    setPriorities(
      filters.priority.includes(priority)
        ? filters.priority.filter((item) => item !== priority)
        : [...filters.priority, priority],
    );
  };

  return (
    <Stack className={classes.page}>
      <Group justify="space-between" align="flex-end" wrap="wrap" className={classes.pageHeader}>
        <Stack gap={4}>
          <Title order={1} size="h2" className={classes.pageTitle}>Tasks</Title>
          <Text className={classes.pageSubtitle}>Filters are saved in the URL, so you can share this view.</Text>
          <Text size="sm" c="red" aria-live="polite">
            Overdue tasks: {overdueCount}
          </Text>
        </Stack>
        <Button component={Link} to="/tasks/new" leftSection={<PlusIcon />} className={classes.newTaskButton}>New task</Button>
      </Group>

      <Paper withBorder radius="md" className={classes.card}>
        <div className={classes.toolbar}>
          <div className={classes.statusSegments} role="group" aria-label="Filter tasks by status">
            <button
              type="button"
              className={`${classes.segment} ${!filters.status ? classes.activeSegment : ''}`}
              aria-pressed={!filters.status}
              onClick={() => setFilter('status', null)}
            >All</button>
            {TASK_STATUS_OPTIONS.map((status) => (
              <button
                type="button"
                key={status.value}
                className={`${classes.segment} ${filters.status === status.value ? classes.activeSegment : ''}`}
                aria-pressed={filters.status === status.value}
                onClick={() => setFilter('status', status.value)}
              >{status.label}</button>
            ))}
          </div>

          <div className={classes.toolbarActions}>
            <TaskSearchInput key={filters.search} value={filters.search} setFilter={setFilter} />
            <Popover position="bottom-end" withArrow shadow="md" withinPortal>
              <Popover.Target>
                <Button variant="default" leftSection={<FilterIcon />} className={classes.priorityButton}>
                  Priority{priorityCount ? ` (${priorityCount})` : ''}
                </Button>
              </Popover.Target>
              <Popover.Dropdown className={classes.priorityDropdown}>
                <Stack gap="xs">
                  {PRIORITY_OPTIONS.map((priority) => (
                    <Checkbox
                      key={priority.value}
                      label={priority.label}
                      checked={filters.priority.includes(priority.value)}
                      onChange={() => togglePriority(priority.value)}
                    />
                  ))}
                </Stack>
              </Popover.Dropdown>
            </Popover>
            <Popover
              opened={assigneePopoverOpened}
              onChange={(opened) => {
                setAssigneePopoverOpened(opened);
                if (opened) setAssigneeSearch('');
              }}
              position="bottom-end"
              withArrow
              closeOnClickOutside
              closeOnEscape
              returnFocus
              withinPortal
              zIndex={400}
              shadow="md"
            >
              <Popover.Target>
                <Button
                  variant="default"
                  className={classes.assigneeButton}
                  aria-haspopup="dialog"
                  aria-expanded={assigneePopoverOpened}
                  onClick={() => setAssigneePopoverOpened((opened) => !opened)}
                >
                  {assigneeLabel}
                </Button>
              </Popover.Target>
              <Popover.Dropdown
                className={classes.assigneeDropdown}
                role="dialog"
                aria-label="Filter tasks by assignee"
              >
                <Stack gap="sm">
                  <TextInput
                    aria-label="Search members"
                    placeholder="Search members"
                    value={assigneeSearch}
                    onChange={(event) => setAssigneeSearch(event.currentTarget.value)}
                    leftSection={<SearchIcon width={18} height={18} />}
                    autoFocus
                  />

                  {usersQuery.isPending ? (
                    <Stack gap="sm" className={classes.assigneeMemberList}>
                      {Array.from({ length: 4 }, (_, index) => (
                        <Group key={index} gap="sm" wrap="nowrap">
                          <Skeleton circle height={24} width={24} />
                          <Skeleton height={14} width="70%" />
                        </Group>
                      ))}
                    </Stack>
                  ) : usersQuery.isError ? (
                    <Stack gap="xs" align="flex-start">
                      <Text size="sm" c="dimmed">Could not load members.</Text>
                      <Button size="xs" variant="light" onClick={() => void usersQuery.refetch()}>
                        Retry
                      </Button>
                    </Stack>
                  ) : (
                    <Radio.Group
                      name="task-assignee-filter"
                      aria-label="Choose an assignee"
                      value={filters.assignee ?? ''}
                      onChange={(value) => {
                        setAssignee(value);
                        setAssigneePopoverOpened(false);
                      }}
                    >
                      <Stack gap="xs" className={classes.assigneeMemberList}>
                        {showUnresolvedAssignee && unresolvedAssignee && (
                          <Radio
                            value={unresolvedAssignee.id}
                            label={
                              <Group gap="xs" wrap="nowrap">
                                <span className={classes.assigneeAvatar}>–</span>
                                <span>{unresolvedAssignee.name}</span>
                              </Group>
                            }
                          />
                        )}
                        {filteredMembers.map((user) => (
                          <Radio
                            key={user.id}
                            value={user.id}
                            label={
                              <Group gap="xs" wrap="nowrap">
                                <span className={classes.assigneeAvatar}>{initials(user.name)}</span>
                                <span>{user.name}</span>
                              </Group>
                            }
                          />
                        ))}
                        {!filteredMembers.length && !showUnresolvedAssignee && (
                          <Text size="sm" c="dimmed">No members found</Text>
                        )}
                      </Stack>
                    </Radio.Group>
                  )}

                  <button
                    type="button"
                    className={classes.clearAssignee}
                    disabled={!filters.assignee}
                    onClick={() => {
                      setAssignee(null);
                      setAssigneePopoverOpened(false);
                    }}
                  >
                    Clear
                  </button>
                </Stack>
              </Popover.Dropdown>
            </Popover>
          </div>
        </div>

        <div className={classes.urlStrip}>{urlText}</div>

        {isError ? (
          <Alert color="red" title="Could not load tasks" m="md">
            <Stack gap="xs" align="flex-start">
              <Text size="sm">{error instanceof Error ? error.message : 'Something went wrong.'}</Text>
              <Button size="xs" variant="light" color="red" onClick={() => refetch()}>Retry</Button>
            </Stack>
          </Alert>
        ) : (
          <Table.ScrollContainer type="native" minWidth="100%" className={classes.tableViewport}>
            <Table
              verticalSpacing="md"
              horizontalSpacing={0}
              className={classes.table}
              role="table"
              aria-label="Tasks"
            >
              <colgroup>
                <col className={classes.taskColumn} />
                <col className={classes.statusColumn} />
                <col className={classes.priorityColumn} />
                <col className={classes.assigneeColumn} />
                <col className={classes.dueColumn} />
                <col className={classes.actionsColumn} />
              </colgroup>
              <Table.Thead role="rowgroup">
                <Table.Tr>
                  <Table.Th role="columnheader" id="task-heading" scope="col">Task</Table.Th>
                  <Table.Th role="columnheader" id="status-heading" scope="col">Status</Table.Th>
                  <Table.Th role="columnheader" id="priority-heading" scope="col">Priority</Table.Th>
                  <Table.Th role="columnheader" id="assignee-heading" scope="col">Assignee</Table.Th>
                  <Table.Th role="columnheader" id="due-heading" scope="col">Due</Table.Th>
                  <Table.Th role="columnheader" id="actions-heading" scope="col" aria-label="Actions" />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody role="rowgroup">
                {isLoading ? (
                  Array.from({ length: 6 }, (_, index) => (
                    <Table.Tr key={index} role="row">
                      <Table.Td role="cell" colSpan={6}><Skeleton height={22} /></Table.Td>
                    </Table.Tr>
                  ))
                ) : tasks.length ? (
                  tasks.map((task) => (
                    <Table.Tr key={task.id} role="row" className={classes.taskRow}>
                      <Table.Td role="cell" headers="task-heading" data-label="Task">
                        <Group gap="xs" wrap="nowrap">
                          <Link to={`/tasks/${task.id}`} className={classes.taskLink}>{task.title}</Link>
                          {isSampleTask(task) && <Badge variant="outline" color="gray" className={classes.sampleBadge}>Sample</Badge>}
                        </Group>
                      </Table.Td>
                      <Table.Td role="cell" headers="status-heading" data-label="Status">
                        <TaskStatusMenu task={task} mutation={statusMutation} />
                      </Table.Td>
                      <Table.Td role="cell" headers="priority-heading" data-label="Priority">
                        <Badge
                          variant="light"
                          color={task.priority === 'urgent' ? 'red' : task.priority === 'high' ? 'orange' : task.priority === 'medium' ? 'yellow' : 'gray'}
                          className={`${classes.priorityBadge} ${
                            task.priority === 'urgent'
                              ? classes.urgentBadge
                              : task.priority === 'high'
                                ? classes.highBadge
                                : task.priority === 'medium'
                                  ? classes.mediumBadge
                                  : classes.lowBadge
                          }`}
                        >{task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</Badge>
                      </Table.Td>
                      <Table.Td role="cell" headers="assignee-heading" data-label="Assignee">
                        <Assignee
                          task={task}
                          usersById={usersById}
                          isLoading={usersQuery.isPending}
                        />
                      </Table.Td>
                      <Table.Td role="cell" headers="due-heading" data-label="Due"><DueDate task={task} /></Table.Td>
                      <Table.Td role="cell" headers="actions-heading" data-label="Actions">
                        {task.read_only === false && (
                          <Group gap="xs" wrap="nowrap" className={classes.rowActions}>
                            <Link
                              to={`/tasks/${task.id}/edit`}
                              className={classes.editAction}
                              aria-label={`Edit task: ${task.title}`}
                            >Edit</Link>
                            <button
                              type="button"
                              className={classes.deleteAction}
                              aria-label={`Delete task: ${task.title}`}
                              disabled={deleteMutation.isPending}
                              onClick={() => {
                                deleteMutation.reset();
                                setTaskToDelete(task);
                              }}
                            >Delete</button>
                          </Group>
                        )}
                      </Table.Td>
                    </Table.Tr>
                  ))
                ) : (
                  <Table.Tr role="row">
                    <Table.Td role="cell" colSpan={6}>
                      <Text ta="center" c="dimmed" py="xl">No tasks match these filters.</Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}

        <Group justify="space-between" className={classes.footer}>
          <Text className={classes.footerText}>Showing {tasks.length} of {total} matching tasks</Text>
          {hasNextPage && (
            <Button
              variant="default"
              size="xs"
              className={classes.loadMoreButton}
              disabled={isFetching || isPlaceholderData}
              loading={isFetchingNextPage}
              onClick={() => fetchNextPage()}
            >Load more</Button>
          )}
        </Group>
      </Paper>

      <Modal
        opened={taskToDelete !== null}
        onClose={() => setTaskToDelete(null)}
        title="Delete task?"
        centered
        classNames={{ content: classes.deleteModal, body: classes.deleteModalBody }}
      >
        <Stack gap="md">
          <Text size="sm">This will permanently delete “{taskToDelete?.title}”.</Text>
          {deleteMutation.error && (
            <Alert color="red" title="Could not delete task">
              {deleteMutation.error instanceof ApiError && isReadOnlyApiError(deleteMutation.error)
                ? "This task is read-only and can't be changed."
                : deleteMutation.error instanceof ApiError
                  ? deleteMutation.error.problem?.detail ?? deleteMutation.error.message
                  : deleteMutation.error instanceof Error
                    ? deleteMutation.error.message
                    : 'Something went wrong. Please try again.'}
            </Alert>
          )}
          <Group justify="flex-end">
            <Button
              variant="default"
              disabled={deleteMutation.isPending}
              onClick={() => setTaskToDelete(null)}
            >Cancel</Button>
            <Button
              color="red"
              loading={deleteMutation.isPending}
              disabled={!taskToDelete || deleteMutation.isPending}
              onClick={() => taskToDelete && deleteMutation.mutate(taskToDelete.id)}
            >Delete task</Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
