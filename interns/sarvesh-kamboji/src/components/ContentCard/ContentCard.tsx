import { Paper } from '@mantine/core'
import type { ReactNode } from 'react'
import styles from './ContentCard.module.css'

type ContentCardProps = {
  'aria-label'?: string
  children: ReactNode
  className?: string
  component?: 'div' | 'section'
  padding?: string | number
}

/** Shared bordered surface card matching the TaskTide Figma container styling. */
export function ContentCard({
  'aria-label': ariaLabel,
  children,
  className,
  component = 'div',
  padding = 'lg',
}: ContentCardProps) {
  const rootClassName = className ? `${styles.card} ${className}` : styles.card

  return (
    <Paper aria-label={ariaLabel} className={rootClassName} component={component} p={padding} withBorder>
      {children}
    </Paper>
  )
}
