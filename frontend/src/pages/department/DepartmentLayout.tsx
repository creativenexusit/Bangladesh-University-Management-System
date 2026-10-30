import React from 'react';
import { useParams, Outlet } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import { PortalLayout, NavItem } from '../../components/layout/PortalLayout';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { DEPARTMENTS_DATA } from './components/DepartmentSwitcher';
import {
  Home,
  FileSpreadsheet,
  Users,
  DoorOpen,
  Layers,
  RefreshCw,
  BookOpen,
  Calendar,
} from 'lucide-react';

interface DepartmentLayoutProps {
  children?: React.ReactNode;
}

export const DepartmentLayout: React.FC<DepartmentLayoutProps> = ({ children }) => {
  const { deptmentshort, deptCode } = useParams<{ deptmentshort?: string; deptCode?: string }>();
  const { user } = useAppSelector((state) => state.auth);
  const rawCode = (deptmentshort || deptCode || 'cse').toLowerCase().trim();
  const currentDept = DEPARTMENTS_DATA[rawCode] || {
    code: rawCode,
    shortName: rawCode.toUpperCase(),
    name: `${rawCode.toUpperCase()} Department`,
  };

  // Use auth state name for the signed-in dept admin when available
  const headName = user?.name || currentDept.headName;

  const departmentNavItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Department Overview',
      shortLabel: 'Overview',
      path: `/deptment/${currentDept.code}`,
      icon: Home,
    },
    {
      id: 'batches',
      label: 'Batches',
      shortLabel: 'Batches',
      path: `/deptment/${currentDept.code}/batches`,
      icon: Layers,
    },
    {
      id: 'courses',
      label: 'Courses',
      shortLabel: 'Courses',
      path: `/deptment/${currentDept.code}/courses`,
      icon: Layers,
    },
    {
      id: 'class-routine',
      label: 'Class Routine',
      shortLabel: '',
      path: `/deptment/${currentDept.code}/class-routine`,
      icon: Layers,
    },
    {
      id: 'exam-routine',
      label: 'Exam Routine',
      shortLabel: '',
      path: `/deptment/${currentDept.code}/exam-routine`,
      icon: Layers,
    },
    {
      id: 'curriculum',
      label: 'Curriculum Plan',
      shortLabel: 'Curriculum',
      path: `/deptment/${currentDept.code}/curriculum`,
      icon: Layers,
    },
    {
      id: 'students',
      label: 'Students ',
      shortLabel: 'Students',
      path: `/deptment/${currentDept.code}/students`,
      icon: Users,
    },
    {
      id: 'faculty',
      label: 'Teachers & Faculty',
      shortLabel: 'Teachers',
      path: `/deptment/${currentDept.code}/faculty`,
      icon: Users,
    },
    {
      id: 'registration',
      label: 'Course Registrations',
      shortLabel: 'Registration',
      path: `/deptment/${currentDept.code}/course-registration`,
      icon: FileSpreadsheet,
    },
    {
      id: 'routine-matrix',
      label: 'Routine Matrix',
      shortLabel: 'Matrix',
      path: `/deptment/${currentDept.code}/routine-matrix`,
      icon: FileSpreadsheet,
    },
    {
      id: 'clearance',
      label: 'Semester Reset',
      shortLabel: 'Reset',
      path: `/deptment/${currentDept.code}/clearance`,
      icon: RefreshCw,
    },
  ];

  return (
    <ProtectedRoute allowedRoles={['DEPT_ADMIN', 'CENTRAL_ADMIN']}>
      <PortalLayout
        portalTitle={`Dept. Head • ${currentDept.shortName}`}
        portalBadge={currentDept.shortName}
        portalTheme="red"
        navItems={departmentNavItems}
        userProfileName={headName}
        userProfileBadge={currentDept.headDesignation}
        userSubinfo={currentDept.location}
      >
        {children ?? <Outlet />}
      </PortalLayout>
    </ProtectedRoute>
  );
};

export default DepartmentLayout;
