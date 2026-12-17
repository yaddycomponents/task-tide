import { Button, Center, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router';
import { SurfaceCard } from '../../components';

export function NotFoundPage() {
  return (
    <Center mih="100vh" p="md">
      <SurfaceCard>
        <Stack gap="sm" align="flex-start" maw={400}>
          <Title order={1} size="h2">
            Page not found
          </Title>
          <Text c="dimmed" size="sm">
            The page you requested does not exist or may have moved.
          </Text>
          <Button component={Link} to="/tasks" variant="light">
            Back to Tasks
          </Button>
        </Stack>
      </SurfaceCard>
    </Center>
  );
}
