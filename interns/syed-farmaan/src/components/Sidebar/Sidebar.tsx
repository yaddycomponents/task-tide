import { Avatar, Button, NavLink, Text } from '@mantine/core';
import { useQueryClient } from '@tanstack/react-query';
import { NavLink as RouterNavLink, useLocation } from 'react-router';
import { useAuthStore } from '../../store/authStore';
import { Logo } from '../Logo/Logo';
import classes from './Sidebar.module.css';

// Order matches the Figma design.
const links = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Board', to: '/board' },
  { label: 'Tasks', to: '/tasks' },
  { label: 'People', to: '/people' },
];

type SidebarProps = {
  /** Called after a link is clicked, so the phone drawer can close. */
  onNavigate?: () => void;
};

export function Sidebar({ onNavigate }: SidebarProps) {
  const { pathname } = useLocation();
  const logout = useAuthStore((state) => state.logout);
  const queryClient = useQueryClient();

  function handleLogout() {
    // Forget the token (store + sessionStorage). ProtectedRoute then sends us to /login.
    logout();
    // Drop every cached GoREST response, so the next person on this tab can't see this user's data.
    queryClient.clear();
  }

  return (
    <div className={classes.sidebar}>
      <Logo />

      <div className={classes.links}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            component={RouterNavLink}
            to={link.to}
            label={link.label}
            active={pathname.startsWith(link.to)}
            onClick={onNavigate}
            className={classes.link}
          />
        ))}
      </div>

      <div className={classes.account}>
        <Avatar color="tide" radius="xl" size="md">
          YT
        </Avatar>
        <div className={classes.accountText}>
          <Text size="sm" fw={600}>
            GoREST token
          </Text>
          <Text size="xs" c="dimmed">
            Signed in
          </Text>
        </div>
        <Button variant="subtle" color="gray" size="compact-sm" onClick={handleLogout}>
          Log out
        </Button>
      </div>
    </div>
  );
}
