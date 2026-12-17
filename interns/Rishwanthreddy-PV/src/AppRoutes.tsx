import { Button, Container, Stack, Text, Title } from '@mantine/core'
import { lazy } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router'
import { TasksLayout } from './App'
import { RequireSession } from './components/RequireSession'
import { LoginPage } from './pages/LoginPage'
import { useSessionStore } from './store/session'

const TasksPage = lazy(() => import('./pages/TasksPage'))
const TaskDetailPage = lazy(() => import('./pages/TaskDetailPage')) // Load only when needed

export function AppRoutes() {
  const hasSession = useSessionStore((state) => state.token !== null)

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireSession hasSession={hasSession} />}>
        <Route index element={<Navigate to="/tasks" replace />} />
        <Route path="tasks" element={<TasksLayout />}>
          <Route index element={<TasksPage />} />
          <Route path="new" element={<Navigate to="/tasks" replace />} />
          <Route path=":id" element={<TaskDetailPage />} />
        </Route>
        <Route
          path="*"
          element={
            <Container component="main" py="xl">
              <Stack align="flex-start">
                <Title order={1}>Page not found</Title>
                <Text>The page you requested could not be found.</Text>
                <Button component={Link} to="/tasks">Back to Tasks</Button>
              </Stack>
            </Container>
          }
        />
      </Route>
    </Routes>
  )
}
