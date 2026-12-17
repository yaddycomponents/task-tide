import { Button, Paper, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router';

interface BonusPlaceholderPageProps {
  title: string;
  description: string;
}

export function BonusPlaceholderPage({ title, description }: BonusPlaceholderPageProps) {
  return (
    <Stack gap="md">
      <div>
        <Title order={1} size="h2">
          {title}
        </Title>
        <Text size="sm" c="dimmed">
          {description}
        </Text>
      </div>

      <Paper withBorder radius="md" p="xl">
        <Stack align="flex-start" gap="xs">
          <Text fw={600}>Bonus screen</Text>
          <Text size="sm" c="dimmed">
            This screen is reserved as a bonus once the core Tasks slice is complete.
          </Text>
          <Button component={Link} to="/tasks" size="xs" mt="xs">
            Go to Tasks
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
}
