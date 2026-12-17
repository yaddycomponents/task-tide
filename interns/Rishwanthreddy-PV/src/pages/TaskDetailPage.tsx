import { Alert, Badge, Button, Group, SimpleGrid, Skeleton, Stack, Text, Title } from '@mantine/core'
import { Link, useNavigate, useParams } from 'react-router'
import { GoRestError } from '../api/client'
import { useTask } from '../api/useTasks'
import { ContentPanel } from '../components/ContentPanel'
import { DeleteTaskButton } from '../components/DeleteTaskButton'
import { EditTaskButton } from '../components/EditTaskButton'
import { priorityLabels, statusLabels } from '../components/taskLabels'
import { formatTaskDate, getLocalDate, isTaskOverdue } from '../utils/taskDates'
import styles from './TaskDetailPage.module.css'

export default function TaskDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const query = useTask(id)
  const task = query.data
  const notFound = !id || task?.read_only || (query.error instanceof GoRestError && query.error.status === 404)

  return (
    <Stack gap="section">
      <Button component={Link} to="/tasks" variant="default" w="fit-content">
        Back to Tasks
      </Button>
      {notFound ? (
        <Title order={1}>Task not found</Title>
      ) : (
        <>
          {query.isPending && (
            <ContentPanel p="lg">
              <Stack role="status" aria-label="Loading task">
                <Skeleton height={32} width="45%" />
                <Skeleton height={96} />
              </Stack>
            </ContentPanel>
          )}
          {query.isError && (
            <Alert color="red" title="Could not load task">
              <Group justify="space-between">
                <Text size="sm">{query.error.message}</Text>
                <Button variant="default" size="xs" onClick={() => void query.refetch()} disabled={query.isFetching}>
                  Retry
                </Button>
              </Group>
            </Alert>
          )}
          {task && (
            <>
              <Group justify="space-between">
                <Title order={1} className={styles.breakText}>{task.title}</Title>
                <Group gap="xs">
                  <EditTaskButton key={task.id} task={task} />
                  <DeleteTaskButton task={task} onDeleted={() => navigate('/tasks', { replace: true })} />
                </Group>
              </Group>
              <ContentPanel p="lg">
                <Stack gap="lg">
                  <SimpleGrid component="dl" cols={{ base: 1, xs: 2, md: 4 }} className={styles.details}>
                    <div>
                      <Text component="dt" size="sm" c="dimmed">Status</Text>
                      <Text component="dd" className={styles.detailValue}>
                        <Badge variant="light" color={statusLabels[task.status].color} tt="none">
                          {statusLabels[task.status].label}
                        </Badge>
                      </Text>
                    </div>
                    <div>
                      <Text component="dt" size="sm" c="dimmed">Priority</Text>
                      <Text component="dd" className={styles.detailValue}>
                        <Badge variant="light" color={priorityLabels[task.priority].color} tt="none">
                          {task.priority === 'urgent' ? '⚠ Urgent' : priorityLabels[task.priority].label}
                        </Badge>
                      </Text>
                    </div>
                    <div>
                      <Text component="dt" size="sm" c="dimmed">Assignee</Text>
                      <Text component="dd" className={styles.detailValue}>{task.user?.name ?? 'Unassigned'}</Text>
                    </div>
                    <div>
                      <Text component="dt" size="sm" c="dimmed">Due date</Text>
                      <Text component="dd" className={styles.detailValue}>
                        {isTaskOverdue(task, getLocalDate()) && 'Overdue · '}
                        {task.due_on
                          ? <time dateTime={task.due_on}>{formatTaskDate(task.due_on)}</time>
                          : 'No due date'}
                      </Text>
                    </div>
                  </SimpleGrid>
                  <div>
                    <Title order={2} size="h4">Description</Title>
                    <Text className={styles.description}>{task.description.trim() || 'No description.'}</Text>
                  </div>
                </Stack>
              </ContentPanel>
            </>
          )}
        </>
      )}
    </Stack>
  )
}
