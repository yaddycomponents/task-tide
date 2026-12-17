import { Button, Stack, Text, Title } from '@mantine/core';
import { useNavigate } from 'react-router';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Stack align="flex-start" gap="sm" p="xl">
      <Title order={2}>404 — Page not found</Title>
      <Text c="dimmed" size="sm">
        The page you are looking for does not exist.
      </Text>
      <Button onClick={() => navigate('/tasks')}>Back to Tasks</Button>
    </Stack>
  );
}
