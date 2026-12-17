import { Skeleton, VisuallyHidden } from '@mantine/core'
import styles from './LoadingState.module.css'

export interface LoadingStateProps {
  variant: 'card' | 'list' | 'table'
  count?: number
  label?: string
}

export function LoadingState({ variant, count = 3, label = 'Loading content' }: LoadingStateProps) {
  const rows = Number.isFinite(count) ? Math.max(1, Math.floor(count)) : 3
  return (
    <div role="status" aria-label={label} aria-busy="true">
      <VisuallyHidden>{label}</VisuallyHidden>
      <div aria-hidden="true" className={styles[variant]}>
        {Array.from({ length: rows }, (_, index) => (
          <div className={styles.item} key={index}>
            <Skeleton className={styles.block} />
            {variant !== 'list' && <Skeleton className={styles.block} />}
            {variant === 'table' && <Skeleton className={styles.block} />}
          </div>
        ))}
      </div>
    </div>
  )
}
