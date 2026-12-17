import { AppShell, Burger, Group, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Outlet } from 'react-router';
import { Sidebar } from '../Sidebar/Sidebar';

// Layout route: the frame shared by every logged-in page.
// The matched child route renders where <Outlet /> is.
export function AppLayout() {
  const [opened, { toggle, close }] = useDisclosure();

  return (
    <AppShell
      header={{ height: { base: 56, sm: 0 } }}
      navbar={{ width: 240, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="lg"
    >
      {/* The header only shows on phones, to open the sidebar. */}
      <AppShell.Header hiddenFrom="sm">
        <Group h="100%" px="md" gap="sm">
          <Burger opened={opened} onClick={toggle} size="sm" aria-label="Toggle navigation" />
          <Text fw={700}>TaskTide</Text>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar aria-label="Main navigation">
        <Sidebar onNavigate={close} />
      </AppShell.Navbar>
    
      <AppShell.Main>
        <Outlet />     
      </AppShell.Main>
    </AppShell>
  );
}
