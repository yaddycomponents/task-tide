import { Button, Paper, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router';
import classes from './NotFoundPage.module.css';

export function NotFoundPage() {
  return (
    <main className={classes.wrapper}>
      <Paper withBorder shadow="sm" p="xl" radius="md" className={classes.card}>
        <Stack gap="sm" align="flex-start">
          <Text size="xs" fw={700} c="tide.6">
            404
          </Text>
          <Title order={1} size="h3">
            Page not found
          </Title>
          <Text size="sm" c="dimmed">
            The page you are looking for does not exist or was moved.
          </Text>
          <Button component={Link} to="/tasks" size="sm" mt="xs">
            Back to Tasks
          </Button>
        </Stack>
      </Paper>
    </main>
  );
}
