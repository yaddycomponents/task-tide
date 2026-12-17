import { ActionIcon, Avatar, Box, Group, NavLink, Stack, Text, Tooltip } from '@mantine/core';
import { IconListCheck, IconLogout, IconWaveSine } from '@tabler/icons-react';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuthStore } from '../store';
import styles from './Sidebar.module.css';
import { ThemeToggle } from './ThemeToggle';

interface SidebarProps {
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const clearToken = useAuthStore((state) => state.clearToken);

  function handleLogout() {
    onNavigate?.();
    clearToken();
    queryClient.clear();
    navigate('/login', { replace: true });
  }

  return (
    <Box component="nav" aria-label="Primary navigation" className={styles.sidebar}>
      <Group gap="sm" className={styles.brand}>
        <div className={styles.brandMark} aria-hidden="true">
          <IconWaveSine size={16} stroke={2.2} />
        </div>
        <Text fw={600} size="md">
          TaskTide
        </Text>
      </Group>

      <Stack gap={4} className={styles.navSection}>
        <NavLink
          component={Link}
          to="/tasks"
          label="Tasks"
          leftSection={<IconListCheck size={18} stroke={1.75} />}
          active={pathname.startsWith('/tasks')}
          variant="light"
          color="tide"
          className={styles.navLink}
          onClick={onNavigate}
        />
      </Stack>

      <div className={styles.themeRow}>
        <Text size="sm" c="dimmed">Appearance</Text>
        <ThemeToggle />
      </div>

      <div className={styles.accountBox}>
        <Group justify="space-between" align="center" wrap="nowrap" gap="xs">
          <Group gap="sm" wrap="nowrap">
            <Avatar color="tide" variant="light" radius="xl" size={32}>
              TT
            </Avatar>
            <Box>
              <Text size="sm" fw={600} lh={1.3}>
                GoREST token
              </Text>
              <Text size="xs" c="dimmed" lh={1.3}>
                {token ? 'Signed in' : 'Not signed in'}
              </Text>
            </Box>
          </Group>

          <Tooltip label="Log out" position="right">
            <ActionIcon
              type="button"
              variant="subtle"
              color="gray"
              size="md"
              onClick={handleLogout}
              aria-label="Log out"
            >
              <IconLogout size={16} stroke={1.75} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </div>
    </Box>
  );
}
