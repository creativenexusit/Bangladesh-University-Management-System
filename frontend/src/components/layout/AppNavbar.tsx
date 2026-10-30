import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { logout } from '../../features/identity/authSlice';
import { BrandLogo } from '../common/BrandLogo';
import {
  Globe,
  GraduationCap,
  Users,
  ShieldCheck,
  BookOpen,
  Wifi,
  WifiOff,
  LogOut,
  LogIn,
  RefreshCw,
  User,
  Menu,
  X,
} from 'lucide-react';

interface AppNavbarProps {
  pendingSyncCount?: number;
}

export const AppNavbar: React.FC<AppNavbarProps> = ({ pendingSyncCount = 0 }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const pathname = location.pathname;
  let activeSection: 'common' | 'student' | 'teacher' | 'coordinator' | 'admin' = 'common';

  if (pathname.startsWith('/student')) {
    activeSection = 'student';
  } else if (pathname.startsWith('/teacher')) {
    activeSection = 'teacher';
  } else if (pathname.startsWith('/deptment') || pathname.startsWith('/coordinator') || pathname.startsWith('/dept')) {
    activeSection = 'coordinator';
  } else if (pathname.startsWith('/central-admin') || pathname.startsWith('/admin')) {
    activeSection = 'admin';
  } else {
    activeSection = 'common';
  }

  // Role-based Navigation Sections: Only show sections the user is authorized for
  const sections = React.useMemo(() => {
    const list: {
      id: 'common' | 'student' | 'teacher' | 'coordinator' | 'admin';
      label: string;
      shortLabel: string;
      path: string;
      icon: any;
      badge?: string;
    }[] = [
      {
        id: 'common',
        label: 'Common Hub',
        shortLabel: 'Common',
        path: '/',
        icon: Globe,
        badge: 'Public',
      },
    ];

    if (!user) {
      return list;
    }

    if (user.role === 'STUDENT') {
      list.push({
        id: 'student' as const,
        label: 'Student Portal',
        shortLabel: 'Student',
        path: '/student',
        icon: GraduationCap,
        badge: 'Portal',
      });
    } else if (user.role === 'TEACHER') {
      list.push({
        id: 'teacher' as const,
        label: 'Teacher Portal',
        shortLabel: 'Teacher',
        path: '/teacher',
        icon: Users,
        badge: 'Faculty',
      });
      if (user.departmentRole === 'HEAD' || user.departmentRole === 'COORDINATOR') {
        const deptSlug = (user.departmentId || 'cse').toLowerCase();
        list.push({
          id: 'coordinator' as const,
          label: user.departmentRole === 'HEAD' ? 'Department Head' : 'Coordinator',
          shortLabel: user.departmentRole === 'HEAD' ? 'Dept Head' : 'Coord',
          path: `/deptment/${deptSlug}`,
          icon: BookOpen,
          badge: user.departmentRole,
        });
      }
    } else if (user.role === 'DEPT_ADMIN') {
      const deptSlug = (user.departmentId || 'cse').toLowerCase();
      list.push({
        id: 'coordinator' as const,
        label: 'Department Portal',
        shortLabel: 'Dept',
        path: `/deptment/${deptSlug}`,
        icon: BookOpen,
        badge: 'Dept Head',
      });
      list.push({
        id: 'teacher' as const,
        label: 'Teacher Portal',
        shortLabel: 'Teacher',
        path: '/teacher',
        icon: Users,
        badge: 'Faculty',
      });
    } else if (user.role === 'CENTRAL_ADMIN') {
      list.push({
        id: 'admin' as const,
        label: 'Central Admin',
        shortLabel: 'Admin',
        path: '/admin',
        icon: ShieldCheck,
        badge: 'Admin',
      });
      list.push({
        id: 'coordinator' as const,
        label: 'Departments',
        shortLabel: 'Depts',
        path: '/admin/departments',
        icon: BookOpen,
        badge: 'Manage',
      });
      list.push({
        id: 'teacher' as const,
        label: 'Faculty Portal',
        shortLabel: 'Faculty',
        path: '/teacher',
        icon: Users,
        badge: 'View',
      });
    }

    return list;
  }, [user]);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo & Title with logo.png */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 text-left focus:outline-none"
            >
              <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
                <BrandLogo className="w-full h-full object-contain" alt="DailyCampus University Logo" />
              </div>
              <div>
                <div className="text-base font-extrabold text-slate-900 tracking-tight leading-none flex items-center gap-1.5">
                  <span>DailyCampus</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-red-50 text-[#990000] font-bold border border-red-100">
                    BU
                  </span>
                </div>
                <div className="hidden sm:block text-[11px] font-medium text-slate-500 mt-0.5">
                  Bangladesh University Academic OS
                </div>
              </div>
            </button>
          </div>

          {/* Desktop Center: Authorized Sections */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded border border-slate-200">
            {sections.map(s => {
              const Icon = s.icon;
              const isActive = activeSection === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => navigate(s.path)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-colors relative ${
                    isActive
                      ? 'bg-white text-[#990000] border border-slate-200 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#990000]' : 'text-slate-500'}`} />
                  <span>{s.label}</span>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded bg-[#990000]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Side: Status, User Info, Profile/Sign In */}
          <div className="flex items-center gap-2">
            {/* Online/Offline Status Indicator */}
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors ${
                isOnline
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-red-50 border-red-200 text-[#990000]'
              }`}
            >
              {isOnline ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden lg:inline">Online</span>
                </>
              ) : (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  <WifiOff className="w-3.5 h-3.5 text-[#990000]" />
                  <span className="hidden lg:inline">Offline</span>
                </>
              )}
            </div>

            {/* Pending Sync Badge */}
            {pendingSyncCount > 0 && (
              <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                <RefreshCw className="w-3 h-3 animate-spin text-amber-600" />
                <span>{pendingSyncCount}</span>
              </div>
            )}

            {/* Role Badge */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-red-50 border border-red-200 text-[#990000] text-xs font-bold font-mono uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-[#990000] animate-pulse" />
              <span>
                {user
                  ? user.departmentRole && user.departmentRole !== 'NONE'
                    ? `${user.role} (${user.departmentRole})`
                    : user.role
                  : 'PUBLIC'}
              </span>
            </div>

            {/* User Profile Link / Sign In */}
            {user ? (
              <div className="flex items-center gap-2 pl-1 border-l border-slate-200">
                <button
                  onClick={() => navigate('/profile')}
                  className="flex items-center gap-2 p-1.5 rounded hover:bg-slate-100 transition-colors text-left"
                  title="View Profile and Change Password"
                >
                  <div className="w-7 h-7 rounded-full bg-red-100 text-[#990000] flex items-center justify-center font-bold text-xs border border-red-200">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <div className="hidden xl:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-800 truncate max-w-[120px]">
                      {user.name}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 hover:text-[#990000]">
                      Profile / Password
                    </span>
                  </div>
                </button>
                <button
                  onClick={() => dispatch(logout())}
                  className="p-2 rounded text-slate-500 hover:text-[#990000] hover:bg-red-50 border border-transparent hover:border-red-100 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-bold transition-colors shadow-sm"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile Drawer Hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1.5 md:hidden text-slate-600 hover:text-slate-900 rounded hover:bg-slate-100 transition-colors"
              aria-label="Toggle Navigation"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Horizontal Section Bar: Only for authorized sections */}
      {sections.length > 1 && (
        <div className="md:hidden border-t border-slate-200 px-2 py-1.5 bg-slate-50 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {sections.map(s => {
            const Icon = s.icon;
            const isActive = activeSection === s.id;
            return (
              <button
                key={s.id}
                onClick={() => navigate(s.path)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-white text-[#990000] border border-slate-200'
                    : 'text-slate-600 bg-white border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#990000]' : 'text-slate-500'}`} />
                <span>{s.shortLabel}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Mobile Dropdown Menu if toggled */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 p-4 space-y-3 animate-fadeIn">
          <div className="text-xs font-mono uppercase text-slate-500 font-bold">
            Campus Navigation
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {sections.map(s => {
              const Icon = s.icon;
              const isActive = activeSection === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    navigate(s.path);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`flex items-center justify-between p-2.5 rounded border text-xs font-bold transition-colors ${
                    isActive
                      ? 'bg-red-50 border-red-200 text-[#990000]'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#990000]' : 'text-slate-500'}`} />
                    <span>{s.label}</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-500">
                    {s.badge}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
            {user ? (
              <>
                <button
                  onClick={() => {
                    navigate('/profile');
                    setIsMobileMenuOpen(false);
                  }}
                  className="text-xs text-[#990000] font-bold flex items-center gap-1.5 hover:text-[#7a0000]"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>My Profile & Password</span>
                </button>
                <button
                  onClick={() => {
                    dispatch(logout());
                    setIsMobileMenuOpen(false);
                  }}
                  className="text-xs text-slate-600 hover:text-[#990000] font-bold flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  navigate('/login');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-center py-2 rounded bg-[#990000] text-white text-xs font-bold"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
