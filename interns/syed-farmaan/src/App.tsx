import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './components/AppLayout/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute/ProtectedRoute';
import { GuestRoute } from './components/GuestRoute/GuestRoute';
import { HOME_PATH } from './routes';
import { BoardPage } from './pages/Board/BoardPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { TasksPage } from './pages/Tasks/TasksPage';
import { PeoplePage } from './pages/People/PeoplePage';
import { LoginPage } from './pages/Login/LoginPage';
import { NotFoundPage } from './pages/NotFound/NotFoundPage';

export default function App() {
  return (
    <Routes>
      {/* Guest-only: with a token, GuestRoute sends you into the app. No sidebar. */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Guard: no token → /login. Everything inside needs a token. */}
      <Route element={<ProtectedRoute />}>
        {/* Layout route: no path, just the frame. Children render in its <Outlet />. */}
        <Route element={<AppLayout />}>
          <Route path="/board" element={<BoardPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/people" element={<PeoplePage />} />
        </Route>
      </Route>

      {/* The bare root sends you to the home page. */}
      <Route path="/" element={<Navigate to={HOME_PATH} replace />} />

      {/* Anything that matched nothing above. */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
