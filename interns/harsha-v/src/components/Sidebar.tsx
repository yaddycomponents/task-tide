import { useState } from 'react';
import {
  ActionIcon,
  Avatar,
  Box,
  Button,
  Group,
  NavLink,
  Text,
  TextInput,
  useMantineColorScheme,
} from '@mantine/core';
import { useQueryClient } from '@tanstack/react-query';
import {
  House,
  List,
  LogOut,
  Moon,
  Search,
  Sun,
  UsersRound,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuthStore } from '../store';
import styles from './Sidebar.module.css';

function BoardIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="29 206 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M31.75 207.333H33.4167C34.107 207.333 34.6667 207.893 34.6667 208.583V219.417C34.6667 220.107 34.107 220.667 33.4167 220.667H31.75C31.0596 220.667 30.5 220.107 30.5 219.417V208.583C30.5 207.893 31.0596 207.333 31.75 207.333Z" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M37.5833 207.333H39.2499C39.9403 207.333 40.4999 207.893 40.4999 208.583V215.25C40.4999 215.94 39.9403 216.5 39.2499 216.5H37.5833C36.8929 216.5 36.3333 215.94 36.3333 215.25V208.583C36.3333 207.893 36.8929 207.333 37.5833 207.333Z" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M43.4167 207.333H44.2501C44.9404 207.333 45.5001 207.893 45.5001 208.583V211.917C45.5001 212.607 44.9404 213.167 44.2501 213.167H43.4167C42.7264 213.167 42.1667 212.607 42.1667 211.917V208.583C42.1667 207.893 42.7264 207.333 43.4167 207.333Z" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', Icon: House },
  { label: 'Board', to: '/board', Icon: BoardIcon },
  { label: 'Tasks', to: '/tasks', Icon: List },
  { label: 'People', to: '/people', Icon: UsersRound },
];

export function Sidebar() {
  const { pathname } = useLocation();
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const [searchText, setSearchText] = useState('');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const clearToken = useAuthStore((state) => state.clearToken);
  const filteredNavItems = NAV_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(searchText.trim().toLowerCase())
  );
  const nextColorScheme = colorScheme === 'dark' ? 'light' : 'dark';

  function handleLogout() {
    clearToken();
    queryClient.clear();
    navigate('/login', { replace: true });
  }
  return (
    <Box component="nav" aria-label="Primary navigation" className={styles.sidebar}>
      <div className={styles.logoRow}>
        <div className={styles.logoMark} aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 19.5C10.5 15 12.5 15 16 19.5C19.5 24 21.5 24 25 19.5" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M7 12.5C10.5 8 12.5 8 16 12.5C19.5 17 21.5 17 25 12.5" stroke="white" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </div>
        <div className={styles.brandTitle}>
          <Text size="md" fw={700} lh={1.2}>
            TaskTide
          </Text>
        </div>
        <ActionIcon
          variant="subtle"
          color="gray"
          aria-label={`Switch to ${nextColorScheme} theme`}
          title={`Switch to ${nextColorScheme} theme`}
          onClick={() => setColorScheme(nextColorScheme)}
        >
          {colorScheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </ActionIcon>
      </div>

      <TextInput
        className={styles.searchInput}
        placeholder="Search"
        leftSection={<Search size={14} />}
        value={searchText}
        onChange={(event) => setSearchText(event.currentTarget.value)}
        size="sm"
        radius="sm"
        aria-label="Search navigation"
      />

      <div className={styles.navList}>
        {filteredNavItems.map((item, index) => {
          const Icon = item.Icon;

          return (
            <NavLink
              key={index}
              component={Link}
              to={item.to}
              label={item.label}
              leftSection={<Icon size={18} />}
              active={item.to === '/tasks' ? pathname.startsWith('/tasks') : pathname === item.to}
              color="tide"
              variant="light"
              className={styles.navLink}
            />
          );
        })}
        {filteredNavItems.length === 0 ? (
          <Text size="xs" c="dimmed" px="xs" py="sm">
            No pages found
          </Text>
        ) : null}
      </div>

      <div className={styles.accountBox}>
        <Group gap="sm" wrap="nowrap">
          <Avatar color="tide" radius="xl" size={32}>
            TT
          </Avatar>
          <div className={styles.accountMeta}>
            <Text size="sm" fw={600} truncate="end">
              GoREST Session
            </Text>
            <Text size="xs" c="dimmed" truncate="end">
              Active session
            </Text>
          </div>
        </Group>

        <Button
          variant="default"
          size="xs"
          fullWidth
          leftSection={<LogOut size={14} />}
          onClick={handleLogout}
        >
          Log out
        </Button>
      </div>
    </Box>
  );
}

