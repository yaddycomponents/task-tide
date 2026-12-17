import { Text, Title } from '@mantine/core'
import type { ReactNode } from 'react'
import styles from './State.module.css'

export interface EmptyStateProps {
  title: string
  description?: string
  actions?: ReactNode
}

export function EmptyState({ title, description, actions }: EmptyStateProps) {
  return (
    <div className={styles.root}>
      <Title order={2} className={styles.title}>{title}</Title>
      {description && <Text className={styles.description}>{description}</Text>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  )
}
