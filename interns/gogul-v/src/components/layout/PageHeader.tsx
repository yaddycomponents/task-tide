import { Text, Title, type TitleOrder } from '@mantine/core'
import type { ReactNode } from 'react'
import styles from './PageHeader.module.css'

export interface PageHeaderProps {
  title: string
  description?: string
  actions?: ReactNode
  order?: TitleOrder
}

export function PageHeader({
  actions,
  description,
  order = 1,
  title,
}: PageHeaderProps) {
  return (
    <header className={styles.root}>
      <div className={styles.copy}>
        <Title className={styles.title} order={order}>
          {title}
        </Title>
        {description ? (
          <Text className={styles.description} component="p">
            {description}
          </Text>
        ) : null}
      </div>

      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </header>
  )
}
