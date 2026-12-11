import { Navigate, Outlet } from 'react-router-dom';
import Loader from '../components/common/Loader';
import { useAuth } from '../hooks/useAuth';
import { getDashboardPathByRole } from '../utils/roleRedirect';

function GuestRoute() {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return <Loader message="Checking authentication..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={getDashboardPathByRole(role)} replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
