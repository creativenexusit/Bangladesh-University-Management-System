import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import { PortalLayout, NavItem } from '../../components/layout/PortalLayout';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import {
  ShieldCheck,
  Building,
  DoorOpen,
  Server,
  Users,
  Layers,
  GraduationCap,
  BookOpen,
  FileSpreadsheet,
} from 'lucide-react';

interface CentralAdminLayoutProps {
  children?: React.ReactNode;
}

export const CentralAdminLayout: React.FC<CentralAdminLayoutProps> = ({ children }) => {
  const { user } = useAppSelector(state => state.auth);

  const adminNavItems: NavItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      shortLabel: 'Overview',
      path: '/admin',
      icon: ShieldCheck,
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
      label: 'Campus Bus Schedules',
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
        portalTitle="Admin Portal"
        portalBadge="ADMIN"
        portalTheme="red"
        navItems={adminNavItems}
        userProfileName={user?.name || 'Central Super Admin'}
        userProfileBadge="University System Administrator"
        userSubinfo="Root Access"
      >
        {children ?? <Outlet />}
      </PortalLayout>
    </ProtectedRoute>
  );
};

export default CentralAdminLayout;
