import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { CampusSubpageWrapper } from '../components/campus/CampusSubpageWrapper';
import { StudentLayout } from '../pages/student/StudentLayout';
import { StudentCoursesPage } from '../pages/student/StudentCoursesPage';

export function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < breakpoint : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [breakpoint]);

  return isMobile;
}

/**
 * Mobile Phone Route (/courses):
 * - If not logged in -> redirect to /login
 * - If computer (>= 768px) -> redirect to /student/courses
 * - If phone (< 768px) -> render CampusSubpageWrapper with bottom nav + StudentCoursesPage
 */
export const CoursesMobileRoute: React.FC = () => {
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const location = useLocation();
  const isMobile = useIsMobile();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isMobile) {
    const target = location.pathname.replace(/^\/courses/, '/student/courses');
    return <Navigate to={target} replace />;
  }

  return (
    <CampusSubpageWrapper activeTab="course">
      <StudentCoursesPage />
    </CampusSubpageWrapper>
  );
};

/**
 * Desktop Computer Route (/student/courses):
 * - If not logged in -> redirect to /login
 * - If phone (< 768px) -> redirect to /courses
 * - If computer (>= 768px) -> render StudentLayout + StudentCoursesPage
 */
export const StudentCoursesDesktopRoute: React.FC = () => {
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const location = useLocation();
  const isMobile = useIsMobile();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (isMobile) {
    const target = location.pathname.replace(/^\/student\/courses/, '/courses');
    return <Navigate to={target} replace />;
  }

  return (
    <StudentLayout>
      <StudentCoursesPage />
    </StudentLayout>
  );
};

/**
 * Responsive redirect for legacy /activities routes
 */
export const ActivitiesResponsiveRedirect: React.FC = () => {
  const isMobile = useIsMobile();
  return <Navigate to={isMobile ? '/courses' : '/student/courses'} replace />;
};

