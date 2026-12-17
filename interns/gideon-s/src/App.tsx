// Matches the URL to a page. Everything except /login needs a token.
import { Title } from '@mantine/core'
import { Navigate, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Login } from './pages/Login'
import { NotIncluded } from './pages/NotIncluded'
import { TaskDetail } from './tasks/detail/TaskDetail'
import { TaskForm } from './tasks/form/TaskForm'
import { Tasks } from './tasks/list/Tasks'

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          {/* Tasks is the only feature, so "/" goes straight there */}
          <Route index element={<Navigate to="/tasks" replace />} />

          <Route path="tasks" element={<Tasks />} />
          <Route path="tasks/new" element={<TaskForm />} />
          <Route path="tasks/:id" element={<TaskDetail />} />
          <Route path="tasks/:id/edit" element={<TaskForm />} />

          {/* Outside the project scope: same message for all three */}
          <Route path="dashboard" element={<NotIncluded title="Dashboard" />} />
          <Route path="board" element={<NotIncluded title="Board" />} />
          <Route path="people" element={<NotIncluded title="People" />} />
        </Route>
      </Route>

      <Route path="*" element={<Title order={1}>Page not found</Title>} />
    </Routes>
  )
}
