import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Loader from './Loader';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, role, authLoading } = useSelector((s) => s.auth);

  if (authLoading) return <Loader fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to="/unauthorized" replace />;
  return children;
}
