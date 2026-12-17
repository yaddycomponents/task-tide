import {
  Alert,
  Avatar,
  Button,
  Checkbox,
  CloseButton,
  Divider,
  Group,
  Loader,
  Menu,
  Modal,
  Popover,
  SegmentedControl,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { getErrorMessage } from '../../api/client.ts'
import { useDeleteTask, useTasks, useUpdateTaskStatus, useUsers } from '../../api/hooks.ts'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '../../api/types.ts'
import { PageState } from '../../components/PageState/PageState.tsx'
import { ContentCard } from '../../components/ContentCard/ContentCard.tsx'
import {
  PriorityBadge,
  SampleBadge,
  StatusBadge,
  priorityLabels,
  statusLabels,
} from '../../components/StatusBadge.tsx'
import { useTaskFilters } from '../../hooks/useTaskFilters.ts'
import { useAuthStore } from '../../store/authStore.ts'
import styles from './TasksPage.module.css'

function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.includes(value as TaskStatus)
}

function dueDateLabel(dueOn: string | null) {
  if (!dueOn) {
    return 'No due date'
  }

  const parsed = new Date(`${dueOn}T00:00:00`)
  const sameYear = parsed.getFullYear() === new Date().getFullYear()

  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: sameYear ? undefined : 'numeric',
  }).format(parsed)
}

function isOverdue(dueOn: string | null, status: TaskStatus) {
  const now = new Date()
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
  return Boolean(dueOn && dueOn < today && status !== 'done')
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return '?'
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="15"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width="15"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

function FilterIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="14"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width="14"
    >
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  )
}

