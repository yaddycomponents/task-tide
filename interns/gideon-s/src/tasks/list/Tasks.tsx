// The /tasks page: reads the filters from the URL, loads matching tasks and shows them in a table.
import { useState } from 'react'
import {
  Button,
  Group,
  Paper,
  SegmentedControl,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
  VisuallyHidden,
} from '@mantine/core'
import { Link, useLocation } from 'react-router'
import type { Task } from '../../api/types'
import { useTasks } from '../../api/useTasks'
import { PlusIcon, SearchIcon } from '../../components/Icons'
import { useDebounce } from '../../hooks/useDebounce'
import { DeleteTaskDialog } from '../shared/DeleteTaskDialog'
import { TaskFilters } from './TaskFilters'
import { TaskRow } from './TaskRow'
import { useTaskFilters } from './useTaskFilters'
import classes from './Tasks.module.css'

const statusOptions = [
  { label: 'All', value: '' },
  { label: 'To do', value: 'todo' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
]

export function Tasks() {
  const { filters, setFilter } = useTaskFilters()
  const location = useLocation()

  // The URL updates on every key press; the request waits until typing pauses
  const debouncedSearch = useDebounce(filters.search, 300)
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
    isPlaceholderData,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useTasks({ ...filters, search: debouncedSearch })

  // Each "Load more" adds a page; the table needs one flat list
  const taskList = data?.pages.flatMap((page) => page.data) ?? []

  // The task waiting for "Are you sure?" (null means the modal is closed)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)

  return (
    <>
      <Group justify="space-between" className={classes.header}>
        <div className={classes.headingText}>
          <Title order={1} className={classes.title}>
            Tasks
          </Title>
          <Text className={classes.subtitle}>
            Filters are saved in the URL, so you can share this view.
          </Text>
        </div>
        {/* A link, not a button: it goes to another page */}
        <Button component={Link} to="/tasks/new" leftSection={<PlusIcon />}>
          New task
        </Button>
      </Group>

      <Paper className={classes.panel} aria-busy={isFetching}>
        <Group justify="space-between" className={classes.toolbar}>
          <SegmentedControl
            aria-label="Filter by status"
            data={statusOptions}
            value={
              statusOptions.some((option) => option.value === filters.status)
                ? filters.status
                : ''
            }
            onChange={(value) => setFilter('status', value)}
            withItemsBorders={false}
            classNames={{
              root: classes.segments,
              indicator: classes.segmentIndicator,
              control: classes.segmentControl,
              label: classes.segmentLabel,
            }}
          />
          <Group gap={12} className={classes.filters}>
            <TextInput
              type="search"
              aria-label="Search tasks"
              placeholder="Search tasks"
              leftSection={<SearchIcon />}
              className={classes.search}
              classNames={{ input: classes.searchInput }}
              value={filters.search}
              onChange={(event) =>
                setFilter('search', event.currentTarget.value, true)
              }
            />
            <TaskFilters
              priority={filters.priority}
              userId={filters.userId}
              onChange={setFilter}
            />
          </Group>
        </Group>

        {/* Shows that the filters live in the URL */}
        <Text className={classes.urlRow}>
          /tasks{location.search.replace(/%2C/gi, ',')}
          {isFetching && !isPending ? ' · Updating…' : ''}
        </Text>

        {isPending && (
          <Stack className={classes.message} aria-label="Loading tasks">
            <Text size="sm" c="dimmed">
              Loading your tasks…
            </Text>
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} height={40} />
            ))}
          </Stack>
        )}
        {isError && (
          <div className={classes.message}>
            <Text size="sm">{error.message}</Text>
            <Button variant="subtle" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        )}
        {data && !isError && taskList.length === 0 && (
          <div className={classes.message}>
            <Text size="sm">
              {hasNextPage
                ? 'No personal tasks on the pages loaded so far. Use Load more to check the next page.'
                : 'No personal tasks match this view. Create a task or change your filters.'}
            </Text>
            <Button component={Link} to="/tasks/new" variant="subtle">
              Create a task
            </Button>
            <Button component={Link} to="/tasks" variant="subtle">
              Clear filters
            </Button>
          </div>
        )}

        {taskList.length > 0 && (
          // On a phone the table scrolls sideways instead of squashing the columns
          <Table.ScrollContainer minWidth={1000} type="native">
            <Table
              horizontalSpacing="lg"
              verticalSpacing="md"
              borderColor="var(--mantine-color-gray-2)"
              className={classes.table}
            >
              <Table.Thead className={classes.tableHead}>
                <Table.Tr>
                  <Table.Th scope="col">Task</Table.Th>
                  <Table.Th scope="col" className={classes.colStatus}>
                    Status
                  </Table.Th>
                  <Table.Th scope="col" className={classes.colPriority}>
                    Priority
                  </Table.Th>
                  <Table.Th scope="col" className={classes.colAssignee}>
                    Assignee
                  </Table.Th>
                  <Table.Th scope="col" className={classes.colDue}>
                    Due
                  </Table.Th>
                  <Table.Th scope="col" className={classes.colActions}>
                    <VisuallyHidden>Actions</VisuallyHidden>
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {taskList.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onDelete={setTaskToDelete}
                  />
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}

        {data && (
          <Group justify="space-between" className={classes.footer}>
            <Text className={classes.footerText}>
              Showing {taskList.length} matching tasks
              {hasNextPage ? ' · More available' : ''}
            </Text>
            {hasNextPage && (
              <Button
                variant="default"
                size="xs"
                onClick={() => fetchNextPage()}
                disabled={
                  isPlaceholderData || (isFetching && !isFetchingNextPage)
                }
                loading={isFetchingNextPage}
              >
                Load more
              </Button>
            )}
          </Group>
        )}
      </Paper>

      <DeleteTaskDialog
        task={taskToDelete}
        onClose={() => setTaskToDelete(null)}
      />
    </>
  )
}
