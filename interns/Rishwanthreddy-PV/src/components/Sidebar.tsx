import { ActionIcon, AppShell, Avatar, Group, NavLink, Stack, Text, UnstyledButton } from '@mantine/core'
import { Link, useLocation } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { endSession } from '../store/endSession'
import { SearchIcon } from './SearchIcon'
import { ThemeToggle } from './ThemeToggle'
import styles from './Sidebar.module.css'

export function Sidebar({ onNavigate }: { onNavigate: () => void }) {
  const queryClient = useQueryClient()
  const { pathname, search } = useLocation()

  return (
    <AppShell.Navbar id="tasktide-sidebar" className={styles.sidebar}>
      <Stack className={styles.content} gap="section">
        <Group gap="xs" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M3 9c2-3 4-3 6 0s4 3 6 0 4-3 6 0M3 15c2-3 4-3 6 0s4 3 6 0 4-3 6 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
          <Text fw={600}>TaskTide</Text>
        </Group>

        <UnstyledButton
          component={Link}
          to={{ pathname: '/tasks', search: pathname === '/tasks' ? search : '', hash: '#task-search' }}
          aria-label="Search tasks"
          onClick={onNavigate}
          className={styles.searchLink}
        >
          <SearchIcon />
          Search
        </UnstyledButton>

        <nav aria-label="Main navigation">
          <NavLink
            component={Link}
            to="/tasks"
            onClick={onNavigate}
            aria-current={pathname === '/tasks' ? 'page' : undefined}
            className={styles.activeNav}
            label="Tasks"
            active
            leftSection={
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
              </svg>
            }
          />
        </nav>
      </Stack>

      <Group className={styles.account} gap="xs" wrap="nowrap">
        <Avatar color="tide" size={38}>GT</Avatar>
        <Stack className={styles.accountLabel} gap={0}>
          <Text size="sm" fw={600}>GoREST token</Text>
          <Text size="xs" c="dimmed">Signed in</Text>
        </Stack>
        <ThemeToggle />
        <ActionIcon variant="subtle" color="gray" onClick={() => void endSession(queryClient)} aria-label="Log out">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 5H5v14h4m1-7h10m-4-4 4 4-4 4" />
          </svg>
        </ActionIcon>
      </Group>
    </AppShell.Navbar>
  )
}
