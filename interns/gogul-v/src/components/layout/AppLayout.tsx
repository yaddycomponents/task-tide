import { AppShell, Burger } from '@mantine/core'
import { useState, type ReactNode } from 'react'
import styles from './AppLayout.module.css'

export interface AppLayoutProps {
  children: ReactNode
  sidebar: ReactNode
}

export function AppLayout({ children, sidebar }: AppLayoutProps) {
  const [mobileNavOpened, setMobileNavOpened] = useState(false)

  return (
    <AppShell
      className={styles.root}
      header={{ height: { base: 56, sm: 0 } }}
      navbar={{
        width: 296,
        breakpoint: 'sm',
        collapsed: { mobile: !mobileNavOpened },
      }}
      padding={{ base: 'md', sm: 'xl' }}
    >
      <AppShell.Header className={styles.header}>
        <Burger
          aria-controls="tasktide-navigation"
          aria-expanded={mobileNavOpened}
          aria-label={mobileNavOpened ? 'Close navigation' : 'Open navigation'}
          hiddenFrom="sm"
          onClick={() => setMobileNavOpened((opened) => !opened)}
          opened={mobileNavOpened}
          size="sm"
        />
      </AppShell.Header>

      <AppShell.Navbar
        aria-label="TaskTide application navigation"
        className={styles.navbar}
        id="tasktide-navigation"
        onClickCapture={(event) => {
          const target = event.target

          if (
            target instanceof Element &&
            target.closest('[data-navigation-item="true"]')
          ) {
            setMobileNavOpened(false)
          }
        }}
      >
        <div className={styles.sidebarContent}>{sidebar}</div>
      </AppShell.Navbar>

      <AppShell.Main className={styles.main}>{children}</AppShell.Main>
    </AppShell>
  )
}
