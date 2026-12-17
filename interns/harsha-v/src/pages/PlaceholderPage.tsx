import { Paper, Stack, Text, Title } from '@mantine/core';

interface PlaceholderPageProps {
  title: 'Dashboard' | 'Board' | 'People';
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <Stack gap="lg">
      <Title order={1}>{title}</Title>
      <Paper withBorder radius="md" p="lg" shadow="xs">
        <Text size="sm" c="dimmed">
          This page is a placeholder. The current project scope focuses on Tasks.
        </Text>
      </Paper>
    </Stack>
  );
}
