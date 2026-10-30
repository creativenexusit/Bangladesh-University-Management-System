import React from 'react';
import { Route, Navigate } from 'react-router-dom';
import { CommonPortalPage } from '../pages/common/CommonPortalPage';
import { LoginPage } from '../pages/identity/LoginPage';

export const AuthRoutes = (
  <React.Fragment key="auth-routes">
    {/* Common Portal Landing */}
    <Route path="/portal" element={<CommonPortalPage />} />

    {/* Fallback 404 Route */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </React.Fragment>
);

export default AuthRoutes;
