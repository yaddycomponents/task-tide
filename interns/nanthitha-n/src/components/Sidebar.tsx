import { type FormEvent, useState } from 'react';
import { ActionIcon, Box, Text, TextInput } from '@mantine/core';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuthStore } from '../store';
import classes from './Sidebar.module.css';

interface SidebarProps {
  onNavigate?: () => void;
}

type NavIconKind = 'dashboard' | 'board' | 'tasks' | 'people';

const NAV_ITEMS: Array<{ label: string; to: string; icon: NavIconKind }> = [
  { label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
  { label: 'Board', to: '/board', icon: 'board' },
  { label: 'Tasks', to: '/tasks', icon: 'tasks' },
  { label: 'People', to: '/people', icon: 'people' },
];

function NavIcon({ kind }: { kind: NavIconKind }) {
  switch (kind) {
    case 'dashboard':
      return (
        <svg className={classes.navIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
        </svg>
      );
    case 'board':
      return (
        <svg className={classes.navIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="5" height="16" rx="1" />
          <rect x="10" y="4" width="5" height="11" rx="1" />
          <rect x="17" y="4" width="4" height="14" rx="1" />
        </svg>
      );
    case 'tasks':
      return (
        <svg className={classes.navIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <circle cx="4" cy="6" r="1" fill="currentColor" />
          <circle cx="4" cy="12" r="1" fill="currentColor" />
          <circle cx="4" cy="18" r="1" fill="currentColor" />
        </svg>
      );
    case 'people':
      return (
        <svg className={classes.navIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="9" cy="7" r="3" />
          <path d="M3 20v-1a5 5 0 0 1 10 0v1" />
          <circle cx="17" cy="8" r="2.5" />
          <path d="M16 14a4 4 0 0 1 5 4v2" />
        </svg>
      );
  }
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const clearToken = useAuthStore((state) => state.clearToken);
  const [quickSearch, setQuickSearch] = useState('');

  function handleQuickSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = quickSearch.trim();
    navigate(trimmed ? `/tasks?search=${encodeURIComponent(trimmed)}` : '/tasks');
    onNavigate?.();
  }

  function handleLogout() {
    clearToken();
    queryClient.clear();
    onNavigate?.();
    navigate('/login', { replace: true });
  }

  return (
    <Box className={classes.sidebar}>
      <div className={classes.logoRow}>
        <div className={classes.logoMark} aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M3 9c3-3 6 3 9 0s6 3 9 0" />
            <path d="M3 15c3-3 6 3 9 0s6 3 9 0" />
          </svg>
        </div>
        <Text fw={700} size="md">
          TaskTide
        </Text>
      </div>

      <form className={classes.searchForm} onSubmit={handleQuickSearch}>
        <TextInput
          size="xs"
          radius="md"
          placeholder="Search"
          aria-label="Quick search tasks"
          value={quickSearch}
          onChange={(event) => setQuickSearch(event.currentTarget.value)}
          leftSection={
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          }
          rightSection={<span className={classes.shortcutBadge}>⌘K</span>}
          rightSectionWidth={34}
        />
      </form>

      <nav className={classes.navList} aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.to === '/tasks'
              ? pathname === '/tasks' || pathname.startsWith('/tasks/')
              : pathname === item.to;

          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={`${classes.navLink} ${isActive ? classes.navLinkActive : ''}`}
            >
              <NavIcon kind={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className={classes.accountFooter}>
        <div className={classes.accountRow}>
          <div className={classes.accountAvatar} aria-hidden="true">
            TT
          </div>
          <div>
            <Text size="xs" fw={600}>
              GoREST token
            </Text>
            <Text size="xs" c="dimmed">
              Signed in
            </Text>
          </div>
        </div>

        <ActionIcon
          variant="subtle"
          color="gray"
          size="sm"
          aria-label="Log out"
          title="Log out"
          onClick={handleLogout}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </ActionIcon>
      </div>
    </Box>
  );
}
