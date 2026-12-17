import { useEffect, type ReactNode } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  ActionIcon,
  AppShell,
  Avatar,
  Box,
  Burger,
  Group,
  NavLink,
  Text,
  TextInput,
  Tooltip,
  useMantineColorScheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  CheckSquare,
  LogOut,
  Moon,
  Search,
  Sun,
  Waves,
} from 'lucide-react';
import { useLocalStorage } from '../hooks';
import { useAuthStore } from '../store';
import styles from './AppShellLayout.module.css';

interface AppShellLayoutProps {
  children?: ReactNode;
}

export function AppShellLayout({ children }: AppShellLayoutProps) {
  const [opened, { toggle }] = useDisclosure();
  const { setColorScheme } = useMantineColorScheme();
  const [storedScheme, setStoredScheme] = useLocalStorage<'light' | 'dark'>(
    'tasktide_color_scheme',
    'light'
  );
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const clearToken = useAuthStore((state) => state.clearToken);

  useEffect(() => {
    setColorScheme(storedScheme);
  }, [storedScheme, setColorScheme]);

  function handleToggleColorScheme() {
    setStoredScheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  function handleLogout() {
    clearToken();
    queryClient.clear();
    navigate('/login', { replace: true });
  }

  return (
    <AppShell
      header={{ height: { base: 56, sm: 0 } }}
      navbar={{
        width: 240,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding="lg"
    >
      <AppShell.Header hiddenFrom="sm">
        <Group h="100%" px="md" justify="space-between">
          <Group gap="xs">
            <Burger opened={opened} onClick={toggle} size="sm" aria-label="Toggle navigation" />
            <Box className={styles.logoMark} aria-hidden="true">
              <Waves size={16} />
            </Box>
            <Text fw={700} size="sm">
              TaskTide
            </Text>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar className={styles.navbar}>
        <div>
          <div className={styles.brand}>
            <Box className={styles.logoMark} aria-hidden="true">
              <Waves size={16} />
            </Box>
            <Text fw={700} size="md">
              TaskTide
            </Text>
          </div>

          <TextInput
            placeholder="Search..."
            leftSection={<Search size={14} />}
            size="xs"
            aria-label="Quick search"
            readOnly
          />

          <nav aria-label="Primary navigation" className={styles.navList}>
            <NavLink
              component={Link}
              to="/tasks"
              label="Tasks"
              leftSection={<CheckSquare size={16} />}
              active={location.pathname.startsWith('/tasks')}
            />
          </nav>
        </div>

        <div className={styles.footer}>
          <div className={styles.accountRow}>
            <div className={styles.accountInfo}>
              <Avatar radius="xl" size="sm" color="tide">
                TT
              </Avatar>
              <div>
                <Text size="xs" fw={600} lh={1.2}>
                  GoREST token
                </Text>
                <Text size="xs" c="dimmed" lh={1.2}>
                  {token ? 'Signed in' : 'Not signed in'}
                </Text>
              </div>
            </div>

            <Group gap={4}>
              <Tooltip label={storedScheme === 'dark' ? 'Light mode' : 'Dark mode'}>
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  size="sm"
                  onClick={handleToggleColorScheme}
                  aria-label="Toggle color scheme"
                >
                  {storedScheme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                </ActionIcon>
              </Tooltip>

              <Tooltip label="Log out">
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  size="sm"
                  aria-label="Log out"
                  onClick={handleLogout}
                  disabled={!token}
                >
                  <LogOut size={15} />
                </ActionIcon>
              </Tooltip>
            </Group>
          </div>
        </div>
      </AppShell.Navbar>

      <AppShell.Main className={styles.main}>
        {children ?? <Outlet />}
      </AppShell.Main>
    </AppShell>
  );
}
