import type { ReactNode } from 'react';
import { Card } from '@mantine/core';

interface AppCardProps {
  children: ReactNode;
  className?: string;
}

export function AppCard({ children, className }: AppCardProps) {
  return (
    <Card withBorder shadow="xs" radius="md" padding="md" className={className}>
      {children}
    </Card>
  );
}
