import {
  ActionIcon,
  AppShell,
  Avatar,
  Burger,
  Group,
  NavLink,
  Stack,
  Text,
  Tooltip,
  useMantineColorScheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuthStore } from '../store';
import styles from './AppLayout.module.css';

interface AppLayoutProps {
  children?: ReactNode;
}

function TideMarkIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 10c2.5-2.5 5.5-2.5 8 0s5.5 2.5 8 0 3.5-1.5 4-1" />
      <path d="M2 16c2.5-2.5 5.5-2.5 8 0s5.5 2.5 8 0 3.5-1.5 4-1" />
    </svg>
  );
}

function TasksNavIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="4" />
      <line x1="12" y1="20" x2="12" y2="22" />
      <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
      <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
      <line x1="2" y1="12" x2="4" y2="12" />
      <line x1="20" y1="12" x2="22" y2="12" />
      <line x1="6.34" y1="17.66" x2="4.93" y2="19.07" />
      <line x1="19.07" y1="4.93" x2="17.66" y2="6.34" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export function AppLayout({ children }: AppLayoutProps) {
  const [mobileOpened, { toggle }] = useDisclosure(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const clearToken = useAuthStore((state) => state.clearToken);
  const { colorScheme, setColorScheme } = useMantineColorScheme();


  function handleToggleTheme() {
    const nextColorScheme = colorScheme === 'dark' ? 'light' : 'dark';
    setColorScheme(nextColorScheme);
  }

  function handleLogout() {
    clearToken();
    queryClient.clear();
    navigate('/login', { replace: true });
  }

  const nextThemeLabel =
    colorScheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <AppShell
      header={{ height: { base: 56, sm: 0 } }}
      navbar={{
        width: 224,
        breakpoint: 'sm',
        collapsed: { mobile: !mobileOpened },
      }}
      padding="lg"
    >
      <AppShell.Header className={styles.mobileHeader} hiddenFrom="sm">
        <Group h="100%" px="md" justify="space-between">
          <Group gap="sm">
            <Burger
              opened={mobileOpened}
              onClick={toggle}
              size="sm"
              aria-label="Toggle navigation"
            />
            <Text fw={600} size="sm">
              TaskTide
            </Text>
          </Group>

          <Tooltip label={nextThemeLabel}>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="md"
              aria-label={nextThemeLabel}
              onClick={handleToggleTheme}
            >
              {colorScheme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </ActionIcon>
          </Tooltip>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md" className={styles.navbar}>
        <AppShell.Section>
          <Group justify="space-between" align="center" wrap="nowrap">
            <div className={styles.brand}>
              <div className={styles.logoMark}>
                <TideMarkIcon />
              </div>
              <Text fw={600} size="md">
                TaskTide
              </Text>
            </div>

            <Tooltip label={nextThemeLabel}>
              <ActionIcon
                variant="subtle"
                color="gray"
                size="md"
                aria-label={nextThemeLabel}
                onClick={handleToggleTheme}
                visibleFrom="sm"
              >
                {colorScheme === 'dark' ? <SunIcon /> : <MoonIcon />}
              </ActionIcon>
            </Tooltip>
          </Group>
        </AppShell.Section>

        <AppShell.Section grow mt="lg" component="nav" aria-label="Main navigation">
          <Stack gap={4}>
            <NavLink
              component={Link}
              to="/tasks"
              label="Tasks"
              active={pathname.startsWith('/tasks')}
              className={styles.navLink}
              onClick={() => {
                if (mobileOpened) toggle();
              }}
              leftSection={<TasksNavIcon />}
            />
          </Stack>
        </AppShell.Section>

        <AppShell.Section className={styles.accountBox}>
          <Group justify="space-between" align="center" wrap="nowrap" gap="xs">
            <Group gap="sm" wrap="nowrap">
              <Avatar
                size={32}
                radius="xl"
                classNames={{ placeholder: styles.accountAvatar }}
              >
                GT
              </Avatar>
              <Stack gap={0}>
                <Text size="xs" fw={600} lh={1.3}>
                  GoREST token
                </Text>
                <Text size="xs" c="dimmed" lh={1.3}>
                  Signed in
                </Text>
              </Stack>
            </Group>

            <Tooltip label="Log out">
              <ActionIcon
                variant="subtle"
                color="gray"
                size="md"
                aria-label="Log out"
                onClick={handleLogout}
              >
                <LogoutIcon />
              </ActionIcon>
            </Tooltip>
          </Group>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main className={styles.main}>
        {children ?? <Outlet />}
      </AppShell.Main>
    </AppShell>
  );
}