export function TasksPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const token = useAuthStore((state) => state.token)
  const { filters, search, setAssignee, setPriority, setSearch, setStatus } = useTaskFilters()
  const tasksQuery = useTasks(token, filters)
  const usersQuery = useUsers(token)
  const statusMutation = useUpdateTaskStatus(token)
  const deleteTask = useDeleteTask(token)
  const [priorityOpen, setPriorityOpen] = useState(false)
  const [assigneeOpen, setAssigneeOpen] = useState(false)
  const [assigneeSearch, setAssigneeSearch] = useState('')
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)

  const tasks = tasksQuery.data?.pages.flatMap((page) => page.data) ?? []
  const overdueCount = tasks.filter((task) => isOverdue(task.due_on, task.status)).length
  const totalCount = tasksQuery.data?.pages[0]?.meta.total ?? null
  const users = usersQuery.data?.data ?? []

  const filteredAssignees = users.filter((user) =>
    user.name.toLowerCase().includes(assigneeSearch.trim().toLowerCase()),
  )
  const selectedAssignee = users.find((user) => user.id === filters.assignee)

  const statusTabValue =
    filters.status.length === 0 ? 'all' : filters.status.length === 1 ? filters.status[0] : ''

  const statusOptions = [
    { label: 'All', value: 'all' },
    ...TASK_STATUSES.map((status) => ({
      label: statusLabels[status],
      value: status,
    })),
  ]

  function togglePriority(priority: TaskPriority) {
    if (filters.priority.includes(priority)) {
      setPriority(filters.priority.filter((item) => item !== priority))
      return
    }
    setPriority([...filters.priority, priority])
  }

  async function handleConfirmDelete() {
    if (!taskToDelete) {
      return
    }

    try {
      await deleteTask.mutateAsync(taskToDelete.id)
      notifications.show({
        color: 'teal',
        message: 'The task was deleted.',
        title: 'Task deleted',
      })
      setTaskToDelete(null)
    } catch (error) {
      notifications.show({
        color: 'red',
        message: getErrorMessage(error),
        title: 'Task was not deleted',
      })
    }
  }

  const showingLabel =
    totalCount !== null
      ? `Showing ${tasks.length} of ${totalCount} matching task${totalCount === 1 ? '' : 's'}`
      : `Showing ${tasks.length} matching task${tasks.length === 1 ? '' : 's'}`

  return (
    <main className={styles.page}>
      <div className={styles.headingRow}>
        <div>
          <Title className={styles.title} order={1}>
            Tasks
          </Title>
          <Text className={styles.subtitle}>
            Filters are saved in the URL, so this view can be refreshed or shared.
          </Text>
        </div>
        <Button className={styles.newTaskButton} component={Link} radius="md" size="sm" to="/tasks/new">
          + New task
        </Button>
      </div>

      {usersQuery.isError && (
        <Alert color="yellow" mt="md" title="Assignees are unavailable">
          You can still use the other task filters. Retry the page to load assignees again.
        </Alert>
      )}

      <ContentCard
        aria-label={overdueCount > 0 ? `Tasks (${overdueCount} overdue)` : 'Tasks'}
        className={styles.card}
        component="section"
        padding={0}
      >
        <div aria-label="Task filters" className={styles.toolbar}>
          <SegmentedControl
            aria-label="Filter by status"
            classNames={{
              control: styles.statusTabsControl,
              indicator: styles.statusTabsIndicator,
              label: styles.statusTabsLabel,
              root: styles.statusTabsRoot,
            }}
            data={statusOptions}
            onChange={(value) => {
              if (value === 'all') {
                setStatus([])
              } else if (isTaskStatus(value)) {
                setStatus([value])
              }
            }}
            size="sm"
            value={statusTabValue}
          />

          <div className={styles.filterControls}>
            <TextInput
              aria-label="Search tasks"
              classNames={{
                input: styles.searchInput,
                root: styles.searchRoot,
              }}
              leftSection={<SearchIcon />}
              onChange={(event) => setSearch(event.currentTarget.value)}
              placeholder="Search"
              radius="md"
              rightSection={
                search ? (
                  <CloseButton
                    aria-label="Clear search"
                    onClick={() => setSearch('')}
                    size="xs"
                  />
                ) : null
              }
              size="sm"
              value={search}
            />

            <Popover
              onChange={setPriorityOpen}
              opened={priorityOpen}
              position="bottom-end"
              shadow="md"
              width={200}
              withinPortal
            >
              <Popover.Target>
                <Button
                  aria-expanded={priorityOpen}
                  aria-haspopup="dialog"
                  className={styles.filterButton}
                  data-active={filters.priority.length > 0 || undefined}
                  leftSection={<FilterIcon />}
                  onClick={() => setPriorityOpen((opened) => !opened)}
                  radius="md"
                  size="sm"
                  type="button"
                  variant="default"
                >
                  {filters.priority.length > 0 ? `Priority (${filters.priority.length})` : 'Priority'}
                </Button>
              </Popover.Target>
              <Popover.Dropdown p="xs">
                <Stack gap={4}>
                  {TASK_PRIORITIES.map((priority) => (
                    <Checkbox
                      checked={filters.priority.includes(priority)}
                      className={styles.checkboxOption}
                      key={priority}
                      label={priorityLabels[priority]}
                      onChange={() => togglePriority(priority)}
                      size="sm"
                    />
                  ))}
                  {filters.priority.length > 0 && (
                    <>
                      <Divider my={4} />
                      <Button
                        color="gray"
                        onClick={() => setPriority([])}
                        size="xs"
                        type="button"
                        variant="subtle"
                      >
                        Clear priorities
                      </Button>
                    </>
                  )}
                </Stack>
              </Popover.Dropdown>
            </Popover>

            <Popover
              onChange={(opened) => {
                setAssigneeOpen(opened)
                if (!opened) {
                  setAssigneeSearch('')
                }
              }}
              opened={assigneeOpen}
              position="bottom-end"
              shadow="md"
              width={240}
              withinPortal
            >
              <Popover.Target>
                <Button
                  aria-expanded={assigneeOpen}
                  aria-haspopup="dialog"
                  className={styles.filterButton}
                  data-active={Boolean(filters.assignee) || undefined}
                  onClick={() => setAssigneeOpen((opened) => !opened)}
                  radius="md"
                  size="sm"
                  type="button"
                  variant="default"
                >
                  {selectedAssignee ? selectedAssignee.name : 'Assignee'}
                </Button>
              </Popover.Target>
              <Popover.Dropdown p="xs">
                <Stack gap="xs">
                  <TextInput
                    aria-label="Search assignees"
                    onChange={(event) => setAssigneeSearch(event.currentTarget.value)}
                    placeholder={usersQuery.isPending ? 'Loading people…' : 'Search people…'}
                    size="xs"
                    value={assigneeSearch}
                  />
                  <div className={styles.dropdownList}>
                    <Stack gap={2}>
                      <button
                        className={styles.assigneeOption}
                        data-selected={!filters.assignee || undefined}
                        onClick={() => {
                          setAssignee(null)
                          setAssigneeOpen(false)
                        }}
                        type="button"
                      >
                        <span>All assignees</span>
                      </button>
                      {filteredAssignees.map((user) => (
                        <button
                          className={styles.assigneeOption}
                          data-selected={filters.assignee === user.id || undefined}
                          key={user.id}
                          onClick={() => {
                            setAssignee(user.id)
                            setAssigneeOpen(false)
                          }}
                          type="button"
                        >
                          <Group gap="xs" wrap="nowrap">
                            <Avatar className={styles.assigneeAvatar} color="tide" radius="xl" size={20}>
                              {getInitials(user.name)}
                            </Avatar>
                            <span>{user.name}</span>
                          </Group>
                        </button>
                      ))}
                      {!usersQuery.isPending && filteredAssignees.length === 0 && (
                        <Text c="dimmed" px={8} py={6} size="xs">
                          No matching people
                        </Text>
                      )}
                    </Stack>
                  </div>
                </Stack>
              </Popover.Dropdown>
            </Popover>
          </div>
        </div>

        <div aria-label="Current filter URL" className={styles.urlBar}>
          {`${location.pathname}${location.search}`}
        </div>

        {tasksQuery.isPending ? (
          <Stack gap="sm" p="md">
            <Skeleton height={36} />
            <Skeleton height={48} />
            <Skeleton height={48} />
            <Skeleton height={48} />
            <Skeleton height={48} />
          </Stack>
        ) : tasksQuery.isError ? (
          <PageState
            actionLabel="Retry"
            description={getErrorMessage(tasksQuery.error)}
            icon="!"
            onAction={() => void tasksQuery.refetch()}
            title="Tasks could not be loaded"
          />
        ) : tasks.length === 0 ? (
          <PageState
            actionLabel="Create task"
            description="Try changing the filters, or create the first task for this view."
            icon="✓"
            onAction={() => navigate('/tasks/new')}
            title="No tasks found"
          />
        ) : (
          <Table.ScrollContainer minWidth={780} type="native">
            <Table className={styles.table} highlightOnHover>
              <Table.Thead>
                <Table.Tr className={styles.tableHeaderRow}>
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
                  const overdue = isOverdue(task.due_on, task.status)

                  return (
                    <Table.Tr className={styles.tableRow} key={task.id}>
                      <Table.Td className={styles.tableCell}>
                        <div className={styles.taskTitleGroup}>
                          <Link className={styles.taskLink} title={task.title} to={`/tasks/${task.id}`}>
                            {task.title}
                          </Link>
                          {task.read_only && <SampleBadge />}
                        </div>
                      </Table.Td>
                      <Table.Td className={styles.tableCell}>
                        {task.read_only ? (
                          <StatusBadge status={task.status} />
                        ) : (
                          <Menu position="bottom-start" shadow="md" width={160} withinPortal>
                            <Menu.Target>
                              <button
                                aria-label={`Change status for ${task.title}`}
                                className={styles.statusTrigger}
                                disabled={
                                  statusMutation.isPending &&
                                  statusMutation.variables?.id === task.id
                                }
                                type="button"
                              >
                                <StatusBadge status={task.status} />
                              </button>
                            </Menu.Target>
                            <Menu.Dropdown>
                              {TASK_STATUSES.map((status) => (
                                <Menu.Item
                                  key={status}
                                  onClick={() => {
                                    if (status !== task.status) {
                                      statusMutation.mutate({ id: task.id, status })
                                    }
                                  }}
                                >
                                  <Group justify="space-between" wrap="nowrap">
                                    <StatusBadge status={status} />
                                    {status === task.status && (
                                      <Text c="tide.7" fw={600} size="xs">
                                        ✓
                                      </Text>
                                    )}
                                  </Group>
                                </Menu.Item>
                              ))}
                            </Menu.Dropdown>
                          </Menu>
                        )}
                      </Table.Td>
                      <Table.Td className={styles.tableCell}>
                        <PriorityBadge priority={task.priority} />
                      </Table.Td>
                      <Table.Td className={styles.tableCell}>
                        {task.user?.name ? (
                          <Group gap="xs" wrap="nowrap">
                            <Avatar className={styles.assigneeAvatar} color="tide" radius="xl" size={24}>
                              {getInitials(task.user.name)}
                            </Avatar>
                            <Text className={styles.assigneeName}>{task.user.name}</Text>
                          </Group>
                        ) : (
                          <Group gap="xs" wrap="nowrap">
                            <Avatar className={styles.unassignedAvatar} color="gray" radius="xl" size={24}>
                              -
                            </Avatar>
                            <Text className={styles.dueText}>Unassigned</Text>
                          </Group>
                        )}
                      </Table.Td>
                      <Table.Td className={styles.tableCell}>
                        {overdue ? (
                          <Text className={styles.overdueText}>
                            Overdue · {dueDateLabel(task.due_on)}
                          </Text>
                        ) : (
                          <Text className={styles.dueText}>{dueDateLabel(task.due_on)}</Text>
                        )}
                      </Table.Td>
                      <Table.Td className={styles.tableCell}>
                        {!task.read_only && (
                          <Group gap="sm" justify="flex-end" wrap="nowrap">
                            <Link className={styles.editAction} to={`/tasks/${task.id}`}>
                              Edit
                            </Link>
                            <button
                              className={styles.deleteAction}
                              onClick={() => setTaskToDelete(task)}
                              type="button"
                            >
                              Delete
                            </button>
                          </Group>
                        )}
                      </Table.Td>
                    </Table.Tr>
                  )
                })}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}

        {!tasksQuery.isPending && !tasksQuery.isError && tasks.length > 0 && (
          <div className={styles.footer}>
            <Text className={styles.footerCount}>{showingLabel}</Text>
            <Group gap="sm">
              {tasksQuery.isFetching && !tasksQuery.isFetchingNextPage && (
                <Group gap="xs">
                  <Loader size="xs" />
                  <Text c="dimmed" size="xs">
                    Updating…
                  </Text>
                </Group>
              )}
              {tasksQuery.hasNextPage && !tasksQuery.isPlaceholderData && (
                <Button
                  className={styles.loadMoreButton}
                  loading={tasksQuery.isFetchingNextPage}
                  onClick={() => void tasksQuery.fetchNextPage()}
                  radius="md"
                  size="xs"
                  variant="default"
                >
                  Load more
                </Button>
              )}
            </Group>
          </div>
        )}
      </ContentCard>

      <Modal
        centered
        onClose={() => setTaskToDelete(null)}
        opened={Boolean(taskToDelete)}
        title="Delete task"
      >
        <Stack>
          <Text size="sm">
            Delete “{taskToDelete?.title}”? This action cannot be undone.
          </Text>
          <Group justify="flex-end">
            <Button onClick={() => setTaskToDelete(null)} size="sm" variant="default">
              Cancel
            </Button>
            <Button
              color="red"
              loading={deleteTask.isPending}
              onClick={() => void handleConfirmDelete()}
              size="sm"
            >
              Delete task
            </Button>
          </Group>
        </Stack>
      </Modal>
    </main>
  )
}
