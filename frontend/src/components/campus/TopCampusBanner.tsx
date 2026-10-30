import React from 'react';
import { Search, User, RefreshCw, LayoutDashboard } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { CampusRole, ROLE_THEMES } from './CampusTypes';
import campusGateBanner from '../../assets/campus_ads_banner.jpg';

interface TopCampusBannerProps {
  role: CampusRole;
  pullDistance: number;
  isRefreshing: boolean;
  onOpenSearch: () => void;
  onOpenProfile: () => void;
  onOpenRoleSwitch: () => void;
  onOpenDashboard?: () => void;
}

export const TopCampusBanner: React.FC<TopCampusBannerProps> = ({
  role,
  pullDistance,
  isRefreshing,
  onOpenSearch,
  onOpenProfile,
  onOpenRoleSwitch,
  onOpenDashboard,
}) => {
  const theme = ROLE_THEMES[role];
  const pullProgress = Math.min(pullDistance / 25, 1);

  return (
    <div className="relative w-full h-52 sm:h-60 overflow-hidden select-none bg-black">
      {/* 1. Real Campus Gate Image */}
      <img
        src={campusGateBanner}
        alt="Bangladesh University Gate"
        className="absolute inset-0 w-full h-full object-cover object-[center_35%] transform scale-105"
      />

      {/* 2. Shadow rising from bottom to top as requested: "banner er shadow ta nice theke upor e uthbe" */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-black/70 to-transparent pointer-events-none" />

      {/* 3. Header sitting on top of the dark banner */}
      <div className="relative z-10 w-full h-full p-4 sm:p-5 flex flex-col justify-between max-w-3xl mx-auto">
        {/* Top Header Row (Visible on Phone, hidden on Desktop where Top Navbar is present) */}
        <div className="flex items-center justify-between sm:hidden">
          {/* Logo + Role */}
          <div className="flex items-center gap-2.5">
            <div
              onClick={onOpenRoleSwitch}
              className="w-10 h-10 rounded bg-slate-900 border border-white/40 p-1 flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
              title="Switch role"
            >
              <BrandLogo className="w-full h-full object-contain" />
            </div>

            <div>
              <h1 className="text-sm sm:text-base font-bold text-white leading-tight">
                BU Campus
              </h1>
              <p
                onClick={onOpenRoleSwitch}
                className="text-xs font-semibold text-white/80 tracking-tight capitalize flex items-center gap-1 cursor-pointer hover:underline"
              >
                <span>{theme.label}</span>
                <span className="text-[10px] text-white/50">▼</span>
              </p>
            </div>
          </div>

          {/* Search & Profile Icons */}
          <div className="flex items-center gap-2">
            {role === 'teacher' && onOpenDashboard && (
              <button
                onClick={onOpenDashboard}
                className="px-2.5 py-1.5 rounded bg-white/20 hover:bg-white/30 text-white border border-white/30 flex items-center gap-1.5 backdrop-blur-md transition-all active:scale-95 text-xs font-bold"
                title="Switch to Faculty Desktop Dashboard"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard Mode</span>
              </button>
            )}

            <button
              onClick={onOpenSearch}
              className="w-8 h-8 rounded bg-white/15 hover:bg-white/25 text-white border border-white/20 flex items-center justify-center backdrop-blur-md transition-all active:scale-95"
              aria-label="Search"
              title="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenProfile}
              className="w-8 h-8 rounded bg-white/15 hover:bg-white/25 text-white border border-white/20 flex items-center justify-center backdrop-blur-md transition-all active:scale-95"
              aria-label="Profile"
              title="Profile"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: Pull-to-Refresh Spinner (Pure Circle Shape as requested: "loading er shape ta cricle hobe") */}
        <div className="flex flex-col items-center justify-center my-auto pb-4 transition-all duration-200">
          {(pullDistance > 4 || isRefreshing) && (
            <div
              className="w-12 h-12 rounded-full bg-white shadow-lg border border-slate-200 flex items-center justify-center transition-all"
              style={{
                opacity: Math.max(pullProgress, 0.7),
                transform: isRefreshing ? 'none' : `scale(${0.8 + pullProgress * 0.2}) rotate(${pullProgress * 360}deg)`,
              }}
            >
              {isRefreshing ? (
                <div className="w-6 h-6 rounded-full border-[2.5px] border-red-100 border-t-[#990000] border-r-[#990000] animate-spin" />
              ) : (
                <RefreshCw className="w-5 h-5 text-[#990000]" />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopCampusBanner;
