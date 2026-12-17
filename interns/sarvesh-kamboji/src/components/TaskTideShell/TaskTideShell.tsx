import {
  AppShell,
  Avatar,
  Burger,
  Group,
  NavLink,
  Stack,
  Text,
  TextInput,
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { useQueryClient } from '@tanstack/react-query'
import { NavLink as RouterNavLink, Outlet, useNavigate } from 'react-router'
import { useAuthStore } from '../../store/authStore.ts'
import styles from './TaskTideShell.module.css'

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={styles.brand}>
      <span aria-hidden="true" className={styles.brandMark}>
        ≋
      </span>
      {!compact && <span>TaskTide</span>}
    </div>
  )
}

function LogoutIcon() {
  return (
    <svg
      aria-hidden="true"
      className={styles.logoutIcon}
      fill="none"
      height="18"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
      width="18"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  )
}

export function TaskTideShell() {
  const [mobileOpened, { toggle: toggleMobileNavigation }] = useDisclosure(false)
  const clearSession = useAuthStore((state) => state.clearSession)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  function handleLogout() {
    clearSession()
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  return (
    <AppShell
      className={styles.shell}
      header={{ height: { base: 64, sm: 0 } }}
      navbar={{
        width: 284,
        breakpoint: 'sm',
        collapsed: { mobile: !mobileOpened },
      }}
      padding={0}
    >
      <AppShell.Header className={styles.header} hiddenFrom="sm">
        <Group h="100%" justify="space-between" px="md">
          <Brand compact />
          <Burger
            aria-label="Toggle navigation"
            opened={mobileOpened}
            onClick={toggleMobileNavigation}
            size="sm"
          />
        </Group>
      </AppShell.Header>

      <AppShell.Navbar className={styles.navbar}>
        <div>
          <Brand />

          <TextInput
            aria-label="Search tasks"
            className={styles.search}
            leftSection={<span aria-hidden="true">⌕</span>}
            placeholder="Search"
            readOnly
            rightSection={<span className={styles.shortcut}>⌘ K</span>}
          />

          <nav aria-label="Workspace navigation" className={styles.navigation}>
            <NavLink
              active
              className={styles.navLink}
              component={RouterNavLink}
              label="Tasks"
              leftSection={
                <span aria-hidden="true" className={styles.navIcon}>
                  ☷
                </span>
              }
              onClick={() => {
                if (mobileOpened) {
                  toggleMobileNavigation()
                }
              }}
              to="/tasks"
            />
          </nav>
        </div>

        <button
          aria-label="Log out"
          className={styles.account}
          onClick={handleLogout}
          title="Log out"
          type="button"
        >
          <Group gap="sm" wrap="nowrap">
            <Avatar className={styles.accountAvatar} color="tide" radius="xl" size={36}>
              YT
            </Avatar>
            <Stack gap={0}>
              <Text className={styles.accountTitle}>GoREST token</Text>
              <Text className={styles.accountSubtitle}>Signed in</Text>
            </Stack>
          </Group>
          <LogoutIcon />
        </button>
      </AppShell.Navbar>

      <AppShell.Main className={styles.workspace}>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}
