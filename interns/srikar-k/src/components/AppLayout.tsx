import { Suspense, type ReactNode } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  ActionIcon,
  AppShell,
  Avatar,
  Burger,
  Group,
  NavLink,
  Skeleton,
  Stack,
  Text,
  useMantineColorScheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconListCheck, IconLogout, IconMoon, IconSun } from '@tabler/icons-react';
import { useAuthStore } from '../store';
import styles from './AppLayout.module.css';

interface AppLayoutProps {
  children?: ReactNode;
}

function TideMark() {
  return (
    <span className={styles.brandMark} aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M2.5 5.5C4 4 5.5 4 7 5.5C8.5 7 10 7 11.5 5.5C12.3 4.7 13 4.5 13.5 4.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M2.5 10.5C4 9 5.5 9 7 10.5C8.5 12 10 12 11.5 10.5C12.3 9.7 13 9.5 13.5 9.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function AppLayout({ children }: AppLayoutProps) {
  const [opened, { toggle, close }] = useDisclosure();
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const token = useAuthStore((state) => state.token);
  const clearToken = useAuthStore((state) => state.clearToken);

  function handleLogout() {
    clearToken();
    queryClient.clear();
    close();
    navigate('/login', { replace: true });
  }

  return (
    <AppShell
      navbar={{
        width: 220,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      header={{ height: { base: 52, sm: 0 } }}
      padding="lg"
    >
      <AppShell.Header hiddenFrom="sm" px="md">
        <Group h="100%" justify="space-between">
          <Group gap="xs">
            <TideMark />
            <Text className={styles.brandText}>TaskTide</Text>
          </Group>
          <Burger opened={opened} onClick={toggle} size="sm" aria-label="Toggle navigation" />
        </Group>
      </AppShell.Header>

      <AppShell.Navbar className={styles.navbar} p="md">
        <AppShell.Section>
          <Group gap="xs" mb="lg" px="xs" visibleFrom="sm">
            <TideMark />
            <Text className={styles.brandText}>TaskTide</Text>
          </Group>
        </AppShell.Section>

        <AppShell.Section grow>
          <Stack gap={4}>
            <NavLink
              component={Link}
              to="/tasks"
              onClick={close}
              className={styles.navLink}
              label="Tasks"
              leftSection={<IconListCheck size={16} stroke={1.8} />}
              active={location.pathname.startsWith('/tasks')}
            />
          </Stack>
        </AppShell.Section>

        <AppShell.Section className={styles.accountBox}>
          <Group justify="space-between" wrap="nowrap" gap="xs">
            <Group gap="xs" wrap="nowrap">
              <Avatar radius="xl" size="sm" className={styles.accountAvatar}>
                TT
              </Avatar>
              <Stack gap={0}>
                <Text size="xs" fw={600} lh={1.2}>
                  GoREST token
                </Text>
                <Text size="xs" c="dimmed" lh={1.2}>
                  {token ? 'Signed in' : 'Not signed in'}
                </Text>
              </Stack>
            </Group>
            <Group gap={4} wrap="nowrap">
              <ActionIcon
                variant="subtle"
                color="gray"
                size="sm"
                onClick={() => toggleColorScheme()}
                aria-label="Toggle color scheme"
              >
                {colorScheme === 'dark' ? <IconSun size={15} /> : <IconMoon size={15} />}
              </ActionIcon>
              <ActionIcon
                variant="subtle"
                color="gray"
                size="sm"
                onClick={handleLogout}
                disabled={!token}
                aria-label="Log out"
              >
                <IconLogout size={15} />
              </ActionIcon>
            </Group>
          </Group>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main className={styles.main}>
        <Suspense
          fallback={
            <Stack gap="md">
              <Skeleton height={32} width={220} />
              <Skeleton height={240} radius="md" />
            </Stack>
          }
        >
          {children ?? <Outlet />}
        </Suspense>
      </AppShell.Main>
    </AppShell>
  );
}
