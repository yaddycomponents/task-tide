import { Avatar, NavLink, Text } from '@mantine/core';
import { NavLink as RouterNavLink, useLocation } from 'react-router';
import classes from './Sidebar.module.css';

const links = [
  { label: 'Board', to: '/board' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Tasks', to: '/tasks' },
  { label: 'People', to: '/people' },
];

type SidebarProps = {
  /** Called after a link is clicked, so the phone drawer can close. */
  onNavigate?: () => void;
};

export function Sidebar({ onNavigate }: SidebarProps) {
  const { pathname } = useLocation();

  return (
    <div className={classes.sidebar}>
      <div className={classes.logo}>
        <span className={classes.logoMark} aria-hidden="true">
          T
        </span>
        <Text component="span" fw={700} size="lg">
          TaskTide
        </Text>
      </div>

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
        <Avatar color="tide" radius="xl" />
        <div>
          <Text size="sm" fw={600}>
            Not signed in
          </Text>
          <Text size="xs" c="dimmed">
            Log in with your GoREST token
          </Text>
        </div>
      </div>
    </div>
  );
}
