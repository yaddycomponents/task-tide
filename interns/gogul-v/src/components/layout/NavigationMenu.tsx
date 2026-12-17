import type { ReactNode } from 'react'
import { NavigationItem } from './NavigationItem'
import styles from './NavigationMenu.module.css'

export type NavigationItemId = 'dashboard' | 'board' | 'tasks' | 'people'

export interface NavigationItemConfig {
  id: NavigationItemId
  label: string
  icon: ReactNode
}

export interface NavigationMenuProps {
  activeItem: NavigationItemId
  onItemSelect: (item: NavigationItemId) => void
}

function DashboardIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="20" viewBox="0 0 20 20" width="20">
      <rect height="6" rx="1" stroke="currentColor" strokeWidth="1.5" width="6" x="2.25" y="2.25" />
      <rect height="6" rx="1" stroke="currentColor" strokeWidth="1.5" width="6" x="11.75" y="2.25" />
      <rect height="6" rx="1" stroke="currentColor" strokeWidth="1.5" width="6" x="2.25" y="11.75" />
      <rect height="6" rx="1" stroke="currentColor" strokeWidth="1.5" width="6" x="11.75" y="11.75" />
    </svg>
  )
}

function BoardIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="20" viewBox="0 0 20 20" width="20">
      <rect height="14" rx="1.5" stroke="currentColor" strokeWidth="1.5" width="15" x="2.5" y="3" />
      <path d="M8 3v14M14 3v14" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function TasksIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="20" viewBox="0 0 20 20" width="20">
      <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="m6.75 10 2.25 2.25 4.5-4.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    </svg>
  )
}

function PeopleIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="20" viewBox="0 0 20 20" width="20">
      <circle cx="7.25" cy="7" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2.75 16c.35-2.5 1.85-4 4.5-4s4.15 1.5 4.5 4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
      <path d="M13 5.25a2.25 2.25 0 0 1 0 4.5M13.25 12c2.1.2 3.3 1.45 3.75 3.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
    </svg>
  )
}

const navigationItems: readonly NavigationItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
  { id: 'board', label: 'Board', icon: <BoardIcon /> },
  { id: 'tasks', label: 'Tasks', icon: <TasksIcon /> },
  { id: 'people', label: 'People', icon: <PeopleIcon /> },
]

export function NavigationMenu({
  activeItem,
  onItemSelect,
}: NavigationMenuProps) {
  return (
    <div className={styles.root}>
      <ul className={styles.list}>
        {navigationItems.map((item) => (
          <li key={item.id}>
            <NavigationItem
              active={item.id === activeItem}
              icon={item.icon}
              label={item.label}
              onClick={() => onItemSelect(item.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
