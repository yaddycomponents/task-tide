import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthStore } from '../../store/authStore';

// Guard for every logged-in page. The decision is made during render,
// so with no token nothing protected is ever rendered, not even for a frame.
export function ProtectedRoute() {
  const token = useAuthStore((state) => state.token);
  const location = useLocation();
  //gives the current location object, which contains information 
  // about the current URL and can be used to redirect the user back to their intended destination after login.

  if (!token) {
    // Remember where the user was heading so login can send them back.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
