import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthStore } from '../../store/authStore';
import { HOME_PATH } from '../../routes';

// The shape ProtectedRoute puts in location.state when it redirects to /login.
type RedirectState = { from: { pathname: string; search: string } };

// location.state can hold anything, so check its shape before trusting it.
function isRedirectState(state: unknown): state is RedirectState {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return false;
  }
  const { from } = state;
  return (
    typeof from === 'object' &&
    from !== null &&
    'pathname' in from &&
    typeof from.pathname === 'string' &&
    'search' in from &&
    typeof from.search === 'string'
  );
}

// Mirror of ProtectedRoute, for pages only logged-out users should see (/login).
// With a token, send the user into the app: back to the page they wanted, or home.
// This is the only place that redirects after login, so there's no race with LoginPage.
export function GuestRoute() {
  const token = useAuthStore((state) => state.token);
  const location = useLocation();

  if (token) {
    const redirectTo = isRedirectState(location.state)
      ? location.state.from.pathname + location.state.from.search
      : HOME_PATH;
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
