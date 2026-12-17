import {
  ActionIcon,
  Avatar,
  Box,
  Divider,
  Group,
  NavLink,
  Text,
  TextInput,
} from '@mantine/core';
import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { NavLink as RouterNavLink, useLocation, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store';
import { useTaskFilters } from '../../hooks';
import {
  BoardIcon,
  DashboardIcon,
  LogoutIcon,
  PeopleIcon,
  SearchIcon,
  TasksIcon,
} from './SidebarIcons';
import { Logo } from '../Logo/Logo';
import classes from './Sidebar.module.css';

interface SidebarProps {
  onNavigate?: () => void;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { to: '/board', label: 'Board', Icon: BoardIcon },
  { to: '/tasks', label: 'Tasks', Icon: TasksIcon },
  { to: '/people', label: 'People', Icon: PeopleIcon },
] as const;

function SidebarSearch({
  inputRef,
  submitSearch,
  onNavigate,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  submitSearch: (value: string) => void;
  onNavigate?: () => void;
}) {
  const [searchValue, setSearchValue] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!searchValue.trim()) return;

    submitSearch(searchValue);
    setSearchValue('');
    onNavigate?.();
  };

  return (
    <form
      role="search"
      aria-label="Search tasks"
      className={classes.searchWrap}
      onSubmit={handleSubmit}
    >
      <TextInput
        ref={inputRef}
        type="search"
        placeholder="Search"
        aria-label="Search tasks"
        value={searchValue}
        onChange={(event) => setSearchValue(event.currentTarget.value)}
        leftSection={<SearchIcon width={20} height={20} />}
        rightSection={<span className={classes.shortcutKey}>⌘K</span>}
        leftSectionWidth={40}
        rightSectionWidth={46}
        classNames={{ input: classes.searchInputInput }}
      />
    </form>
  );
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const clearToken = useAuthStore((state) => state.clearToken);
  const { submitSearch } = useTaskFilters();
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (event.key === 'Escape' && document.activeElement === searchInputRef.current) {
        event.preventDefault();
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const handleLogout = () => {
    clearToken();
    queryClient.clear();
    onNavigate?.();
    navigate('/login', { replace: true });
  };

  return (
    <Box className={classes.sidebar}>
      <div className={classes.brandRow}>
        <Logo />
      </div>

      <SidebarSearch
        inputRef={searchInputRef}
        submitSearch={submitSearch}
        onNavigate={onNavigate}
      />

      <nav aria-label="Main navigation" className={classes.navList}>
        {NAV_ITEMS.map(({ to, label, Icon }) => {
          const isActive =
            to === '/tasks'
              ? pathname === '/tasks' || pathname.startsWith('/tasks/')
              : pathname === to;

          return (
            <NavLink
              key={to}
              component={RouterNavLink}
              to={to}
              label={label}
              leftSection={<Icon />}
              active={isActive}
              onClick={onNavigate}
              classNames={{
                root: classes.navLink,
                label: classes.navLabel,
                section: classes.navSection,
              }}
            />
          );
        })}
      </nav>

      <Box className={classes.footer}>
        <Divider color="#E9EAEB" />
        <Group gap="sm" wrap="nowrap" className={classes.accountRow}>
          <Avatar
            size={40}
            radius="xl"
            classNames={{ root: classes.avatar, placeholder: classes.avatar }}
          >
            YT
          </Avatar>
          <Box className={classes.accountMeta}>
            <Text className={classes.accountTitle} truncate="end">
              GoREST token
            </Text>
            <Text className={classes.accountSubtitle} truncate="end">
              Signed in
            </Text>
          </Box>
          <ActionIcon
            variant="subtle"
            color="gray"
            size="lg"
            aria-label="Log out"
            onClick={handleLogout}
          >
            <LogoutIcon />
          </ActionIcon>
        </Group>
      </Box>
    </Box>
  );
}
