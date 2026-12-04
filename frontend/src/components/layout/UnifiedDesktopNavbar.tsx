import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { logout } from '../../features/identity/authSlice';
import { BrandLogo } from '../common/BrandLogo';
import { AppDownloadModal } from '../campus/AppDownloadModal';
import {
  Search,
  LogIn,
  LogOut,
  User as UserIcon,
  X,
  Clock,
  Bus,
  BookOpen,
  FileText,
  Phone,
  Building2,
  ArrowRight,
  Trophy,
} from 'lucide-react';

interface UnifiedDesktopNavbarProps {
  className?: string;
}

interface QuickSearchItem {
  title: string;
  category: string;
  path: string;
}

export const UnifiedDesktopNavbar: React.FC<UnifiedDesktopNavbarProps> = ({ className = '' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector(state => state.auth);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Auto-focus search input when modal opens
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchQuery('');
    }
  }, [isSearchOpen]);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    if (isSearchOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchOpen(false);
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  const handleDownloadAppClick = () => {
    setIsAppModalOpen(true);
  };

  const isCurrent = (path: string) => location.pathname === path;

  // Search shortcuts
  const quickLinks = [
    { label: 'Class Routine', path: '/routine', icon: Clock },
    { label: 'Bus Schedule', path: '/bus', icon: Bus },
    { label: 'Campus Life', path: '/campus-life', icon: Trophy },
    { label: 'Exam Routine', path: '/exam', icon: BookOpen },
    { label: 'Notice Board', path: '/notices', icon: FileText },
    { label: 'Directory', path: '/directory', icon: Phone },
    { label: 'Departments', path: '/dept', icon: Building2 },
  ];

  const searchableItems: QuickSearchItem[] = [
    { title: 'Class Routine & Schedule', category: 'Routine', path: '/routine' },
    { title: 'Campus Life & Sports Champions', category: 'Campus Life', path: '/campus-life' },
    { title: 'Exam Routine Summer 2026', category: 'Routine', path: '/routine' },
    { title: 'Campus Bus Schedule & Live Map', category: 'Transport', path: '/bus' },
    { title: 'Latest Academic Notices', category: 'Notices', path: '/notices' },
    { title: 'Department Directory (CSE, EEE, BBA)', category: 'Academic', path: '/dept' },
    { title: 'Faculty & Teacher Directory (Class Routine)', category: 'Faculty', path: '/faculty' },
    { title: 'Faculty & Teacher Contacts', category: 'Directory', path: '/directory' },
    { title: 'University Administration & Officials', category: 'Administration', path: '/administration' },
    { title: 'Central Student Portal Login', category: 'Portal', path: '/login' },
  ];

  const filteredItems = searchQuery.trim()
    ? searchableItems.filter(
        item =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <>
      {/* 
        FIXED UNIVERSITY BRAND RED NAVBAR (bg-[#8E040D] - Fixed to top on scroll, Clean, Executive, High-Contrast White)
      */}
      <header className={`fixed top-0 inset-x-0 z-50 bg-[#8E040D] text-white border-b border-black/15 shadow-md ${className}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3 md:gap-6 lg:gap-8">
            {/* 1. Left: Brand Identity (Logo + BU DailyCampus + Campus Assistance) */}
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-3 text-left focus:outline-none cursor-pointer group shrink-0"
            >
              <div className="w-10 h-10 rounded-lg bg-white p-1 shadow-sm flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <BrandLogo className="w-full h-full object-contain" alt="Bangladesh University" />
              </div>
              <div>
                <div className="text-base font-extrabold text-white tracking-tight leading-none drop-shadow-xs">
                  BU DailyCampus
                </div>
                <div className="text-[11px] font-medium text-white/85 mt-0.5">
                  Campus Assistance
                </div>
              </div>
            </button>

            {/* 2. Middle-Left: Clean Navigation Links (NO ICONS, Crisp White Typography) */}
            <nav className="flex items-center gap-1 sm:gap-2 md:gap-3 text-xs font-semibold shrink-0">
              {/* Notice Link */}
              <button
                onClick={() => navigate('/notices')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  isCurrent('/notices')
                    ? 'bg-white/25 text-white font-bold shadow-2xs'
                    : 'text-white/95 hover:text-white hover:bg-white/15'
                }`}
              >
                Notice
              </button>

              {/* Campus Life Link */}
              <button
                onClick={() => navigate('/campus-life')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  isCurrent('/campus-life')
                    ? 'bg-white/25 text-white font-bold shadow-2xs'
                    : 'text-white/95 hover:text-white hover:bg-white/15'
                }`}
              >
                Campus Life
              </button>

              {/* About Link */}
              <button
                onClick={() => navigate('/about')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  isCurrent('/about')
                    ? 'bg-white/25 text-white font-bold shadow-2xs'
                    : 'text-white/95 hover:text-white hover:bg-white/15'
                }`}
              >
                About
              </button>

              {/* Download App Link */}
              <button
                onClick={handleDownloadAppClick}
                className="px-3 py-1.5 rounded-lg text-white/95 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                Download App
              </button>
            </nav>

            {/* 3. Right: Search Icon Only + Login / User Account */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Search Icon Only (Clicking opens mobile-like search) */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/20 transition-all active:scale-95 cursor-pointer flex items-center justify-center shadow-2xs"
                title="Search campus info"
                aria-label="Search"
              >
                <Search className="w-4 h-4 text-white" />
              </button>

              {/* Login or User Account - icon only, hover shows name */}
              {isAuthenticated && user ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (user.role === 'TEACHER') navigate('/teacher/profile');
                      else if (user.role === 'CENTRAL_ADMIN') navigate('/admin');
                      else if (user.role === 'DEPT_ADMIN') navigate('/deptment/cse');
                      else navigate('/student/profile');
                    }}
                    className="relative group w-9 h-9 rounded-full bg-white hover:bg-slate-100 flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer ring-2 ring-white/20"
                    aria-label="User Account"
                  >
                    <UserIcon className="w-4 h-4 text-[#8E040D]" />
                    <span className="pointer-events-none absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#8E040D] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100">
                      {user.name || 'Account'}
                    </span>
                  </button>

                  <button
                    onClick={() => dispatch(logout())}
                    className="p-2 rounded-lg hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
                    title="Sign Out"
                    aria-label="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="relative group w-9 h-9 rounded-full bg-white hover:bg-slate-100 flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer ring-2 ring-white/20"
                  aria-label="Login"
                >
                  <LogIn className="w-4 h-4 text-[#8E040D]" />
                  <span className="pointer-events-none absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#8E040D] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100">
                    Login
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>
      {/* Spacer to preserve natural 64px (h-16) document flow */}
      <div className={`h-16 shrink-0 ${className}`} aria-hidden="true" />

      {/* 
        MOBILE-STYLE SEARCH MODAL (lick korle mobile er moto asbe)
      */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-8 sm:pt-16 px-4 animate-fade-in">
          {/* Backdrop Click Closes Modal */}
          <div
            className="fixed inset-0"
            onClick={() => setIsSearchOpen(false)}
          />

          {/* Search Card Container (Mobile style UI) */}
          <div className="relative z-10 w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-scale-up">
            {/* Top Search Input Bar */}
            <form onSubmit={handleSearchSubmit} className="p-3 sm:p-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50">
              <Search className="w-5 h-5 text-slate-400 shrink-0 ml-1" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search routine, notice, bus, departments..."
                className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-hidden font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 cursor-pointer"
                  title="Clear input"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="px-2.5 py-1 text-xs font-bold text-slate-500 hover:text-slate-800 rounded-md hover:bg-slate-200 cursor-pointer transition-colors"
              >
                Close
              </button>
            </form>

            {/* Quick Actions (Just like Mobile Search Screen) */}
            <div className="p-4 bg-white space-y-3">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Quick Shortcuts
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {quickLinks.map(link => {
                  const Icon = link.icon;
                  return (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => {
                        setIsSearchOpen(false);
                        navigate(link.path);
                      }}
                      className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 hover:bg-red-50 hover:text-[#8E040D] border border-slate-100 text-slate-700 text-xs font-semibold transition-all cursor-pointer group text-left"
                    >
                      <div className="w-6 h-6 rounded-lg bg-slate-200/70 group-hover:bg-[#8E040D] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="truncate">{link.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Filtered Results (if query typed) */}
            {searchQuery.trim() && (
              <div className="border-t border-slate-100 p-4 max-h-60 overflow-y-auto space-y-2 bg-slate-50/50">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Matching Results ({filteredItems.length})
                </div>
                {filteredItems.length > 0 ? (
                  filteredItems.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setIsSearchOpen(false);
                        navigate(item.path);
                      }}
                      className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white hover:bg-red-50 hover:border-red-200 border border-slate-100 text-left transition-colors cursor-pointer group shadow-2xs"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-800 group-hover:text-[#8E040D]">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {item.category}
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#8E040D] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  ))
                ) : (
                  <div className="text-center py-6 text-xs text-slate-500">
                    No quick match found for "{searchQuery}". Press Enter to search full database.
                  </div>
                )}
              </div>
            )}

            {/* Bottom Footer: Enter to Search Full Page */}
            <div className="p-3 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500 text-[11px]">
                Tip: Press <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[10px] font-mono">Enter</kbd> for full results, <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[10px] font-mono">Esc</kbd> to exit
              </span>
              <button
                type="button"
                onClick={handleSearchSubmit}
                className="px-3 py-1 bg-[#8E040D] hover:bg-[#720209] text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Search Full Page
              </button>
            </div>
          </div>
        </div>
      )}

      <AppDownloadModal isOpen={isAppModalOpen} onClose={() => setIsAppModalOpen(false)} />
    </>
  );
};

export default UnifiedDesktopNavbar;
