import type { ReactNode } from 'react';
import { Paper, type MantineSpacing } from '@mantine/core';
import styles from './SectionCard.module.css';

interface SectionCardProps {
  children: ReactNode;
  padding?: MantineSpacing;
  className?: string;
}

export function SectionCard({ children, padding = 'md', className }: SectionCardProps) {
  return (
    <Paper
      p={padding}
      radius="md"
      withBorder
      shadow="xs"
      className={className ? `${styles.card} ${className}` : styles.card}
    >
      {children}
    </Paper>
  );
}
