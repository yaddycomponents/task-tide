// Shows the TaskTide logo, a task search, the navigation links and the account row.
import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ActionIcon,
  AppShell,
  Avatar,
  Button,
  Group,
  NavLink,
  Text,
  TextInput,
} from '@mantine/core'
import { useHotkeys } from '@mantine/hooks'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuthStore } from '../store/authStore'
import {
  BoardIcon,
  HomeIcon,
  ListIcon,
  Logomark,
  LogoutIcon,
  SearchIcon,
  UsersIcon,
} from './Icons'
import classes from './Sidebar.module.css'

const links = [
  { label: 'Dashboard', href: '/dashboard', icon: <HomeIcon /> },
  { label: 'Board', href: '/board', icon: <BoardIcon /> },
  { label: 'Tasks', href: '/tasks', icon: <ListIcon /> },
  { label: 'People', href: '/people', icon: <UsersIcon /> },
]

type SidebarProps = {
  onClose: () => void
}

export function Sidebar({ onClose }: SidebarProps) {
  const logout = useAuthStore((state) => state.logout)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchText, setSearchText] = useState('')
  const searchInput = useRef<HTMLInputElement>(null)

  // Ctrl+K (⌘K on a Mac) jumps to the search box, as the hint in the design says
  useHotkeys([['mod+K', () => searchInput.current?.focus()]])

  // Enter in the search box opens the Tasks page filtered by the text
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = searchText.trim()
    navigate(text ? `/tasks?search=${encodeURIComponent(text)}` : '/tasks')
    setSearchText('')
    onClose()
  }

  function handleLogout() {
    logout()
    // Clear server data before another person can sign in on this browser.
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <Button hiddenFrom="sm" variant="subtle" onClick={onClose}>
        Close menu
      </Button>

      <Group className={classes.logo} gap={10} wrap="nowrap">
        <Logomark className={classes.logomark} />
        <Text className={classes.logoText}>TaskTide</Text>
      </Group>

      <form onSubmit={handleSearch} role="search">
        <TextInput
          ref={searchInput}
          aria-label="Search tasks"
          placeholder="Search"
          leftSection={<SearchIcon />}
          rightSection={<span className={classes.shortcut}>⌘K</span>}
          rightSectionWidth={44}
          classNames={{
            input: classes.searchInput,
            section: classes.searchSection,
          }}
          value={searchText}
          onChange={(event) => setSearchText(event.currentTarget.value)}
        />
      </form>

      {/* Fill the available height to push the account row down. */}
      <AppShell.Section
        component="nav"
        aria-label="Main navigation"
        grow
        className={classes.nav}
      >
        {links.map((link) => (
          // component={Link} renders a real <a> but navigates without reloading the page
          <NavLink
            key={link.href}
            component={Link}
            to={link.href}
            label={link.label}
            leftSection={link.icon}
            // startsWith keeps "Tasks" highlighted on /tasks/42 and /tasks/new too
            active={location.pathname.startsWith(link.href)}
            onClick={onClose}
            classNames={{
              root: classes.navLink,
              label: classes.navLabel,
              section: classes.navIcon,
            }}
          />
        ))}
      </AppShell.Section>

      <Group className={classes.account} gap="sm" wrap="nowrap">
        {/* YT means "your token", matching the design without implying a user identity. */}
        <Avatar
          size={40}
          classNames={{ placeholder: classes.accountAvatar }}
          aria-hidden="true"
        >
          YT
        </Avatar>
        <div className={classes.accountText}>
          <Text className={classes.accountName}>GoREST token</Text>
          <Text className={classes.accountStatus}>Signed in</Text>
        </div>
        <ActionIcon
          variant="subtle"
          color="gray"
          size={32}
          className={classes.logout}
          onClick={handleLogout}
          aria-label="Log out"
        >
          <LogoutIcon />
        </ActionIcon>
      </Group>
    </>
  )
}
