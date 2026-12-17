// Keeps the sidebar beside whichever page matches the current URL.
import { useState } from 'react'
import { AppShell, Burger } from '@mantine/core'
import { Outlet } from 'react-router'
import { Sidebar } from './Sidebar'
import classes from './Layout.module.css'

export function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <AppShell
      navbar={{
        width: 296,
        breakpoint: 'sm',
        collapsed: { mobile: !isMenuOpen },
      }}
    >
      <AppShell.Navbar className={classes.navbar}>
        <Sidebar onClose={() => setIsMenuOpen(false)} />
      </AppShell.Navbar>

      <AppShell.Main className={classes.main}>
        <Burger
          hiddenFrom="sm"
          aria-label="Open navigation"
          opened={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
          mb="md"
        />
        {/* The page that matches the URL renders here */}
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}
