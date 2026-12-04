import React from 'react';
import { useNavigate, Navigate, useLocation } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { logout } from '../../features/identity/authSlice';
import { PortalLayout, NavItem } from '../../components/layout/PortalLayout';
import { cleanBatchSlug, cleanSectionSlug, cleanDeptSlug } from './studentUrlHelper';
import { LogOut } from 'lucide-react';

interface StudentLayoutProps {
  children?: React.ReactNode;
}

export const StudentLayout: React.FC<StudentLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user, profile, isAuthenticated } = useAppSelector((state) => state.auth);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const studentName = user?.name || 'Student';
  const deptCode = cleanDeptSlug(
    profile?.departmentId?.shortCode ||
    profile?.deptCode ||
    user?.departmentCode ||
    (typeof user?.departmentId === 'string' ? user.departmentId : '') ||
    'CSE'
  ).toUpperCase();

  const currentBatch = cleanBatchSlug(
    profile?.currentBatchId?.batchCode ||
    profile?.currentBatchId?.batchName ||
    profile?.currentBatch ||
    profile?.admissionBatchId?.batchCode ||
    profile?.admissionBatchId?.batchName ||
    profile?.admissionBatch ||
    '56'
  );

  const currentSection = cleanSectionSlug(profile?.currentSection || 'A').toUpperCase();

  // Exact 6 items requested:
  // 1. My profile , 2. My courses 3. My routine , 4. My exam 5. faculty 6. curriculam
  const studentNavItems: NavItem[] = [
    {
      id: 'profile',
      label: 'My profile',
      shortLabel: 'Profile',
      path: '/student/profile',
    },
    {
      id: 'courses',
      label: 'My courses',
      shortLabel: 'Courses',
      path: '/student/courses',
    },
    {
      id: 'routine',
      label: 'My routine',
      shortLabel: 'Routine',
      path: '/student/routine',
    },
    {
      id: 'exam',
      label: 'My exam',
      shortLabel: 'Exam',
      path: '/student/exam-routine',
    },
    {
      id: 'faculty',
      label: 'faculty',
      shortLabel: 'Faculty',
      path: '/student/faculty',
    },
    {
      id: 'curriculum',
      label: 'curriculam',
      shortLabel: 'Curriculum',
      path: '/student/curriculum',
    },
  ];

  const sidebarFooterCard = (
    <div className="px-6 py-2 select-none border-t border-slate-200">
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => navigate('/student/profile')}
          className="text-left text-[13px] font-bold text-slate-800 hover:text-[#990000] truncate transition-colors cursor-pointer"
          title={studentName}
        >
          {studentName}
        </button>
        <button
          onClick={handleLogout}
          className="p-1 rounded text-slate-400 hover:text-[#990000] hover:bg-red-50 transition-colors cursor-pointer"
          title="Sign Out"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
      <p className="text-[11px] font-mono text-slate-500 font-medium truncate mt-0.5">
        {deptCode} • Batch {currentBatch} ({currentSection})
      </p>
    </div>
  );

  return (
    <PortalLayout
      portalTitle="Student Portal"
      portalBadge="STUDENT"
      navItems={studentNavItems}
      userProfileName={studentName}
      userProfileBadge={`Batch ${currentBatch} • Sec ${currentSection}`}
      userSubinfo={`ID: ${profile?.studentId || '20230104056'}`}
      sidebarFooter={sidebarFooterCard}
    >
      {children}
    </PortalLayout>
  );
};

export default StudentLayout;
