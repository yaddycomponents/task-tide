import { Card } from '@mantine/core';
import type { ReactNode } from 'react';

interface SurfaceCardProps {
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

/**
 * Reusable TaskTide card matching the design guide tokens (16px padding, 1px border, subtle shadow).
 */
export function SurfaceCard({
  children,
  className,
  noPadding = false,
}: SurfaceCardProps) {
  return (
    <Card
      padding={noPadding ? 0 : 'md'}
      radius="md"
      shadow="xs"
      withBorder
      className={className}
    >
      {children}
    </Card>
  );
}
