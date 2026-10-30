import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';

// Route Groups (existing, unmodified)
import { GeneralRoutes } from './GeneralRoutes';
import { StudentRoutes } from './StudentRoutes';
import { TeacherRoutes } from './TeacherRoutes';
import { DepartmentRoutes } from './DepartmentRoutes';
import { AdminRoutes } from './AdminRoutes';
import { AuthRoutes } from './AuthRoutes';

import { LoginPage } from '../pages/identity/LoginPage';

/**
 * AppRoutes — Centralized routing with role-based access control.
 *
 * Uses ProtectedRoute wrappers around entire route groups:
 *   /admin/*        → CENTRAL_ADMIN only
 *   /deptment/*     → DEPT_ADMIN or CENTRAL_ADMIN
 *   /dept-head/*    → DEPT_ADMIN or CENTRAL_ADMIN
 *   /teacher/dashboard, /teacher/portal → TEACHER or above
 *   General + mobile app views remain public
 */
export const AppRoutes: React.FC = () => {
  const auth = useAppSelector((state) => state.auth);

  // Redirect already-authenticated users away from /login
  const isAuthenticated = auth.isAuthenticated && !!auth.user;

  return (
    <Routes>
      {/* ── PUBLIC / GENERAL ROUTES (no auth required) ── */}
      {GeneralRoutes}

      {/* ── STUDENT ROUTES (mobile app views public; portal pages guarded inside) ── */}
      {StudentRoutes}

      {/* ── TEACHER ROUTES (mobile app views public; dashboard guarded inside) ── */}
      {TeacherRoutes}

      {/* ── DEPARTMENT ADMIN ROUTES (guarded) ── */}
      {DepartmentRoutes}

      {/* ── CENTRAL ADMIN ROUTES (guarded) ── */}
      {AdminRoutes}

      {/* ── AUTH ROUTES ── */}
      {/* Redirect already-authenticated users from /login to their dashboard, otherwise render LoginPage */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            (() => {
              const role = auth.user!.role;
              const dept = (auth.user?.departmentCode || 'cse').toLowerCase();
              if (role === 'CENTRAL_ADMIN') return <Navigate to="/admin" replace />;
              if (role === 'DEPT_ADMIN') return <Navigate to={`/deptment/${dept}`} replace />;
              if (role === 'TEACHER') return <Navigate to="/teacher/dashboard" replace />;
              if (role === 'STUDENT') return <Navigate to="/student/portal" replace />;
              return <Navigate to="/" replace />;
            })()
          ) : (
            <LoginPage />
          )
        }
      />
      {AuthRoutes}
    </Routes>
  );
};

export default AppRoutes;
