// One placeholder for the pages that are outside this project's scope (Dashboard, Board, People).
import { Button, Stack, Text, Title } from '@mantine/core'
import { Link } from 'react-router'

type NotIncludedProps = {
  title: string
}

export function NotIncluded({ title }: NotIncludedProps) {
  return (
    <Stack gap="xs" align="flex-start">
      <Title order={1}>{title}</Title>
      <Text c="dimmed">The {title} page is not included in this version.</Text>
      <Button component={Link} to="/tasks" variant="default" mt="sm">
        Go to Tasks
      </Button>
    </Stack>
  )
}
