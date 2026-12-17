import { Alert, Box, Button, Group, Skeleton, Stack, Text, Title } from '@mantine/core'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { useTasks } from '../api/useTasks'
import { ContentPanel } from '../components/ContentPanel'
import { NewTaskModal } from '../components/NewTaskModal'
import { TaskFiltersBar } from '../components/TaskFiltersBar'
import { TaskTable } from '../components/TaskTable'
import { TasksEmptyState } from '../components/TasksEmptyState'
import { useTaskFilters } from '../hooks/useTaskFilters'
import { getLocalDate, isTaskOverdue } from '../utils/taskDates'
import styles from './TasksPage.module.css'

const SEARCH_DELAY_MS = 400

export default function TasksPage() {
  const { filters, setAssignee, setPriorities, setSearch, setStatus, clearFilters } = useTaskFilters()
  const location = useLocation()
  const searchInput = useRef<HTMLInputElement>(null)
  const query = useTasks(filters)
  const urlSearch = filters.search ?? ''
  const [draft, setDraft] = useState({ value: urlSearch, fromUrl: urlSearch })
  const [newTaskOpened, setNewTaskOpened] = useState(false)
  const openNewTask = () => setNewTaskOpened(true)

  if (draft.fromUrl !== urlSearch) {
    setDraft({ value: urlSearch, fromUrl: urlSearch })
  }

  const search = draft.value.trim()
  useEffect(() => {
    if (search === urlSearch) return

    const timer = window.setTimeout(() => setSearch(search), SEARCH_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [search, urlSearch, setSearch])

  useEffect(() => {
    if (location.hash === '#task-search') searchInput.current?.focus()
  }, [location.hash, location.key])

  const tasks = query.data?.pages.flatMap((page) => page.data) ?? []
  const today = getLocalDate()
  const overdueCount = tasks.filter((task) => isTaskOverdue(task, today)).length
  const filtered = Boolean(filters.status || filters.priorities?.length || filters.assigneeId || filters.search)
  const retry = () => query.isFetchNextPageError ? query.fetchNextPage() : query.refetch()

  return (
    <Stack gap="section">
      <Group justify="space-between" align="flex-end">
        <div>
          <Title order={1}>Tasks</Title>
          {query.data && (
            <Text c="dimmed" size="sm">
              {overdueCount} overdue among {tasks.length} loaded {tasks.length === 1 ? 'task' : 'tasks'}
            </Text>
          )}
        </div>
        <Button onClick={openNewTask} leftSection={<span aria-hidden="true">+</span>}>
          New task
        </Button>
      </Group>
      <ContentPanel>
        <TaskFiltersBar
          filters={filters}
          searchDraft={draft.value}
          searchRef={searchInput}
          onSearchChange={(value) => setDraft({ value, fromUrl: urlSearch })}
          onStatusChange={setStatus}
          onPriorityChange={setPriorities}
          onAssigneeChange={setAssignee}
        />
        {location.search && (
          <Text className={styles.filterUrl} component="p" ff="monospace" size="xs" c="dimmed">
            {location.pathname}{location.search}
          </Text>
        )}
        {query.isError && (
          <Alert color="red" title="Could not load tasks" m="md">
            <Group justify="space-between">
              <Text size="sm">{query.error.message}</Text>
              <Button variant="default" size="xs" onClick={() => void retry()} disabled={query.isFetching}>
                Retry
              </Button>
            </Group>
          </Alert>
        )}
        {query.isPending && (
          <Box p="lg" role="status" aria-label="Loading tasks"><Skeleton height={160} /></Box>
        )}
        {query.isSuccess && tasks.length === 0 && !query.hasNextPage && (
          <TasksEmptyState filtered={filtered} onCreate={openNewTask} onClear={() => {
            setDraft({ value: '', fromUrl: '' })
            clearFilters()
          }} />
        )}
        {tasks.length > 0 && <TaskTable tasks={tasks} today={today} />}
        {(tasks.length > 0 || query.hasNextPage) && (
          <>
            <Group className={styles.tableFooter} justify="space-between">
              <Text c="dimmed" size="sm" role="status">
                {tasks.length === 0 ? 'No editable tasks in the loaded pages.' : `Showing ${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`}
              </Text>
              {query.hasNextPage && (
                <Button
                  size="xs"
                  variant="default"
                  loading={query.isFetchingNextPage}
                  disabled={query.isFetching}
                  onClick={() => void query.fetchNextPage()}
                >
                  Load more
                </Button>
              )}
            </Group>
          </>
        )}
      </ContentPanel>
      <NewTaskModal opened={newTaskOpened} onClose={() => setNewTaskOpened(false)} />
    </Stack>
  )
}
