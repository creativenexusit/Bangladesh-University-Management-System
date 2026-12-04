import React from 'react';
import { Home, CalendarClock, BookOpen, Bell, User } from 'lucide-react';
import { CampusRole, ActiveNavTab, ROLE_THEMES } from './CampusTypes';
import { UnifiedDesktopNavbar } from '../layout/UnifiedDesktopNavbar';

interface CampusResponsiveNavProps {
  role: CampusRole;
  activeTab: ActiveNavTab;
  onTabChange: (tab: ActiveNavTab) => void;
  onOpenSearch: () => void;
  onOpenProfile: () => void;
  onOpenRoleSwitch: () => void;
  onOpenQrScan?: () => void;
}

export const CampusResponsiveNav: React.FC<CampusResponsiveNavProps> = ({
  role,
  activeTab,
  onTabChange,
}) => {
  const theme = ROLE_THEMES[role];

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. DESKTOP/TABLET NAVBAR (Visible when not a phone: screen >= sm)         */}
      {/* ========================================================================= */}
      <UnifiedDesktopNavbar className="hidden sm:block" />

      {/* ========================================================================= */}
      {/* 2. MOBILE BOTTOM BAR (Visible only on phone screens < sm)                 */}
      {/* ========================================================================= */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40">
        <div
          className={`relative ${theme.bgPrimary} border-t border-red-900/40 px-1.5 h-14 sm:h-15 flex items-center justify-around text-white`}
        >
          {/* Tab 1: Home */}
          <button
            onClick={() => onTabChange('home')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-150 cursor-pointer ${
              activeTab === 'home'
                ? 'text-white font-bold scale-105'
                : 'text-white/70 hover:text-white font-normal'
            }`}
          >
            <Home
              className={`w-5 h-5 transition-all ${
                activeTab === 'home' ? 'stroke-[2.6]' : 'stroke-[1.8]'
              }`}
            />
            <span
              className={`text-[10px] mt-0.5 tracking-tight ${
                activeTab === 'home' ? 'font-bold' : 'font-normal'
              }`}
            >
              Home
            </span>
          </button>

          {/* Tab 2: MyRoutine */}
          <button
            onClick={() => onTabChange('routine')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-150 cursor-pointer ${
              activeTab === 'routine'
                ? 'text-white font-bold scale-105'
                : 'text-white/70 hover:text-white font-normal'
            }`}
          >
            <CalendarClock
              className={`w-5 h-5 transition-all ${
                activeTab === 'routine' ? 'stroke-[2.6]' : 'stroke-[1.8]'
              }`}
            />
            <span
              className={`text-[10px] mt-0.5 tracking-tight ${
                activeTab === 'routine' ? 'font-bold' : 'font-normal'
              }`}
            >
              MyRoutine
            </span>
          </button>

          {/* Tab 3: Courses */}
          <button
            onClick={() => onTabChange('course')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-150 cursor-pointer ${
              activeTab === 'course' || activeTab === 'activities'
                ? 'text-white font-bold scale-105'
                : 'text-white/70 hover:text-white font-normal'
            }`}
          >
            <BookOpen
              className={`w-5 h-5 transition-all ${
                activeTab === 'course' || activeTab === 'activities' ? 'stroke-[2.6]' : 'stroke-[1.8]'
              }`}
            />
            <span
              className={`text-[10px] mt-0.5 tracking-tight ${
                activeTab === 'course' || activeTab === 'activities' ? 'font-bold' : 'font-normal'
              }`}
            >
              Courses
            </span>
          </button>

          {/* Tab 4: Notice */}
          <button
            onClick={() => onTabChange('notice')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-150 cursor-pointer ${
              activeTab === 'notice'
                ? 'text-white font-bold scale-105'
                : 'text-white/70 hover:text-white font-normal'
            }`}
          >
            <Bell
              className={`w-5 h-5 transition-all ${
                activeTab === 'notice' ? 'stroke-[2.6]' : 'stroke-[1.8]'
              }`}
            />
            <span
              className={`text-[10px] mt-0.5 tracking-tight ${
                activeTab === 'notice' ? 'font-bold' : 'font-normal'
              }`}
            >
              Notice
            </span>
          </button>

          {/* Tab 5: Profile */}
          <button
            onClick={() => onTabChange('profile')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-150 cursor-pointer ${
              activeTab === 'profile'
                ? 'text-white font-bold scale-105'
                : 'text-white/70 hover:text-white font-normal'
            }`}
          >
            <User
              className={`w-5 h-5 transition-all ${
                activeTab === 'profile' ? 'stroke-[2.6]' : 'stroke-[1.8]'
              }`}
            />
            <span
              className={`text-[10px] mt-0.5 tracking-tight ${
                activeTab === 'profile' ? 'font-bold' : 'font-normal'
              }`}
            >
              Profile
            </span>
          </button>
        </div>
      </div>
    </>
  );
};

export default CampusResponsiveNav;
