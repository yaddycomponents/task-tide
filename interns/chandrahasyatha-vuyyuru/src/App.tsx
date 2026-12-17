import { Suspense, lazy } from 'react';
import { Center, Loader } from '@mantine/core';
import { Navigate, Route, Routes } from 'react-router';
import { AppLayout, ProtectedRoute } from './components';

const LoginPage = lazy(() =>
  import('./pages/Login').then((module) => ({ default: module.LoginPage }))
);
const TasksPage = lazy(() =>
  import('./pages/Tasks').then((module) => ({ default: module.TasksPage }))
);
const TaskFormPage = lazy(() =>
  import('./pages/TaskForm').then((module) => ({ default: module.TaskFormPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFound').then((module) => ({ default: module.NotFoundPage }))
);

function RouteFallback() {
  return (
    <Center mih="50dvh">
      <Loader color="tide" size="sm" aria-label="Loading page" />
    </Center>
  );
}

function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/tasks" replace />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/tasks/new" element={<Navigate to="/tasks?new=1" replace />} />
            <Route path="/tasks/:id" element={<TaskFormPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default App;
