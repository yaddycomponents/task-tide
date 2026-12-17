import { AppShell, Burger, Group, Skeleton, Text } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { Sidebar } from './components/Sidebar'
import styles from './App.module.css'

export function TasksLayout() {
  const [opened, { toggle, close }] = useDisclosure(false)

  return (
    <AppShell
      padding={{ base: 'md', sm: 'xl' }}
      header={{ height: { base: 56, sm: 0 } }}
      navbar={{
        width: '18.5rem',
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
    >
      <AppShell.Header hiddenFrom="sm">
        <Group h="100%" px="md">
          <Burger
            opened={opened}
            onClick={toggle}
            size="sm"
            aria-label="Toggle navigation"
            aria-expanded={opened}
            aria-controls="tasktide-sidebar"
          />
          <Text fw={600}>TaskTide</Text>
        </Group>
      </AppShell.Header>
      <Sidebar onNavigate={close} />
      <AppShell.Main className={styles.main}>
        <Suspense fallback={<Skeleton height={120} role="status" aria-label="Loading page" />}>
          <Outlet />
        </Suspense>
      </AppShell.Main>
    </AppShell>
  )
}
