import { AppShell, Box, Burger, Button, Group, NavLink, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useQueryClient } from '@tanstack/react-query';
import {
  IconChecklist,
  IconLogout,
  IconMoon,
  IconSun,
} from '@tabler/icons-react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useThemePreference } from '../hooks/useThemePreference';
import { useAuthStore } from '../store/authStore';
import taskTideLogo from '../assets/tasktide-logo.png';
import styles from '../App.module.css';

export function AppLayout() {
  const [opened, { toggle, close }] = useDisclosure();
  const navigate = useNavigate();
  const location = useLocation();
  const clearToken = useAuthStore((state) => state.clearToken);
  const queryClient = useQueryClient();
  const { scheme, toggleScheme } = useThemePreference();

  const handleNav = (path: string) => {
    navigate(path);
    close();
  };

  const handleLogout = () => {
    clearToken();
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  return (
    <AppShell
      header={{ height: { base: 56, sm: 0 } }}
      navbar={{ width: 240, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header hiddenFrom="sm">
        <Group h="100%" px="md">
          <Burger opened={opened} onClick={toggle} size="sm" aria-label="Toggle navigation" />
          <Text fw={700} c="tide.6">
            TaskTide
          </Text>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <div className={styles.sidebar}>
          <div>
            <div className={styles.brand}>
              <img src={taskTideLogo} alt="" className={styles.brandLogo} />
              <Text fw={700} size="lg">
                TaskTide
              </Text>
            </div>

            <NavLink
              label="Tasks"
              leftSection={<IconChecklist size={18} />}
              active={location.pathname === '/tasks'}
              onClick={() => handleNav('/tasks')}
            />
          </div>

          <Box className={styles.accountBox}>
            <Button
              variant="subtle"
              color="gray"
              size="xs"
              leftSection={scheme === 'dark' ? <IconSun size={16} /> : <IconMoon size={16} />}
              onClick={toggleScheme}
              fullWidth
              justify="flex-start"
              mb={4}
            >
              {scheme === 'dark' ? 'Light mode' : 'Dark mode'}
            </Button>
            <Button
              variant="subtle"
              color="gray"
              size="xs"
              leftSection={<IconLogout size={16} />}
              onClick={handleLogout}
              fullWidth
              justify="flex-start"
            >
              Log out
            </Button>
          </Box>
        </div>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
