import { Button, Stack, Text, Title } from '@mantine/core'
import { Link } from 'react-router'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  return (
    <main className={styles.page}>
      <Stack align="center" gap="sm" maw={420} ta="center">
        <Text c="tide.7" fw={700} size="xl">
          404
        </Text>
        <Title order={1}>That page is out to sea</Title>
        <Text c="dimmed">
          The address does not match a TaskTide page. You can return to the task workspace.
        </Text>
        <Button component={Link} mt="sm" to="/tasks">
          Go to Tasks
        </Button>
      </Stack>
    </main>
  )
}
