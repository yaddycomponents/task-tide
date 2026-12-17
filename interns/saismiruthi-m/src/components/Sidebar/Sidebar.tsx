import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Avatar, Box, Button, Group, NavLink, Stack, Text, TextInput } from '@mantine/core';
import {
  IconChecklist,
  IconColumns3,
  IconDashboard,
  IconLogout,
  IconSearch,
  IconUsers,
} from '@tabler/icons-react';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuthStore } from '../../store';
import styles from './Sidebar.module.css';

export function Sidebar() {
  const token = useAuthStore((state) => state.token);
  const logout = useAuthStore((state) => state.logout);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const searchParams = new URLSearchParams(search);
  const currentSearch = searchParams.get('search') ?? '';
  const [searchDraft, setSearchDraft] = useState({ source: currentSearch, value: currentSearch });
  const searchInput = searchDraft.source === currentSearch ? searchDraft.value : currentSearch;
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }

    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams(searchParams);
    const trimmedSearch = searchInput.trim();
    if (trimmedSearch) {
      next.set('search', trimmedSearch);
    } else {
      next.delete('search');
    }
    navigate({ pathname: '/tasks', search: next.toString() ? `?${next.toString()}` : '' });
  }

  function handleLogout() {
    logout();
    queryClient.clear();
    navigate('/login', { replace: true });
  }

  return (
    <Box className={styles.sidebar}>
      <Box>
        <Group gap="sm" className={styles.brand}>
          <img
            src="/tasktide-mark.svg"
            alt=""
            aria-hidden="true"
            width={24}
            height={24}
            className={styles.brandMark}
          />
          <Text size="sm" fw={700}>
            TaskTide
          </Text>
        </Group>

        <form onSubmit={handleSearch}>
          <TextInput
            ref={searchInputRef}
            aria-label="Search tasks"
            placeholder="Search"
            value={searchInput}
            onChange={(event) =>
              setSearchDraft({ source: currentSearch, value: event.currentTarget.value })
            }
            leftSection={<IconSearch size={14} />}
            rightSection={<Text size="xs" c="dimmed">⌘K</Text>}
            className={styles.sidebarSearch}
            size="sm"
          />
        </form>

        <Stack gap={4} className={styles.navList}>
          <NavLink
            component="button"
            type="button"
            disabled
            label="Dashboard"
            leftSection={<IconDashboard size={16} />}
            variant="light"
            color="tide"
          />
          <NavLink
            component="button"
            type="button"
            disabled
            label="Board"
            leftSection={<IconColumns3 size={16} />}
            variant="light"
            color="tide"
          />
          <NavLink
            component={Link}
            to="/tasks"
            label="Tasks"
            leftSection={<IconChecklist size={16} />}
            active={pathname.startsWith('/tasks')}
            variant="light"
            color="tide"
          />
          <NavLink
            component="button"
            type="button"
            disabled
            label="People"
            leftSection={<IconUsers size={16} />}
            variant="light"
            color="tide"
          />
        </Stack>
      </Box>

      <Stack gap="xs" className={styles.accountBox}>
        <Group gap="sm" wrap="nowrap">
          <Avatar size={30} radius="xl" color="tide" variant="light">
            TT
          </Avatar>
          <Box>
            <Text size="xs" fw={600} lh={1.2}>
              GoREST token
            </Text>
            <Text size="xs" c="dimmed" lh={1.2}>
              {token ? 'Signed in' : 'Not signed in'}
            </Text>
          </Box>
          {token && (
            <Button
              type="button"
              variant="subtle"
              size="compact-xs"
              aria-label="Log out"
              onClick={handleLogout}
              className={styles.logoutButton}
            >
              <IconLogout size={15} />
            </Button>
          )}
        </Group>
      </Stack>
    </Box>
  );
}
