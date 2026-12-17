import { Button } from '@mantine/core'
import styles from './Controls.module.css'

export interface LoadMoreButtonProps {
  hasMore: boolean
  loading: boolean
  onLoadMore: () => void
}

export function LoadMoreButton({ hasMore, loading, onLoadMore }: LoadMoreButtonProps) {
  if (!hasMore) return null
  return (
    <Button className={styles.button} loading={loading} disabled={loading}
      aria-busy={loading} onClick={() => { if (!loading) onLoadMore() }}>
      Load more
    </Button>
  )
}
