import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';

export function AdminRouteGuard() {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <p>Checking session...</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
