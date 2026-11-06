import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import { PortalLayout, NavItem } from '../../components/layout/PortalLayout';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import {
  ShieldCheck,
  Building,
  Building2,
  DoorOpen,
  Server,
  Users,
  Layers,
  GraduationCap,
  BookOpen,
  FileSpreadsheet,
  ArrowRight,
} from 'lucide-react';

interface CentralAdminLayoutProps {
  children?: React.ReactNode;
}

export const CentralAdminLayout: React.FC<CentralAdminLayoutProps> = ({ children }) => {
  const { user } = useAppSelector(state => state.auth);
  const navigate = useNavigate();

  const customHeaderAction = (
    <div className="flex items-center gap-2">
      <button
        onClick={() => navigate('/deptment/cse')}
        className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-medium text-xs transition-colors cursor-pointer flex items-center gap-1"
        title="Switch to CSE Department Admin View"
      >
        <span>Dept View</span>
        <ArrowRight className="w-3 h-3 opacity-70" />
      </button>
      <button
        onClick={() => navigate('/')}
        className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-medium text-xs transition-colors cursor-pointer"
        title="Return to Public Campus Portal"
      >
        Campus Home
      </button>
    </div>
  );

  const adminNavItems: NavItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      shortLabel: 'Overview',
      path: '/admin',
      icon: ShieldCheck,
    },
    {
      id: 'administration',
      label: 'Administration Info',
      shortLabel: 'Admin Info',
      path: '/admin/administration',
      icon: Building2,
    },
    {
      id: 'departments',
      label: 'Departments',
      shortLabel: 'Depts',
      path: '/admin/departments',
      icon: Building,
    },
    {
      id: 'batches',
      label: 'Batches',
      shortLabel: 'Batches',
      path: '/admin/batches',
      icon: Layers,
    },
    {
      id: 'courses',
      label: 'Courses',
      shortLabel: 'Courses',
      path: '/admin/courses',
      icon: BookOpen,
    },
    {
      id: 'curriculum',
      label: 'Curriculum Plan',
      shortLabel: 'Curriculum',
      path: '/admin/curriculum',
      icon: BookOpen,
    },
    {
      id: 'students',
      label: 'Students Roster',
      shortLabel: 'Students',
      path: '/admin/students',
      icon: GraduationCap,
    },
    {
      id: 'teachers',
      label: 'Teachers & Faculty',
      shortLabel: 'Teachers',
      path: '/admin/teachers',
      icon: Users,
    },
    {
      id: 'registration',
      label: 'Course Registrations',
      shortLabel: 'Registration',
      path: '/admin/course-registration',
      icon: FileSpreadsheet,
    },
    {
      id: 'rooms',
      label: 'Rooms & Laboratories',
      shortLabel: 'Rooms',
      path: '/admin/rooms',
      icon: DoorOpen,
    },
    {
      id: 'class-routines',
      label: 'Class Routines',
      shortLabel: 'Routine',
      path: '/admin/class-routines',
      icon: Building,
    },
    {
      id: 'exam-routines',
      label: 'Exam Routines',
      shortLabel: 'Exams',
      path: '/admin/exam-routines',
      icon: Building,
    },
    {
      id: 'bus-schedules',
      label: 'Bus Schedules',
      shortLabel: 'Bus',
      path: '/admin/bus-schedules',
      icon: Building,
    },
    {
      id: 'system',
      label: 'System Settings',
      shortLabel: 'System',
      path: '/admin/system',
      icon: Server,
    },
  ];

  return (
    <ProtectedRoute allowedRoles={['CENTRAL_ADMIN']}>
      <PortalLayout
        portalTitle="Central Administration & Governance"
        portalBadge="ADMIN"
        portalTheme="red"
        navItems={adminNavItems}
        userProfileName={user?.name || 'Central Super Admin'}
        userProfileBadge="University System Administrator"
        userSubinfo="Full Root Privileges"
        customAction={customHeaderAction}
      >
        {children ?? <Outlet />}
      </PortalLayout>
    </ProtectedRoute>
  );
};

export default CentralAdminLayout;
