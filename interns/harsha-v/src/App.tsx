
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppLayout, ProtectedRoute } from './components';
import { LoginPage } from './pages/Login';
import { NotFoundPage } from './pages/NotFound';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { TaskDetailPage } from './pages/TaskDetail';
import { TaskFormPage } from './pages/TaskForm';
import { TasksPage } from './pages/Tasks';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public route - no sidebar */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            {/* Redirect root to tasks */}
            <Route index element={<Navigate to="/tasks" replace />} />

            {/* Simple protected placeholders; the project scope remains Tasks. */}
            <Route path="dashboard" element={<PlaceholderPage title="Dashboard" />} />
            <Route path="board" element={<PlaceholderPage title="Board" />} />
            <Route path="people" element={<PlaceholderPage title="People" />} />

            {/* Tasks list and create form */}
            <Route path="tasks" element={<TasksPage />} />
            <Route path="tasks/new" element={<TaskFormPage />} />
            <Route path="tasks/:id/edit" element={<TaskFormPage />} />
            <Route path="tasks/:id" element={<TaskDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
