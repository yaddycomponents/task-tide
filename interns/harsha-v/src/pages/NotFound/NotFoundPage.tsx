
import { Button, Center, Paper, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <Center mih="100dvh" p="md" bg="gray.0">
      <Paper withBorder radius="md" p="xl" shadow="xs">
        <Stack gap="sm" align="center">
          <Title order={1} size="h2">
            Page not found
          </Title>
          <Text size="sm" c="dimmed">
            The page you are looking for does not exist.
          </Text>
          <Button component={Link} to="/tasks">
            Back to Tasks
          </Button>
        </Stack>
      </Paper>
    </Center>
  );
}
