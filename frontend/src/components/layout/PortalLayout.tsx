import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link, Outlet } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { logout } from '../../features/identity/authSlice';
import {
  Menu,
  X,
  LogOut,
  Globe,
  LogIn,
  Home,
  CalendarClock,
  BookOpen,
  Bell,
  User as UserIcon,
} from 'lucide-react';
import { getStudentRoutineUrl } from '../campus/CampusTypes';

export interface NavItem {
  id: string;
  label: string;
  shortLabel?: string;
  path: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface PortalLayoutProps {
  portalTitle: string;
  portalSubtitle?: string;
  portalBadge?: string;
  portalTheme?: 'red' | 'green';
  navItems: NavItem[];
  userProfileName?: string;
  userProfileBadge?: string;
  userSubinfo?: string;
  customAction?: React.ReactNode;
  sidebarHeader?: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  children?: React.ReactNode;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  portalTitle,
  portalBadge,
  portalTheme = 'red',
  navItems,
  userProfileName,
  customAction,
  sidebarHeader,
  sidebarFooter,
  children,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);

  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

  const isGreen = portalTheme === 'green';
  const headerBg = isGreen ? 'bg-[#005a36] border-[#00472b]' : 'bg-[#990000] border-[#800000]';
  const activeBorder = isGreen ? 'border-emerald-800' : 'border-[#990000]';
  const hoverText = isGreen ? 'hover:text-emerald-800' : 'hover:text-[#990000]';

  // Close mobile drawer on route change
  useEffect(() => {
    setIsMobileDrawerOpen(false);
  }, [location.pathname]);

  const getActiveBottomTab = (): 'home' | 'routine' | 'course' | 'notice' | 'profile' => {
    const p = location.pathname;
    if (p.includes('/profile')) return 'profile';
    if (p.includes('/course')) return 'course';
    if (p.includes('/routine')) return 'routine';
    if (p.includes('/notice')) return 'notice';
    return 'profile';
  };
  const activeBottomTab = getActiveBottomTab();

  const handleBottomTabChange = (tab: 'home' | 'routine' | 'course' | 'notice' | 'profile') => {
    if (tab === 'home') navigate('/');
    else if (tab === 'routine') {
      if (user?.role === 'TEACHER') navigate('/routine?mine=true');
      else navigate(getStudentRoutineUrl());
    } else if (tab === 'course') {
      if (user?.role === 'TEACHER') navigate('/teacher/courses');
      else {
        const isPhone = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
        navigate(isPhone ? '/courses' : '/student/courses');
      }
    } else if (tab === 'notice') {
      navigate('/notices');
    } else if (tab === 'profile') {
      if (user?.role === 'TEACHER') navigate('/teacher/profile');
      else navigate('/student/profile');
    }
  };

