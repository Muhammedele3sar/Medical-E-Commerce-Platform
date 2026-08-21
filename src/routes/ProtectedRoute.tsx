import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface ProtectedRouteProps {
  allowedRoles?: string[];
  /** Custom redirect path (e.g. '/login?redirect=/checkout') */
  redirectTo?: string;
  /** @deprecated use redirectTo */
  redirectPath?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  redirectTo,
  redirectPath = '/login',
}) => {
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  const loginUrl = redirectTo || redirectPath;

  if (!isAuthenticated || !user) {
    return <Navigate to={loginUrl} state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const hasRole = allowedRoles.includes(user.role);
    const isSuperAdmin = user.role === 'super_admin' || user.permissions?.includes('all');
    
    if (!hasRole && !isSuperAdmin) {
      return <Navigate to="/login" state={{ from: location, adminRequired: true }} replace />;
    }
  }

  return <Outlet />;
};
