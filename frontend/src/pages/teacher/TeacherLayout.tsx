import React from 'react';
import { useNavigate, Navigate, useLocation } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { logout } from '../../features/identity/authSlice';
import { PortalLayout, NavItem } from '../../components/layout/PortalLayout';
import { DEPARTMENTS_DATA } from '../department/components/DepartmentSwitcher';
import { Smartphone, LogOut } from 'lucide-react';

interface TeacherLayoutProps {
  children?: React.ReactNode;
}

export const TeacherLayout: React.FC<TeacherLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user, profile, isAuthenticated } = useAppSelector(state => state.auth);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const teacherName = user?.name || 'Prof. Rafiqul Islam';

  // Department name and code resolution
  const deptCode = (
    profile?.departmentId?.shortCode ||
    profile?.deptCode ||
    user?.departmentCode ||
    'CSE'
  ).toUpperCase().trim();

  const rawDeptName =
    profile?.departmentId?.name ||
    profile?.department ||
    DEPARTMENTS_DATA[deptCode.toLowerCase()]?.name ||
    `${deptCode} Department`;

  const shortDeptLabel = rawDeptName.replace(/^Department of\s+/i, '');

  const teacherNavItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Overviews',
      shortLabel: 'Overview',
      path: '/teacher/dashboard',
    },
    {
      id: 'courses',
      label: 'My course',
      shortLabel: 'Course',
      path: '/teacher/courses',
    },
    {
      id: 'routine',
      label: 'My Class Routine',
      shortLabel: 'Class Routine',
      path: '/teacher/routine',
    },
    {
      id: 'exam-routine',
      label: 'My Exam Routine',
      shortLabel: 'Exam Routine',
      path: '/teacher/exam-routine',
    },
    {
      id: 'faculty',
      label: 'Faculty',
      shortLabel: 'Faculty',
      path: '/teacher/faculty',
    },
    {
      id: 'curriculum',
      label: 'Curriculum',
      shortLabel: 'Curriculum',
      path: '/teacher/curriculum',
    },
    {
      id: 'profile',
      label: 'My Profile',
      shortLabel: 'Profile',
      path: '/teacher/profile',
    },
  ];

  const handleSwitchToAppMode = () => {
    localStorage.setItem('dailycampus_teacher_mode', 'app');
    navigate('/teacher?mode=app');
  };

  const sidebarFooterCard = (
    <div className="px-6 py-2 select-none">
      {/* Top: Name on Left, Logout icon on Right */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => navigate('/teacher/profile')}
          className="text-left text-[13px] font-bold text-slate-800 hover:text-[#990000] truncate transition-colors cursor-pointer"
          title={teacherName}
        >
          {teacherName}
        </button>
        <button
          onClick={handleLogout}
          className="text-slate-400 hover:text-red-600 transition-colors cursor-pointer shrink-0"
          title="Sign Out"
          aria-label="Logout"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Below: Department */}
      <div className="text-[11px] text-slate-500 font-medium truncate mt-0.5" title={rawDeptName}>
        {shortDeptLabel}
      </div>
    </div>
  );

  return (
    <PortalLayout
      portalTitle="Bangladesh University"
      portalTheme="red"
      navItems={teacherNavItems}
      sidebarFooter={sidebarFooterCard}
      userProfileName={user?.name || 'Prof. Rafiqul Islam'}
      userProfileBadge={profile?.designation || 'Associate Professor'}
      userSubinfo={`ID: ${profile?.facultyId || 'FAC-CSE-012'}`}
      customAction={
        <button
          onClick={handleSwitchToAppMode}
          className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-semibold flex items-center gap-1 transition-colors text-xs"
          title="Switch to Mobile App View"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">App Mode</span>
        </button>
      }
    >
      {children}
    </PortalLayout>
  );
};

export default TeacherLayout;
