import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';

type Role = 'CENTRAL_ADMIN' | 'DEPT_ADMIN' | 'TEACHER' | 'STUDENT';

interface ProtectedRouteProps {
  /** One or more roles allowed to access this route */
  allowedRoles: Role[];
  /** Component to render when access is granted */
  children: React.ReactNode;
  /** Where to redirect if not authenticated (defaults to /login) */
  loginPath?: string;
  /** Where to redirect if authenticated but wrong role (defaults to role-specific dashboard) */
  forbiddenPath?: string;
}

/**
 * ProtectedRoute — Guards routes based on authentication state and user role.
 *
 * Usage:
 *   <ProtectedRoute allowedRoles={['CENTRAL_ADMIN']}>
 *     <AdminDashboard />
 *   </ProtectedRoute>
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  children,
  loginPath = '/login',
}) => {
  const auth = useAppSelector((state) => state.auth);
  const location = useLocation();

  // Not authenticated — redirect to login, preserve intended path
  if (!auth.isAuthenticated || !auth.user) {
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  // Authenticated but wrong role — redirect to their correct dashboard
  if (!allowedRoles.includes(auth.user.role)) {
    const dashboardPath = getRoleDashboard(auth.user.role, auth.user.departmentCode || 'cse');
    return <Navigate to={dashboardPath} replace />;
  }

  return <>{children}</>;
};

/** Returns the default dashboard path for a given role */
export function getRoleDashboard(role: Role, deptCode: string = 'cse'): string {
  switch (role) {
    case 'CENTRAL_ADMIN':
      return '/admin';
    case 'DEPT_ADMIN':
      return `/deptment/${(deptCode || 'cse').toLowerCase()}`;
    case 'TEACHER':
      return '/teacher/dashboard';
    case 'STUDENT':
      return '/student/portal';
    default:
      return '/';
  }
}

export default ProtectedRoute;
