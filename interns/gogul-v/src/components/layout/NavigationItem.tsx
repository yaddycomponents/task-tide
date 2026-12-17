import { UnstyledButton } from '@mantine/core'
import type { ReactNode } from 'react'
import styles from './NavigationItem.module.css'

export interface NavigationItemProps {
  label: string
  icon: ReactNode
  active: boolean
  onClick: () => void
}

export function NavigationItem({
  active,
  icon,
  label,
  onClick,
}: NavigationItemProps) {
  return (
    <UnstyledButton
      aria-current={active ? 'page' : undefined}
      className={styles.item}
      data-active={active}
      data-navigation-item="true"
      onClick={onClick}
      type="button"
    >
      <span aria-hidden="true" className={styles.icon}>
        {icon}
      </span>
      <span className={styles.label}>{label}</span>
    </UnstyledButton>
  )
}
