import { lazy, Suspense } from 'react';
import { Center, Loader } from '@mantine/core';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppShellLayout } from '../components';
import { LoginPage } from '../pages/Login/LoginPage';
import { NotFoundPage } from '../pages/NotFound/NotFoundPage';
import { TasksPage } from '../pages/Tasks/TasksPage';
import { ProtectedRoute } from './ProtectedRoute';

const TaskFormPage = lazy(() =>
  import('../pages/TaskForm/TaskFormPage').then((m) => ({
    default: m.TaskFormPage,
  }))
);

const TaskDetailPage = lazy(() =>
  import('../pages/TaskDetail/TaskDetailPage').then((m) => ({
    default: m.TaskDetailPage,
  }))
);

function RouteFallback() {
  return (
    <Center py="xl">
      <Loader size="sm" />
    </Center>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShellLayout />}>
              <Route path="/" element={<Navigate to="/tasks" replace />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/tasks/new" element={<TaskFormPage />} />
              <Route path="/tasks/:id" element={<TaskDetailPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
