import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  Alert,
  Anchor,
  Avatar,
  Badge,
  Button,
  Group,
  Menu,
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
import { IconAlertCircle, IconChevronDown, IconLock, IconPlus, IconSearch } from '@tabler/icons-react';
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  useMoveTaskStatusMutation,
  useTasksQuery,
  useUsersQuery,
  type TaskPriority,
  type TaskStatus,
} from '../../api';
import { PriorityBadge, StatusBadge, SurfaceCard } from '../../components';
import { useDebounce, useTaskFilters } from '../../hooks';
import { formatDueDate, getInitials, isOverdue } from '../../utils';
import styles from './TasksPage.module.css';

const PRIORITY_OPTIONS = TASK_PRIORITIES.map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export function TasksPage() {
  const location = useLocation();
  const {
    filters,
    status,
    priority,
    assignee,
    search,
    setStatus,
    setPriority,
    setAssignee,
    setSearch,
    resetFilters,
  } = useTaskFilters();

  const [searchInput, setSearchInput] = useState(search);
  const [syncedSearch, setSyncedSearch] = useState(search);
  if (syncedSearch !== search) {
    setSyncedSearch(search);
    setSearchInput(search);
  }

  const debouncedSearch = useDebounce(searchInput, 300);

  useEffect(() => {
    if (debouncedSearch !== search) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, search, setSearch]);

  const tasksQuery = useTasksQuery(filters);
  const usersQuery = useUsersQuery();
  const moveStatusMutation = useMoveTaskStatusMutation();

  const tasks = useMemo(
    () => tasksQuery.data?.pages.flatMap((page) => page.data) ?? [],
    [tasksQuery.data],
  );

  const totalMatching = tasksQuery.data?.pages[0]?.meta.total ?? null;
  const overdueCount = useMemo(() => tasks.filter(isOverdue).length, [tasks]);

  const assigneeOptions = useMemo(
    () =>
      (usersQuery.data?.data ?? []).map((user) => ({
        value: user.id,
        label: user.name,
      })),
    [usersQuery.data],
  );

  const hasActiveFilters = Boolean(status || priority.length > 0 || assignee || search);
  const currentUrl = `${location.pathname}${location.search}`;

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-start" wrap="wrap" gap="sm">
        <Stack gap={2}>
          <Title order={1} size="h2">
            Tasks
          </Title>
          <Text size="sm" c="dimmed">
            Filters are saved in the URL, so you can share this view.
          </Text>
        </Stack>

        <Button
          component={Link}
          to="/tasks/new"
          leftSection={<IconPlus size={16} stroke={2} />}
        >
          New task
        </Button>
      </Group>

      <SurfaceCard p={0}>
        <div className={styles.toolbar}>
          <SegmentedControl
            value={status || 'all'}
            onChange={(value) => setStatus(value === 'all' ? '' : (value as TaskStatus))}
            data={[
              { label: 'All', value: 'all' },
              { label: 'To do', value: 'todo' },
              { label: 'In progress', value: 'in_progress' },
              { label: 'Done', value: 'done' },
            ]}
          />

          <div className={styles.filterGroup}>
            <TextInput
              className={styles.searchInput}
              placeholder="Search tasks"
              aria-label="Search tasks"
              leftSection={<IconSearch size={15} stroke={1.8} />}
              value={searchInput}
              onChange={(event) => setSearchInput(event.currentTarget.value)}
            />

            <MultiSelect
              className={styles.prioritySelect}
              placeholder={priority.length > 0 ? `Priority (${priority.length})` : 'Priority'}
              aria-label="Filter by priority"
              data={PRIORITY_OPTIONS}
              value={priority}
              onChange={(values) => setPriority(values as TaskPriority[])}
              clearable
            />

            <Select
              className={styles.assigneeSelect}
              placeholder="Assignee"
              aria-label="Filter by assignee"
              data={assigneeOptions}
              value={assignee || null}
              onChange={(value) => setAssignee(value ?? '')}
              searchable
              clearable
            />
          </div>
        </div>

        <div className={styles.urlStrip}>
          <Text className={styles.urlText}>{currentUrl}</Text>
          <Badge variant="light" color={overdueCount > 0 ? 'red' : 'gray'} radius="xl">
            {overdueCount} overdue in loaded tasks
          </Badge>
        </div>

        {tasksQuery.isPending ? (
          <Stack p="md" gap="sm">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} height={36} radius="sm" />
            ))}
          </Stack>
        ) : tasksQuery.isError ? (
          <Stack p="lg" gap="sm" align="flex-start">
            <Alert
              color="red"
              variant="light"
              icon={<IconAlertCircle size={16} />}
              title="Could not load tasks"
              w="100%"
            >
              {tasksQuery.error.message}
            </Alert>
            <Button variant="default" onClick={() => tasksQuery.refetch()}>
              Retry
            </Button>
          </Stack>
        ) : tasks.length === 0 ? (
          <Stack p="xl" gap="xs" align="center">
            <Text fw={600} size="sm">
              {hasActiveFilters ? 'No tasks match these filters' : 'No tasks yet'}
            </Text>
            <Text size="xs" c="dimmed">
              {hasActiveFilters
                ? 'Try clearing a filter or changing your search.'
                : 'Create your first task to start tracking work.'}
            </Text>
            {hasActiveFilters ? (
              <Button variant="default" size="xs" mt="xs" onClick={resetFilters}>
                Clear filters
              </Button>
            ) : (
              <Button component={Link} to="/tasks/new" size="xs" mt="xs">
                New task
              </Button>
            )}
          </Stack>
        ) : (
          <>
            <Table.ScrollContainer minWidth={680}>
              <Table verticalSpacing="sm" horizontalSpacing="md" highlightOnHover>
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
                    const overdue = isOverdue(task);
                    const assigneeName = task.user?.name ?? null;

                    return (
                      <Table.Tr key={task.id}>
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Anchor
                              component={Link}
                              to={`/tasks/${task.id}`}
                              className={styles.taskLink}
                              size="sm"
                            >
                              {task.title}
                            </Anchor>
                            {task.read_only && (
                              <Badge
                                variant="light"
                                color="gray"
                                size="xs"
                                radius="xl"
                                leftSection={<IconLock size={10} aria-hidden="true" />}
                              >
                                Sample
                              </Badge>
                            )}
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <StatusBadge status={task.status} />
                        </Table.Td>
                        <Table.Td>
                          <PriorityBadge priority={task.priority} />
                        </Table.Td>
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Avatar
                              size="sm"
                              radius="xl"
                              className={
                                assigneeName ? styles.assigneeAvatar : styles.unassignedAvatar
                              }
                            >
                              {getInitials(assigneeName)}
                            </Avatar>
                            <Text size="sm" c={assigneeName ? undefined : 'dimmed'}>
                              {assigneeName ?? 'Unassigned'}
                            </Text>
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Text
                            size="sm"
                            c={task.due_on ? undefined : 'dimmed'}
                            className={overdue ? styles.overdueText : undefined}
                          >
                            {overdue
                              ? `Overdue · ${formatDueDate(task.due_on)}`
                              : formatDueDate(task.due_on)}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          {!task.read_only && (
                            <Group gap="xs" justify="flex-end" wrap="nowrap">
                              <Menu shadow="sm" width={150} position="bottom-end">
                                <Menu.Target>
                                  <Button
                                    variant="subtle"
                                    size="compact-xs"
                                    rightSection={<IconChevronDown size={12} />}
                                    disabled={
                                      moveStatusMutation.isPending &&
                                      moveStatusMutation.variables?.id === task.id
                                    }
                                  >
                                    Move to
                                  </Button>
                                </Menu.Target>
                                <Menu.Dropdown>
                                  {TASK_STATUSES.map((nextStatus) => (
                                    <Menu.Item
                                      key={nextStatus}
                                      disabled={nextStatus === task.status}
                                      onClick={() =>
                                        moveStatusMutation.mutate({
                                          id: task.id,
                                          status: nextStatus,
                                        })
                                      }
                                    >
                                      {nextStatus === 'todo'
                                        ? 'To do'
                                        : nextStatus === 'in_progress'
                                          ? 'In progress'
                                          : 'Done'}
                                    </Menu.Item>
                                  ))}
                                </Menu.Dropdown>
                              </Menu>
                              <Anchor
                                component={Link}
                                to={`/tasks/${task.id}`}
                                size="sm"
                                fw={500}
                              >
                                Open
                              </Anchor>
                            </Group>
                          )}
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>

            <div className={styles.footer}>
              <Text size="xs" c="dimmed">
                Showing {tasks.length}
                {totalMatching !== null ? ` of ${totalMatching}` : ''} matching tasks
              </Text>
              {tasksQuery.hasNextPage && (
                <Button
                  variant="default"
                  size="xs"
                  loading={tasksQuery.isFetchingNextPage}
                  onClick={() => tasksQuery.fetchNextPage()}
                >
                  Load more
                </Button>
              )}
            </div>
          </>
        )}
      </SurfaceCard>
    </Stack>
  );
}
