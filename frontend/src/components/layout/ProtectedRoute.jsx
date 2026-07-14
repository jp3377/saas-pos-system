import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../ui/Feedback';

export default function ProtectedRoute({ ownerOnly = false }) {
  const { isLoggedIn, isOwner, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;
  if (!isLoggedIn) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (ownerOnly && !isOwner) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