  const isCurrentPath = (itemPath: string) => {
    if (itemPath === location.pathname) return true;
    const trimmedItem = itemPath.replace(/\/$/, '');
    const trimmedLoc = location.pathname.replace(/\/$/, '');
    if (trimmedItem === trimmedLoc) return true;
    if (
      trimmedItem !== '' &&
      trimmedItem !== '/' &&
      trimmedItem !== '/teacher' &&
      trimmedItem !== '/admin' &&
      trimmedLoc.startsWith(`${trimmedItem}/`)
    ) {
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const displayName = userProfileName || user?.name || 'Administrator';

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-slate-900 flex flex-col font-sans">
      {/* ========================================================= */}
      {/* 1. TOP HEADER (SOLID UNIVERSITY RED MATCHING SCREENSHOT)   */}
      {/* ========================================================= */}
      <header className={`sticky top-0 z-40 ${headerBg} border-b text-white select-none`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* LEFT: Bangladesh University Logo / Text */}
          <Link to="/" className="flex items-center gap-2 text-white font-bold text-lg sm:text-xl tracking-tight hover:opacity-95">
            <span>Bangladesh University</span>
          </Link>

          {/* RIGHT: Clean White Text Actions */}
          <div className="flex items-center gap-3 sm:gap-5 text-xs font-medium">
            <span className="hidden md:inline font-semibold text-white/95">{displayName}</span>

            {customAction}

            {user ? (
              <button
                onClick={handleLogout}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="px-2.5 py-1 rounded bg-white/20 hover:bg-white/30 text-white font-bold flex items-center gap-1 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile 3-Bar Hamburger */}
            <button
              onClick={() => setIsMobileDrawerOpen(true)}
              className="md:hidden p-1.5 rounded hover:bg-white/15 text-white transition-colors"
              aria-label="Open Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* 2. BODY CONTENT: FLAT MINIMAL SIDEBAR + MAIN CONTENT      */}
      {/* ========================================================= */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Desktop Left Sidebar (Exact Screenshot Match: Clean Text List) */}
        <aside className="hidden md:flex flex-col w-60 lg:w-64 bg-white border-r border-slate-200 sticky top-14 h-[calc(100vh-3.5rem)] select-none">
          {sidebarHeader}
          <nav className="flex-1 overflow-y-auto py-2 no-scrollbar">
            {navItems.map(item => {
              const active = isCurrentPath(item.path);

              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className={`w-full text-left px-6 py-2.5 text-[14px] transition-colors border-l-4 ${
                    active
                      ? `bg-[#f1f3f5] text-slate-900 font-bold ${activeBorder}`
                      : `text-slate-800 font-medium ${hoverText} hover:bg-slate-50 border-transparent`
                  }`}
                >
                  <span className="block truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {sidebarFooter}

          {/* Sidebar Footer Link */}
          <div className="p-4 border-t border-slate-200">
            <Link
              to="/"
              className="flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Public Campus Hub</span>
            </Link>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
          <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
            {children || <Outlet />}
          </main>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. MOBILE SLIDE-OVER DRAWER                                */}
      {/* ========================================================= */}
      {/* ========================================================= */}
      {/* 4. MOBILE BOTTOM BAR (Visible on phone screens: < sm)     */}
      {/* ========================================================= */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40">
        <div
          className={`relative ${isGreen ? 'bg-[#005a36]' : 'bg-[#990000]'} border-t border-red-900/40 px-1.5 h-14 sm:h-15 flex items-center justify-around text-white`}
        >
          {/* Tab 1: Home */}
          <button
            onClick={() => handleBottomTabChange('home')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-150 cursor-pointer ${
              activeBottomTab === 'home'
                ? 'text-white font-bold scale-105'
                : 'text-white/70 hover:text-white font-normal'
            }`}
          >
            <Home className="w-5 h-5 stroke-[1.8]" />
            <span className="text-[10px] mt-0.5 tracking-tight">Home</span>
          </button>

          {/* Tab 2: Routine */}
          <button
            onClick={() => handleBottomTabChange('routine')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-150 cursor-pointer ${
              activeBottomTab === 'routine'
                ? 'text-white font-bold scale-105'
                : 'text-white/70 hover:text-white font-normal'
            }`}
          >
            <CalendarClock className={`w-5 h-5 ${activeBottomTab === 'routine' ? 'stroke-[2.6]' : 'stroke-[1.8]'}`} />
            <span className={`text-[10px] mt-0.5 tracking-tight ${activeBottomTab === 'routine' ? 'font-bold' : 'font-normal'}`}>MyRoutine</span>
          </button>

          {/* Tab 3: Courses */}
          <button
            onClick={() => handleBottomTabChange('course')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-150 cursor-pointer ${
              activeBottomTab === 'course'
                ? 'text-white font-bold scale-105'
                : 'text-white/70 hover:text-white font-normal'
            }`}
          >
            <BookOpen className={`w-5 h-5 ${activeBottomTab === 'course' ? 'stroke-[2.6]' : 'stroke-[1.8]'}`} />
            <span className={`text-[10px] mt-0.5 tracking-tight ${activeBottomTab === 'course' ? 'font-bold' : 'font-normal'}`}>Courses</span>
          </button>

          {/* Tab 4: Notice */}
          <button
            onClick={() => handleBottomTabChange('notice')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-150 cursor-pointer ${
              activeBottomTab === 'notice'
                ? 'text-white font-bold scale-105'
                : 'text-white/70 hover:text-white font-normal'
            }`}
          >
            <Bell className={`w-5 h-5 ${activeBottomTab === 'notice' ? 'stroke-[2.6]' : 'stroke-[1.8]'}`} />
            <span className={`text-[10px] mt-0.5 tracking-tight ${activeBottomTab === 'notice' ? 'font-bold' : 'font-normal'}`}>Notice</span>
          </button>

          {/* Tab 5: Profile */}
          <button
            onClick={() => handleBottomTabChange('profile')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-150 cursor-pointer ${
              activeBottomTab === 'profile'
                ? 'text-white font-bold scale-105'
                : 'text-white/70 hover:text-white font-normal'
            }`}
          >
            <UserIcon className={`w-5 h-5 ${activeBottomTab === 'profile' ? 'stroke-[2.6]' : 'stroke-[1.8]'}`} />
            <span className={`text-[10px] mt-0.5 tracking-tight ${activeBottomTab === 'profile' ? 'font-bold' : 'font-normal'}`}>Profile</span>
          </button>
        </div>
      </div>

      {isMobileDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            onClick={() => setIsMobileDrawerOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
          />
          <div className="relative w-4/5 max-w-xs bg-white h-full z-10 flex flex-col justify-between border-r border-slate-200">
            <div>
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <span className="font-bold text-slate-900 text-sm">Bangladesh University</span>
                <button
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="p-1 rounded text-slate-500 hover:text-slate-900"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {sidebarHeader}

              <nav className="py-2">
                {navItems.map(item => {
                  const active = isCurrentPath(item.path);

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        navigate(item.path);
                        setIsMobileDrawerOpen(false);
                      }}
                      className={`w-full text-left px-6 py-2.5 text-[14px] transition-colors border-l-4 ${
                        active
                          ? `bg-[#f1f3f5] text-slate-900 font-bold ${activeBorder}`
                          : `text-slate-800 font-medium ${hoverText} hover:bg-slate-50 border-transparent`
                      }`}
                    >
                      <span className="block truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div>
              {sidebarFooter}

              <div className="p-4 border-t border-slate-200">
                <Link
                  to="/"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-2 text-xs font-medium text-slate-600"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Public Campus Hub</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PortalLayout;
