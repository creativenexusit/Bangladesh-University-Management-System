import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CampusRole, ActiveNavTab, ROLE_THEMES, setActiveCampusRole, getStudentRoutineUrl } from './CampusTypes';
import { TopCampusBanner } from './TopCampusBanner';
import { CampusQuickGrid } from './CampusQuickGrid';
import { AdsAndBannerCard } from './AdsAndBannerCard';
import { CoCurricularSection } from './CoCurricularSection';
import { CampusResponsiveNav } from './CampusResponsiveNav';
import { CampusRoleSwitcher } from './CampusRoleSwitcher';
import { CampusDesktopPortalView } from './CampusDesktopPortalView';

interface CampusDashboardViewProps {
  initialRole?: CampusRole;
}

export const CampusDashboardView: React.FC<CampusDashboardViewProps> = ({
  initialRole = 'student',
}) => {
  const navigate = useNavigate();
  const [currentRole, setCurrentRole] = useState<CampusRole>(initialRole);
  const [activeTab, setActiveTab] = useState<ActiveNavTab>('home');

  // Pull to refresh states (active only on home view)
  const [pullDistance, setPullDistance] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const touchStartY = useRef<number>(0);
  const isMouseDown = useRef<boolean>(false);

  // Quick Role switcher modal
  const [isRoleSwitcherOpen, setIsRoleSwitcherOpen] = useState(false);

  const theme = ROLE_THEMES[currentRole];

  // Refresh handler (triggered on releasing after pulling down 25px max)
  const triggerRefresh = () => {
    setIsRefreshing(true);
    setPullDistance(25); // Lock at 25px max while refreshing
    setTimeout(() => {
      setIsRefreshing(false);
      setPullDistance(0);
    }, 1200);
  };

  // Touch gesture handlers for mobile pull-to-refresh
  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY === 0 && !isRefreshing) {
      touchStartY.current = e.touches[0].clientY;
      setIsDragging(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || isRefreshing) return;
    const deltaY = e.touches[0].clientY - touchStartY.current;
    if (deltaY > 0) {
      const calculatedPull = Math.min(deltaY * 0.35, 25);
      setPullDistance(calculatedPull);
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (pullDistance >= 18) {
      triggerRefresh();
    } else {
      setPullDistance(0);
    }
  };

  // Mouse drag handlers for desktop
  const handleMouseDown = (e: React.MouseEvent) => {
    if (window.scrollY === 0 && !isRefreshing) {
      isMouseDown.current = true;
      touchStartY.current = e.clientY;
      setIsDragging(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDown.current || isRefreshing) return;
    const deltaY = e.clientY - touchStartY.current;
    if (deltaY > 0) {
      const calculatedPull = Math.min(deltaY * 0.35, 25);
      setPullDistance(calculatedPull);
    }
  };

  const handleMouseUp = () => {
    if (!isMouseDown.current) return;
    isMouseDown.current = false;
    setIsDragging(false);
    if (pullDistance >= 18) {
      triggerRefresh();
    } else {
      setPullDistance(0);
    }
  };

  // Handle Bottom Bar navigation (Direct Real URL Page Navigation)
  const handleTabChange = (tab: ActiveNavTab) => {
    setActiveTab(tab);
    if (tab === 'home') {
      navigate('/');
    } else if (tab === 'routine') {
      if (currentRole === 'teacher') {
        navigate('/teacher/routine');
      } else {
        navigate(getStudentRoutineUrl());
      }
    } else if (tab === 'bus') {
      navigate('/bus');
    } else if (tab === 'activities') {
      const isPhone = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
      navigate(isPhone ? '/courses' : '/student/courses');
    } else if (tab === 'notice') {
      navigate('/notices');
    } else if (tab === 'profile') {
      if (currentRole === 'teacher') navigate('/teacher/profile');
      else navigate('/student/profile');
    } else if (tab === 'course') {
      if (currentRole === 'teacher') {
        navigate('/teacher/courses');
      } else {
        const isPhone = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
        navigate(isPhone ? '/courses' : '/student/courses');
      }
    } else if (tab === 'number') {
      navigate('/directory');
    }
  };

  // Handle Quick Grid Clicks (Direct Real URL Page Navigation)
  const handleQuickGridAction = (action: string) => {
    if (action === 'exam') {
      navigate('/exam-routine');
    } else if (action === 'routine') {
      if (currentRole === 'teacher') {
        navigate('/teacher/routine');
      } else {
        navigate(getStudentRoutineUrl());
      }
    } else if (action === 'bus') {
      navigate('/bus');
    } else if (action === 'portal') {
      window.open('https://busmsportal.azurewebsites.net/LoginPage.aspx', '_blank', 'noopener,noreferrer');
    } else if (action === 'dept') {
      navigate('/dept');
    } else if (action === 'admin') {
      navigate('/administration');
    }
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  return (
    <>
      {/* 1. PROFESSIONAL DESKTOP PORTAL VIEW (lg: screens and up) */}
      <div className="hidden lg:block w-full">
        <CampusDesktopPortalView currentRole={currentRole} />
      </div>

      {/* 2. MOBILE PHONE VIEW (lg:hidden - 100% EXACTLY AS IT IS) */}
      <div
        className="lg:hidden min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-slate-200 overflow-x-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {/* 1. RESPONSIVE NAVIGATION BAR (Top on Desktop, Bottom on Mobile) */}
        <CampusResponsiveNav
          role={currentRole}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onOpenSearch={() => navigate('/search')}
          onOpenProfile={() => navigate('/login')}
          onOpenQrScan={() => navigate('/profile')}
          onOpenRoleSwitch={() => setIsRoleSwitcherOpen(true)}
        />

        {/* ========================================================================= */}
        {/* 2. DYNAMIC PAGE VIEW RENDERER (Butter-Smooth Slide Transitions, No Popups) */}
        {/* ========================================================================= */}
        <div className="w-full flex-1 flex flex-col animate-slide-in-left">
          {/* TOP BANNER */}
          <TopCampusBanner
            role={currentRole}
            pullDistance={pullDistance}
            isRefreshing={isRefreshing}
            onOpenSearch={() => navigate('/search')}
            onOpenProfile={() => navigate('/login')}
            onOpenRoleSwitch={() => setIsRoleSwitcherOpen(true)}
            onOpenDashboard={() => {
              localStorage.setItem('dailycampus_teacher_mode', 'dashboard');
              navigate('/teacher/dashboard');
            }}
          />

          {/* MAIN SECTION CONTAINER */}
          <div className="flex-1 w-full -mt-10 sm:-mt-12 relative z-20">
            <div
              style={{
                transform: `translateY(${pullDistance}px)`,
                transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="w-full bg-white text-slate-900 rounded-t-2xl border-t border-slate-200 select-none pb-24 md:pb-12"
            >
              {/* Inner Centered Content Container */}
              <div className="w-full max-w-md mx-auto md:max-w-2xl px-4 sm:px-6 pt-5 space-y-4">
                {/* 6 Quick Grid Cards */}
                <CampusQuickGrid
                  role={currentRole}
                  onOpenRoutine={() => {
                    if (currentRole === 'teacher') {
                      navigate('/teacher/routine');
                    } else {
                      navigate('/routine');
                    }
                  }}
                  onOpenExamRoutine={() => navigate('/exam-routine')}
                  onOpenCourses={() => {
                    if (currentRole === 'teacher') {
                      navigate('/teacher/courses');
                    } else {
                      navigate('/student/courses');
                    }
                  }}
                  onOpenBusSchedule={() => navigate('/bus')}
                  onOpenOnlinePortal={() =>
                    window.open(
                      'https://busmsportal.azurewebsites.net/LoginPage.aspx',
                      '_blank',
                      'noopener,noreferrer'
                    )
                  }
                  onOpenDepartment={() => navigate('/dept')}
                  onOpenAdmin={() => navigate('/administration')}
                />

                {/* Ads and Banner Card */}
                <AdsAndBannerCard
                  role={currentRole}
                  onClickAction={() => navigate('/campus-life')}
                />

                {/* Campus Facilities Section (Library, Security, Canteen) */}
                <CoCurricularSection
                  role={currentRole}
                  onSelectActivity={(facilityId) => navigate(`/${facilityId}`)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Role Switcher Modal (Student/Teacher = Phone, Dept Head/Admin = Dashboard) */}
        <CampusRoleSwitcher
          isOpen={isRoleSwitcherOpen}
          activeRole={currentRole}
          onSelectRole={role => {
            setActiveCampusRole(role);
            if (role === 'admin') {
              navigate('/admin');
            } else if (role === 'coordinator') {
              navigate('/deptment/cse');
            } else if (role === 'teacher') {
              setCurrentRole('teacher');
              navigate('/teacher');
            } else {
              setCurrentRole('student');
              navigate('/student');
            }
          }}
          onClose={() => setIsRoleSwitcherOpen(false)}
        />
      </div>
    </>
  );
};

export default CampusDashboardView;
