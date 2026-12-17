import { AppShell, Burger, Group, Stack, Text, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { ProtectedRoute, Sidebar } from './components';
import { Logo } from './components/Logo/Logo';
import { LoginPage } from './pages/Login';
import { NotFoundPage } from './pages/NotFound';
import { TaskDetailPage } from './pages/TaskDetail';
import { TaskFormPage } from './pages/TaskForm';
import { TasksPage } from './pages/Tasks';
import classes from './App.module.css';

function AppLayout() {
  const [opened, { toggle, close }] = useDisclosure();

  return (
    <AppShell
      padding="xl"
      withBorder={false}
      header={{ height: { base: 56, sm: 0 } }}
      navbar={{
        width: { sm: 240, lg: 296 },
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      classNames={{
        navbar: classes.navbar,
        header: classes.header,
        main: classes.main,
      }}
    >
      <AppShell.Header hiddenFrom="sm">
        <Group h="100%" px="md">
          <Burger
            opened={opened}
            onClick={toggle}
            size="sm"
            aria-label="Toggle navigation"
            aria-expanded={opened}
            aria-controls="app-navigation"
            className={classes.burger}
          />
          <Logo />
        </Group>
      </AppShell.Header>

      <AppShell.Navbar id="app-navigation">
        <Sidebar onNavigate={close} />
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}

function ComingSoonPage({ title }: { title: string }) {
  return (
    <Stack gap="xs" className={classes.comingSoon}>
      <Title order={2}>{title}</Title>
      <Text c="dimmed" size="sm">
        Coming soon — bonus screen outside the core Tasks slice.
      </Text>
    </Stack>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/tasks" replace />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/tasks/new" element={<TaskFormPage />} />
            <Route path="/tasks/:id/edit" element={<TaskFormPage />} />
            <Route path="/tasks/:id" element={<TaskDetailPage />} />
            <Route path="/dashboard" element={<ComingSoonPage title="Dashboard" />} />
            <Route path="/board" element={<ComingSoonPage title="Board" />} />
            <Route path="/people" element={<ComingSoonPage title="People" />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
