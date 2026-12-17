import { AppShell, Burger, Button, Group, NavLink, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useQueryClient } from '@tanstack/react-query';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuthStore } from '../store/authStore';
import styles from './AppLayout.module.css';

export function AppLayout() {
  const [opened, { toggle, close }] = useDisclosure();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const clearToken = useAuthStore((state) => state.clearToken);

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
        <Group h="100%" px="md">
          <Burger opened={opened} onClick={toggle} size="sm" aria-label="Toggle navigation" />
          <Text fw={700} c="tide.6">
            TaskTide
          </Text>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <div className={styles.sidebar}>
          <nav aria-label="Primary navigation">
            <div className={styles.brand}>
              <div className={styles.brandMark}>T</div>
              <Text fw={700} size="lg">
                TaskTide
              </Text>
            </div>

            <NavLink
              component={Link}
              to="/tasks"
              label="Tasks"
              active={location.pathname === '/tasks'}
              onClick={close}
            />
          </nav>

          <div className={styles.accountBox}>
            <Button variant="subtle" color="gray" fullWidth onClick={handleLogout}>
              Log out
            </Button>
          </div>
        </div>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
