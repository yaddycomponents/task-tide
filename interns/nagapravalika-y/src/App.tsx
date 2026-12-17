import { Center, Loader } from '@mantine/core';
import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppLayout, ProtectedRoute } from './components';

const LoginPage = lazy(() => import('./pages/Login/LoginPage'));
const TasksPage = lazy(() => import('./pages/Tasks/TasksPage'));
const TaskFormPage = lazy(() => import('./pages/TaskForm/TaskFormPage'));
const NotFoundPage = lazy(() => import('./pages/NotFound/NotFoundPage'));

function PageFallback() {
  return (
    <Center mih="100dvh">
      <Loader color="tide" />
    </Center>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/tasks" replace />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/tasks/new" element={<TaskFormPage />} />
              <Route path="/tasks/:id" element={<TaskFormPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
