import type { ReactNode } from 'react';
import { Paper, type PaperProps } from '@mantine/core';
import styles from './SurfaceCard.module.css';

interface SurfaceCardProps extends Omit<PaperProps, 'children'> {
  children: ReactNode;
}

export function SurfaceCard({ children, className, p = 'lg', ...props }: SurfaceCardProps) {
  const combinedClassName = className ? `${styles.card} ${className}` : styles.card;

  return (
    <Paper className={combinedClassName} p={p} {...props}>
      {children}
    </Paper>
  );
}
