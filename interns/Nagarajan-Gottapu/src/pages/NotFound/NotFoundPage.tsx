import { Button, Container, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <Container size="sm" py="xl">
      <Stack align="flex-start" gap="md">
        <Title order={1}>404 — Page not found</Title>
        <Text c="dimmed">
          The page you are looking for does not exist or has been moved.
        </Text>
        <Button component={Link} to="/tasks">
          Back to Tasks
        </Button>
      </Stack>
    </Container>
  );
}
