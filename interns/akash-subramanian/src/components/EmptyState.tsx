import type { ReactNode } from 'react';
import { Stack, Text } from '@mantine/core';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Stack align="center" py="xl" gap="xs">
      <Inbox size={24} aria-hidden="true" />
      <Text fw={600} size="sm">
        {title}
      </Text>
      <Text size="xs" c="dimmed" ta="center">
        {description}
      </Text>
      {action}
    </Stack>
  );
}
