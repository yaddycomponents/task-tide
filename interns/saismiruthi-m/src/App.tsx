import { lazy, Suspense, type ReactNode } from 'react';
import { AppShell, Burger, Group, Skeleton, Stack, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Navigate, Outlet, Route, Routes } from 'react-router';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Sidebar } from './components/Sidebar/Sidebar';
import { LoginPage } from './pages/Login';
import { NotFoundPage } from './pages/NotFound';

const TasksPage = lazy(() => import('./pages/Tasks').then((page) => ({ default: page.TasksPage })));
const TaskFormPage = lazy(() =>
  import('./pages/TaskForm').then((page) => ({ default: page.TaskFormPage }))
);
const TaskDetailPage = lazy(() =>
  import('./pages/TaskDetail').then((page) => ({ default: page.TaskDetailPage }))
);

function LazyPage({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <Stack gap="md" aria-label="Loading page">
          <Skeleton height={34} width={220} />
          <Skeleton height={220} radius="md" />
        </Stack>
      }
    >
      {children}
    </Suspense>
  );
}

function AppLayout() {
  const [opened, { toggle }] = useDisclosure();

  return (
    <AppShell
      padding="lg"
      header={{ height: { base: 56, sm: 0 } }}
      navbar={{
        width: 216,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
    >
      <AppShell.Header hiddenFrom="sm">
        <Group h="100%" px="md">
          <Burger opened={opened} onClick={toggle} size="sm" aria-label="Toggle navigation" />
          <Text fw={700}>TaskTide</Text>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="sm">
        <Sidebar />
      </AppShell.Navbar>

      <AppShell.Main bg="gray.0">
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/tasks" replace />} />
          <Route
            path="/tasks"
            element={
              <LazyPage>
                <TasksPage />
              </LazyPage>
            }
          />
          <Route path="/tasks/new" element={<LazyPage><TaskFormPage /></LazyPage>} />
          <Route path="/tasks/:id/edit" element={<LazyPage><TaskFormPage /></LazyPage>} />
          <Route path="/tasks/:id" element={<LazyPage><TaskDetailPage /></LazyPage>} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
