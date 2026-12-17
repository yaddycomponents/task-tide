import type { ReactNode } from 'react';
import { Card, type MantineSpacing } from '@mantine/core';
import styles from './SurfaceCard.module.css';

interface SurfaceCardProps {
  children: ReactNode;
  padding?: MantineSpacing;
  className?: string;
}

export function SurfaceCard({
  children,
  padding = 'lg',
  className,
}: SurfaceCardProps) {
  const combinedClassName = className ? `${styles.card} ${className}` : styles.card;

  return (
    <Card withBorder radius="md" padding={padding} className={combinedClassName}>
      {children}
    </Card>
  );
}
