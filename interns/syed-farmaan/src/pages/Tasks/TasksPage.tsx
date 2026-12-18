import { useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Group,
  SegmentedControl,
  Skeleton,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useLocation } from 'react-router';
import { PAGE_SIZE, useTasks } from '../../api/tasks';
import type { Task, TaskStatus } from '../../api/types';
import { PriorityBadge, StatusBadge } from '../../components/TaskBadges/TaskBadges';
import { useDebounce } from '../../hooks/useDebounce';
import { useTaskFilters } from '../../hooks/useTaskFilters';
import { formatDue, initials, isOverdue, todayString } from '../../utils/tasks';
import classes from './TasksPage.module.css';

const STATUS_TABS: { label: string; value: TaskStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'To do', value: 'todo' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
];

export function TasksPage() {
  const { filters, setStatus, setSearch, clearFilters } = useTaskFilters();
  const location = useLocation();

  // What's typed in the box updates on every keystroke; the URL (and the request) only after a pause.
  const [searchText, setSearchText] = useState(filters.search);
  const debouncedSearch = useDebounce(searchText, 300);

  useEffect(() => {
    // Only write when it differs, otherwise every URL change would trigger another write.
    if (debouncedSearch.trim() !== filters.search) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, filters.search, setSearch]);

  const { data, isPending, isError, error, refetch, isFetching } = useTasks(filters);

  const tasks = data?.data ?? [];
  const total = data?.meta.total ?? tasks.length;
  // Derived data: calculated from the tasks on every render, never stored in state.
  const today = todayString();
  const overdueCount = tasks.filter((task) => isOverdue(task, today)).length;
  const hasFilters = filters.status !== null || filters.search !== '';

  function handleStatusChange(value: string) {
    // Find the tab instead of casting the string, so TypeScript can prove it's a real status.
    const tab = STATUS_TABS.find((item) => item.value === value);
    setStatus(!tab || tab.value === 'all' ? null : tab.value);
  }

  function handleClearFilters() {
    setSearchText('');
    clearFilters();
  }

  return (
    <div className={classes.page}>
      <header className={classes.header}>
        <div>
          <Title order={1} size="h2">
            Tasks
          </Title>
          <Text c="dimmed" mt={4}>
            Filters are saved in the URL, so you can share this view.
          </Text>
        </div>
      </header>

      <section className={classes.card} aria-label="Task list">
        <div className={classes.toolbar}>
          <SegmentedControl
            data={STATUS_TABS}
            value={filters.status ?? 'all'}
            onChange={handleStatusChange}
            aria-label="Filter by status"
          />
          <TextInput
            className={classes.search}
            placeholder="Search tasks"
            aria-label="Search tasks"
            value={searchText}
            onChange={(event) => setSearchText(event.currentTarget.value)}
            maxLength={100}
          />
        </div>

        <Text className={classes.urlRow} size="sm" c="dimmed">
          {location.pathname + location.search}
        </Text>

        {isError ? (
          <Alert color="red" title="Couldn't load tasks" m="md">
            <Text size="sm" mb="sm">
              {error.message}
            </Text>
            <Button size="xs" variant="light" color="red" onClick={() => refetch()}>
              Try again
            </Button>
          </Alert>
        ) : (
          <Table.ScrollContainer minWidth={720}>
            <Table verticalSpacing="sm" horizontalSpacing="md" className={classes.table}>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Task</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Priority</Table.Th>
                  <Table.Th>Assignee</Table.Th>
                  <Table.Th>Due</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {isPending ? (
                  <LoadingRows />
                ) : (
                  tasks.map((task) => <TaskRow key={task.id} task={task} today={today} />)
                )}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}

        {!isPending && !isError && tasks.length === 0 && (
          <div className={classes.empty}>
            <Text fw={600}>No tasks match these filters</Text>
            <Text size="sm" c="dimmed">
              Try a different status or search.
            </Text>
            {hasFilters && (
              <Button variant="default" size="xs" onClick={handleClearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        )}

        {!isPending && !isError && tasks.length > 0 && (
          <footer className={classes.footer}>
            <Text size="sm" c="dimmed">
              Showing {tasks.length} of {total} matching tasks
              {total > PAGE_SIZE && ' (first page)'}
              {isFetching && ' · updating…'}
            </Text>
            <Badge variant="light" color={overdueCount > 0 ? 'red' : 'gray'} radius="xl" tt="none">
              {overdueCount} overdue
            </Badge>
          </footer>
        )}
      </section>
    </div>
  );
}

function TaskRow({ task, today }: { task: Task; today: string }) {
  const overdue = isOverdue(task, today);

  return (
    <Table.Tr>
      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          <Text size="sm" fw={500}>
            {task.title}
          </Text>
          {task.read_only && (
            <Badge variant="default" radius="xl" tt="none" fw={500} size="sm">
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
          <Avatar color="tide" radius="xl" size="sm">
            {task.user ? initials(task.user.name) : '–'}
          </Avatar>
          <Text size="sm" c="dimmed">
            {task.user?.name ?? 'Unassigned'}
          </Text>
        </Group>
      </Table.Td>
      <Table.Td>
        {task.due_on === null ? (
          <Text size="sm" c="dimmed">
            No due date
          </Text>
        ) : (
          <Text size="sm" c={overdue ? 'red.8' : 'dimmed'} fw={overdue ? 600 : 400}>
            {overdue ? `Overdue · ${formatDue(task.due_on)}` : formatDue(task.due_on)}
          </Text>
        )}
      </Table.Td>
    </Table.Tr>
  );
}

function LoadingRows() {
  return Array.from({ length: 6 }, (_, index) => (
    // The skeleton rows never reorder, so the index is a safe key here.
    <Table.Tr key={index}>
      {Array.from({ length: 5 }, (_, cell) => (
        <Table.Td key={cell}>
          <Skeleton height={16} radius="sm" />
        </Table.Td>
      ))}
    </Table.Tr>
  ));
}
