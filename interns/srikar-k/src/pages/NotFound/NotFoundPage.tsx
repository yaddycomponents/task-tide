import { Link } from 'react-router';
import { Button, Stack, Text, Title } from '@mantine/core';

export function NotFoundPage() {
  return (
    <Stack gap="sm" align="flex-start">
      <Title order={1} size="h2">
        Page not found
      </Title>
      <Text size="sm" c="dimmed">
        The page you are looking for does not exist.
      </Text>
      <Button component={Link} to="/tasks" variant="light">
        Back to tasks
      </Button>
    </Stack>
  );
}
