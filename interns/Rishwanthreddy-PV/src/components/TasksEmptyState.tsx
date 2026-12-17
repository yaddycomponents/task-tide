import { Button, Stack, Text, Title } from '@mantine/core'

type TasksEmptyStateProps = {
  filtered: boolean
  onClear: () => void
  onCreate: () => void
}

export function TasksEmptyState({ filtered, onClear, onCreate }: TasksEmptyStateProps) {
  return (
    <Stack align="center" gap="sm" px="md" py="xl">
      <Title order={2} size="h3">{filtered ? 'No tasks found' : 'No tasks yet'}</Title>
      {filtered ? (
        <>
          <Text c="dimmed" size="sm">Clear your search and filters to see all tasks.</Text>
          <Button variant="default" onClick={onClear}>Clear filters</Button>
        </>
      ) : (
        <Button onClick={onCreate}>New task</Button>
      )}
    </Stack>
  )
}
