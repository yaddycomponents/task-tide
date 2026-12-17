import { Button, Center, Paper, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  return (
    <Center className={styles.wrapper} px="md">
      <Paper withBorder p="xl" radius="md" shadow="xs" className={styles.card}>
        <Stack gap="md" align="flex-start">
          <Text size="xs" fw={600} c="tide.6">
            404
          </Text>
          <Title order={1} size="h3">
            Page not found
          </Title>
          <Text size="sm" c="dimmed">
            The page you are looking for does not exist or has been moved.
          </Text>
          <Button component={Link} to="/tasks" variant="filled" color="tide">
            Back to tasks
          </Button>
        </Stack>
      </Paper>
    </Center>
  );
}

export default NotFoundPage;
