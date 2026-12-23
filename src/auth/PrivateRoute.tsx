import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { LOGIN } from 'constants/routes';
import { useAuth } from './AuthProvider';

export default function PrivateRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to={LOGIN} state={{ from: location }} replace />;
  return <>{children}</>;
}
