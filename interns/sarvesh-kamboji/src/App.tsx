
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { ProtectedRoute } from './components/ProtectedRoute.tsx'
import { TaskTideShell } from './components/TaskTideShell/TaskTideShell.tsx'

const LoginPage = lazy(() => import('./pages/Login/LoginPage.tsx').then(m => ({ default: m.LoginPage })))
const NotFoundPage = lazy(() => import('./pages/NotFound/NotFoundPage.tsx').then(m => ({ default: m.NotFoundPage })))
const TasksPage = lazy(() => import('./pages/Tasks/TasksPage.tsx').then(m => ({ default: m.TasksPage })))
const NewTaskPage = lazy(() => import('./pages/TaskForm/NewTaskPage.tsx').then(m => ({ default: m.NewTaskPage })))
const TaskDetailsPage = lazy(() => import('./pages/TaskForm/TaskDetailsPage.tsx').then(m => ({ default: m.TaskDetailsPage })))

function App() {
  return (
    <Suspense fallback={<div>Loading page...</div>}>
      <Routes>
        <Route element={<LoginPage />} path="/login" />

        <Route element={<ProtectedRoute />}>
          <Route element={<TaskTideShell />}>
            <Route element={<Navigate replace to="/tasks" />} index />
            <Route element={<TasksPage />} path="/tasks" />
            <Route element={<NewTaskPage />} path="/tasks/new" />
            <Route element={<TaskDetailsPage />} path="/tasks/:id" />
          </Route>
        </Route>

        <Route element={<NotFoundPage />} path="*" />
      </Routes>
    </Suspense>
  )
}

export default App
