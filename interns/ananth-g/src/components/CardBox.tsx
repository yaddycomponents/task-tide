import type { ReactNode } from 'react';
import { Card } from '@mantine/core';
import styles from './CardBox.module.css';

interface CardBoxProps {
  children: ReactNode;
  className?: string;
}

export function CardBox({ children, className }: CardBoxProps) {
  return (
    <Card
      withBorder
      radius="md"
      p="lg"
      className={className ? `${styles.card} ${className}` : styles.card}
    >
      {children}
    </Card>
  );
}
