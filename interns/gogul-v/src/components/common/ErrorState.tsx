import { Button, Text } from '@mantine/core'
import styles from './State.module.css'
import buttons from './Controls.module.css'

export interface ErrorStateProps {
  message: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className={styles.root}>
      <Text role="alert" className={styles.description}>{message}</Text>
      <div className={styles.actions}>
        <Button className={buttons.button} type="button" onClick={onRetry}>Retry</Button>
      </div>
    </div>
  )
}
