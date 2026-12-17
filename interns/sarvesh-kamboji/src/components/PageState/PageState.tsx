import { Button, Stack, Text, Title } from '@mantine/core'
import styles from './PageState.module.css'

type PageStateProps = {
  actionLabel?: string
  description: string
  icon?: string
  onAction?: () => void
  title: string
}

export function PageState({
  actionLabel,
  description,
  icon = '◌',
  onAction,
  title,
}: PageStateProps) {
  return (
    <Stack className={styles.state} gap="sm">
      <span aria-hidden="true" className={styles.icon}>
        {icon}
      </span>
      <Title order={2} size="h3">
        {title}
      </Title>
      <Text c="dimmed" maw={420} size="sm">
        {description}
      </Text>
      {actionLabel && onAction && (
        <Button mt="sm" onClick={onAction} variant="light">
          {actionLabel}
        </Button>
      )}
    </Stack>
  )
}
