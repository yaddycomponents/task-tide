import { Paper } from '@mantine/core'
import type { ReactNode } from 'react'
import styles from './BaseCard.module.css'

export interface BaseCardProps {
  children: ReactNode
}

export function BaseCard({ children }: BaseCardProps) {
  return <Paper className={styles.root}>{children}</Paper>
}
