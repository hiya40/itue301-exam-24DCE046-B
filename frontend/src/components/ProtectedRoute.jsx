import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ role }) {
  const { token, role: currentRole } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (role && currentRole !== role) {
    return <Navigate to={currentRole === 'doctor' ? '/doctor' : '/my-appointments'} replace />;
  }
  return <Outlet />;
}
