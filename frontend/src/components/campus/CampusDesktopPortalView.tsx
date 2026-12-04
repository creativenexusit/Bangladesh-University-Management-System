import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { logout } from '../../features/identity/authSlice';
import { BrandLogo } from '../common/BrandLogo';
import { UnifiedDesktopNavbar } from '../layout/UnifiedDesktopNavbar';
import campusAdsBanner from '../../assets/campus_ads_banner.jpg';
import {
  GraduationCap,
  Users,
  BookOpen,
  Calendar,
  Bus,
  Download,
  Smartphone,
  Check,
  CheckCircle2,
  ArrowRight,
  HeartPulse,
  Briefcase,
  Home,
  UserCheck,
  Code2,
  ArrowUp,
  Globe,
  Shield,
  Building2,
  X,
  Facebook,
  Linkedin,
  MapPin,
} from 'lucide-react';
import { SOCIAL_MEDIA_ITEMS } from './SocialMediaSection';
import { DeveloperContactCard } from './DeveloperContactCard';
import { AppDownloadModal } from './AppDownloadModal';

interface CampusDesktopPortalViewProps {
  currentRole?: string;
}

export const CampusDesktopPortalView: React.FC<CampusDesktopPortalViewProps> = ({ currentRole }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector(state => state.auth);
  const isTeacher = currentRole === 'teacher' || user?.role === 'TEACHER';

  const [isCopied, setIsCopied] = useState(false);
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.origin);
    setIsCopied(true);
    setToastMessage('Mobile link copied to clipboard');
    setTimeout(() => {
      setIsCopied(false);
      setToastMessage(null);
    }, 2500);
  };

  const handleOpenAppGuide = () => {
    setIsAppModalOpen(true);
  };

  const scrollToTopSoftly = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Campus Facilities (3 per row, concise names)
  const campusFacilities = [
    { id: 'blood', title: 'Blood', icon: HeartPulse, route: '/blood' },
    { id: 'clubs', title: 'Club', icon: Users, route: '/clubs' },
    { id: 'jobs', title: 'Jobs', icon: Briefcase, route: '/jobs' },
    { id: 'hostel', title: 'Hostel', icon: Home, route: '/hostel' },
    { id: 'alumni', title: 'Alumni', icon: GraduationCap, route: '/alumni' },
    { id: 'faculty', title: 'Faculty', icon: UserCheck, route: '/faculty' },
  ];

  // Academic (3 per row, role-aware)
  const academicItems = [
    {
      id: 'routine',
      title: 'Routine',
      icon: Calendar,
      onClick: () => navigate(isTeacher ? '/teacher/routine' : '/routine'),
    },
    {
      id: 'exam',
      title: 'Exam',
      icon: BookOpen,
      onClick: () => navigate(isTeacher ? '/teacher/exam-routine' : '/exam'),
    },
    {
      id: 'bus',
      title: 'Bus',
      icon: Bus,
      onClick: () => navigate('/bus'),
    },
    isTeacher
      ? {
          id: 'my-course',
          title: 'My Course',
          icon: GraduationCap,
          onClick: () => navigate('/teacher/courses'),
        }
      : {
          id: 'portal',
          title: 'Portal',
          icon: Globe,
          onClick: () =>
            window.open(
              'https://busmsportal.azurewebsites.net/LoginPage.aspx',
              '_blank',
              'noopener,noreferrer'
            ),
        },
    {
      id: 'department',
      title: 'Department',
      icon: Building2,
      onClick: () => navigate('/dept'),
    },
    {
      id: 'administration',
      title: 'Administration',
      icon: Shield,
      onClick: () => navigate('/administration'),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-red-100 selection:text-[#990000] scroll-smooth">
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 1. UNIFIED EXECUTIVE DESKTOP NAVBAR                                 */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <UnifiedDesktopNavbar />

      {/* Floating Notification Toast (Bottom-Right, Simple & Clean) */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-white text-slate-800 px-4 py-2.5 rounded-xl shadow-lg border border-slate-200 text-xs font-medium flex items-center gap-2.5 transition-all animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/60">
            <Check className="w-3 h-3 stroke-[2.5]" />
          </div>
          <span className="text-slate-800 font-medium">{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-slate-600 p-0.5 rounded transition-colors cursor-pointer"
            aria-label="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 2. HERO SECTION (Clear, Smooth, No Clutter)                         */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section className="relative bg-slate-950 text-white overflow-hidden min-h-[420px] lg:min-h-[460px] flex items-center border-b border-slate-800">
        {/* Campus Hero Background Image (Clemon Uni Campus Cricket 2024 Champion Banner) */}
        <div className="absolute inset-0">
          <img
            src={campusAdsBanner}
            alt="Clemon Uni Campus Cricket Champions - Bangladesh University"
            className="w-full h-full object-cover object-[center_30%] filter brightness-[0.85] contrast-[1.05]"
          />
          {/* Pure Neutral Dark Overlays (No Red Tint) */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-16 w-full">
          <div className="max-w-2xl space-y-3.5">
            {/* Simple University Tag */}
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400 font-medium">
                Bangladesh University
              </span>
            </div>

            {/* Stylist & Small 'Enjoy Your Campus' with Bold 'with DailyCampus' */}
            <h1 className="tracking-tight text-white leading-tight drop-shadow-md">
              <span className="block text-base sm:text-lg lg:text-xl font-light italic font-serif text-slate-200 tracking-wide mb-1">
                Enjoy Your Campus,
              </span>
              <span className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
                with{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-red-500 to-red-900">
                  DailyCampus
                </span>
              </span>
            </h1>

            {/* Better Simple Line Design */}
            <div className="flex items-center gap-3 pt-1">
              <div className="w-8 h-px bg-slate-500" />
              <p className="text-xs text-slate-300 font-medium tracking-wide">
                Connect to Campus, Anytime, Anywhere
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 3. ACADEMIC SECTION (3-Column Short Cards)                          */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-8 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Academic
            </h2>
            <span className="text-xs text-slate-400 font-medium">
              {isTeacher ? 'Faculty Quick Directory' : 'Student Quick Directory'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {academicItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={item.onClick}
                  className="group p-5 rounded-xl border border-slate-200/90 bg-white hover:border-[#990000] hover:bg-slate-50 hover:shadow-sm transition-all cursor-pointer flex flex-col items-center justify-center text-center"
                >
                  <div className="w-11 h-11 rounded-xl bg-red-50 text-[#990000] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 4. ANNOUNCEMENTS & MOBILE APPLICATION (2/3 & 1/3 Layout)            */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section id="app-section" className="py-10 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Banner 1 (2/3 width = 8 cols): Campus Life / Champion Banner */}
            <div
              onClick={() => navigate('/campus-life')}
              className="lg:col-span-8 relative rounded-2xl overflow-hidden min-h-[220px] border border-slate-200/80 shadow-xs group cursor-pointer flex flex-col justify-end p-6 select-none"
            >
              <img
                src="/bu_champion_banner.jpg"
                alt="Clemon Uni Campus Cricket 2024 Champion"
                className="absolute inset-0 w-full h-full object-cover object-[center_35%] group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
              <div className="relative z-10 space-y-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-[#8E040D] text-white text-[10px] font-bold uppercase tracking-wider font-mono">
                  Champion 2024 • Campus Life
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white leading-tight">
                  ক্যাম্পাস লাইফ ও স্পোর্টস অ্যাচিভমেন্ট
                </h3>
                <p className="text-xs text-slate-200/90 max-w-lg line-clamp-1">
                  Clemon Uni Campus Cricket 2024 Champions — Bangladesh University
                </p>
                <div className="pt-1 flex items-center gap-1.5 text-xs font-semibold text-white group-hover:underline">
                  <span>Explore Campus Life</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>

            {/* Banner 2 (1/3 width = 4 cols): Professional Download Mobile App Card */}
            <div className="lg:col-span-4 relative overflow-hidden bg-gradient-to-br from-[#8E040D] via-[#7a030b] to-[#4c0106] rounded-2xl border border-red-950/30 p-5 text-white flex flex-col justify-between shadow-sm">
              {/* Subtle Decorative Accent */}
              <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/10 blur-2xl pointer-events-none" />

              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-white shrink-0">
                      <Smartphone className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-white leading-tight tracking-tight">
                        DailyCampus App
                      </h3>
                      <p className="text-[11px] text-white/75">For Students &amp; Faculty</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase bg-white/15 border border-white/20 text-white px-2 py-0.5 rounded-full shrink-0">
                    v2.4.0 • APK
                  </span>
                </div>

                {/* Compact Highlights */}
                <div className="grid grid-cols-1 gap-1.5 pt-1 text-[11px] text-white/90">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    <span>Offline Routine, Exam &amp; Auto Sync</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    <span>Live Campus Bus &amp; Instant Notices</span>
                  </div>
                </div>
              </div>

              {/* Action Row: Install App (Android & iOS Guide) + Explore Campus Life */}
              <div className="relative z-10 pt-4 flex items-center gap-2">
                <button
                  onClick={handleOpenAppGuide}
                  className="flex-1 py-2.5 px-3.5 rounded-xl bg-white text-[#8E040D] hover:bg-slate-100 font-extrabold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Install App (Android / iOS)</span>
                </button>

                <button
                  onClick={() => navigate('/campus-life')}
                  className="py-2.5 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  title="Explore Campus Life & Map"
                >
                  <span>Campus Life</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 5. CAMPUS FACILITIES & SOCIAL MEDIA (3-Column Short Cards)          */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section id="facilities-section" className="py-8 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Campus Facilities
              </h2>
              <span className="text-xs text-slate-400 font-medium">University Resources</span>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {campusFacilities.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.route)}
                    className="group p-5 rounded-xl border border-slate-200/90 bg-white hover:border-[#8E040D] hover:bg-slate-50 hover:shadow-sm transition-all cursor-pointer flex flex-col items-center justify-center text-center"
                  >
                    <div className="w-11 h-11 rounded-xl bg-red-50 text-[#8E040D] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-slate-900 group-hover:text-[#8E040D] transition-colors">
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Social Media
              </h2>
              <span className="text-xs text-slate-400 font-medium">Official Channels</span>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {SOCIAL_MEDIA_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group py-3 px-4 rounded-xl border border-slate-200/90 bg-white hover:border-[#8E040D] hover:bg-slate-50 hover:shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2.5"
                  >
                    <div className="w-8 h-8 rounded-lg bg-red-50 text-[#8E040D] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#8E040D] transition-colors">
                      {item.title}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 6. CAMPUS LIFE & DEVELOPER INFO SECTION (Compact Bangla)            */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-6 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-3">
          {/* Clean Card-Style Button to Campus Life & Map */}
          <button
            type="button"
            onClick={() => navigate('/campus-life')}
            className="w-full bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-[#8E040D] p-4 flex items-center justify-between gap-4 shadow-2xs transition-all cursor-pointer group text-left"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-[#8E040D] border border-red-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#8E040D] transition-colors">
                  Campus Life &amp; Permanent Campus Map
                </h3>
                <p className="text-xs text-slate-500">
                  Explore Bangladesh University photo gallery, campus facilities &amp; Google Maps directions
                </p>
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-lg bg-slate-100 group-hover:bg-[#8E040D] text-slate-700 group-hover:text-white text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors">
              <span>Explore</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <DeveloperContactCard showBackToTop onBackToTop={scrollToTopSoftly} />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 7. PROFESSIONAL EXECUTIVE FOOTER (Clean, Better Organized)          */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <footer className="bg-white text-slate-600 py-10 text-xs border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Col 1: University Brand */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 p-1 flex items-center justify-center shadow-2xs">
                  <BrandLogo className="w-full h-full object-contain" />
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900 leading-tight">Bangladesh University</div>
                  <div className="text-[10px] text-slate-500 font-mono">DailyCampus Academic OS</div>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Unified digital routines, exam schedules, bus monitoring, and campus operations platform.
              </p>
              <button
                onClick={() => navigate('/about')}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8E040D] hover:underline cursor-pointer"
              >
                <span>About Founder (Quazi Azher Ali)</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Col 2: Academic Portals */}
            <div className="space-y-2.5">
              <div className="font-bold text-slate-900 text-xs uppercase tracking-wider font-mono">
                Academic Portals
              </div>
              <ul className="space-y-1.5 text-[11px]">
                <li><button onClick={() => navigate('/routine')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Class Routine</button></li>
                <li><button onClick={() => navigate('/exam')} className="hover:text-[#8E040D] transition-colors cursor-pointer text-[#8E040D] font-bold">Exam Routine</button></li>
                <li><button onClick={() => navigate('/bus')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Campus Bus &amp; Live Map</button></li>
                <li><button onClick={() => navigate('/dept')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Departments</button></li>
                <li><button onClick={() => navigate('/administration')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Administration</button></li>
                <li><button onClick={() => navigate('/about')} className="hover:text-[#8E040D] transition-colors cursor-pointer">About University</button></li>
              </ul>
            </div>

            {/* Col 3: Campus Facilities */}
            <div className="space-y-2.5">
              <div className="font-bold text-slate-900 text-xs uppercase tracking-wider font-mono">
                Campus Facilities
              </div>
              <ul className="space-y-1.5 text-[11px]">
                <li><button onClick={() => navigate('/blood')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Blood Donors Network</button></li>
                <li><button onClick={() => navigate('/clubs')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Campus Clubs</button></li>
                <li><button onClick={() => navigate('/jobs')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Jobs &amp; Internships</button></li>
                <li><button onClick={() => navigate('/hostel')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Hostel &amp; Seats</button></li>
                <li><button onClick={() => navigate('/alumni')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Alumni Network</button></li>
                <li><button onClick={() => navigate('/faculty')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Faculty Directory</button></li>
              </ul>
            </div>

            {/* Col 4: Permanent Campus & Contact */}
            <div className="space-y-2.5">
              <div className="font-bold text-slate-900 text-xs uppercase tracking-wider font-mono">
                Permanent Campus
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                5/B Beribandh Main Road, Adabor, Mohammadpur, Dhaka-1207, Bangladesh.
              </p>
              <div className="space-y-1 text-[11px] font-mono text-slate-600">
                <div>Tel: +88 0175555 9301</div>
                <div>
                  Email:{' '}
                  <a href="mailto:admission@bu.edu.bd" className="text-[#8E040D] hover:underline">
                    admission@bu.edu.bd
                  </a>
                </div>
                <div>
                  Tech Partner:{' '}
                  <a
                    href="https://nazmulhasan68.cloud/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-slate-800 hover:text-[#8E040D]"
                  >
                    Creative Nexus IT
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar with Soft Back to Top */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-3">
            <div>
              &copy; 2026 Bangladesh University • Engineered by{' '}
              <a
                href="https://nazmulhasan68.cloud/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-800 font-semibold hover:text-[#8E040D]"
              >
                Nazmul Hasan (Creative Nexus IT)
              </a>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/about')}
                className="hover:text-[#8E040D] transition-colors cursor-pointer font-medium"
              >
                About Founder
              </button>
              <span>•</span>
              <button
                onClick={scrollToTopSoftly}
                className="hover:text-[#8E040D] transition-colors flex items-center gap-1 font-semibold text-slate-600 cursor-pointer"
              >
                <span>Back to Top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>

      <AppDownloadModal isOpen={isAppModalOpen} onClose={() => setIsAppModalOpen(false)} />
    </div>
  );
};

export default CampusDesktopPortalView;
