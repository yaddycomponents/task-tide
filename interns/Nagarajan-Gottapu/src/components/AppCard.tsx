import { Card } from '@mantine/core';
import type { ReactNode } from 'react';
import styles from './AppCard.module.css';

interface AppCardProps {
  children: ReactNode;
  className?: string;
}

export function AppCard({ children, className }: AppCardProps) {
  return (
    <Card
      withBorder
      radius="md"
      padding="lg"
      className={className ? `${styles.card} ${className}` : styles.card}
    >
      {children}
    </Card>
  );
}
