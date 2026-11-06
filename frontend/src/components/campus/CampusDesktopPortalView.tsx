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
  ShieldCheck,
  Calendar,
  Bus,
  Download,
  Smartphone,
  QrCode,
  Check,
  Copy,
  ArrowRight,
  ChevronRight,
  Utensils,
  HeartPulse,
  Trophy,
  MessageSquareQuote,
  Code2,
  ArrowUp,
  LogIn,
  LogOut,
  User as UserIcon,
  Bell,
  MapPin,
  ExternalLink,
  Building2,
  X,
} from 'lucide-react';

interface CampusDesktopPortalViewProps {
  currentRole?: string;
}

export const CampusDesktopPortalView: React.FC<CampusDesktopPortalViewProps> = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector(state => state.auth);

  const [isCopied, setIsCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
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

  const handleDownloadApk = () => {
    setIsDownloading(true);
    setToastMessage('Downloading DailyCampus Android APK...');
    setTimeout(() => {
      setIsDownloading(false);
      const element = document.createElement('a');
      const file = new Blob([
        `DailyCampus Android App Installer\nVersion: 2.4.0\nPackage: bd.edu.bu.dailycampus\nServer: Bangladesh University IT Registrar`,
      ], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = 'DailyCampus_BU_v2.4.apk';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      setToastMessage('APK package downloaded successfully');
      setTimeout(() => setToastMessage(null), 3000);
    }, 1000);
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

  // Co-curricular facilities (4 per row, concise names)
  const coCurricularItems = [
    { id: 'library', title: 'Central Library', icon: BookOpen, route: '/library' },
    { id: 'canteen', title: 'Campus Cafeteria', icon: Utensils, route: '/canteen' },
    { id: 'security', title: 'Campus Security', icon: ShieldCheck, route: '/security' },
    { id: 'blood', title: 'Blood Donors Club', icon: HeartPulse, route: '/blood' },
    { id: 'sports', title: 'Sports Club', icon: Trophy, route: '/sports' },
    { id: 'debate', title: 'Debate & Cultural', icon: MessageSquareQuote, route: '/debate' },
    { id: 'labs', title: 'IT & Research Labs', icon: Code2, route: '/facilities' },
    { id: 'helpdesk', title: 'Student Helpdesk', icon: Building2, route: '/administration' },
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
      {/* 3. ACADEMIC SECTION (Clean 6-Card Services Grid)                   */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-10 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Academic &amp; Operational Portals
            </h2>
            <span className="text-xs text-slate-400 font-medium">Quick Directory</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* 1. Class Routine */}
            <div
              onClick={() => navigate('/routine')}
              className="p-4 rounded-xl border border-slate-200/90 bg-white hover:border-[#990000]/40 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-red-50 text-[#990000] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors truncate">
                    Class Routine &amp; Timetable
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    Weekly schedules &amp; room slots
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#990000] group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
            </div>

            {/* 2. Campus Bus Map */}
            <div
              onClick={() => navigate('/bus')}
              className="p-4 rounded-xl border border-slate-200/90 bg-white hover:border-[#990000]/40 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                  <Bus className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors truncate">
                    Campus Bus &amp; Live Map
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    12 city routes with live GPS
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#990000] group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
            </div>

            {/* 3. Student Portal */}
            <div
              onClick={() => navigate('/student')}
              className="p-4 rounded-xl border border-slate-200/90 bg-white hover:border-[#990000]/40 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-red-50 text-[#990000] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors truncate">
                    Student Portal
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    Profile, courses &amp; digital ID
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#990000] group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
            </div>

            {/* 4. Faculty Portal */}
            <div
              onClick={() => navigate('/faculty')}
              className="p-4 rounded-xl border border-slate-200/90 bg-white hover:border-[#990000]/40 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors truncate">
                    Faculty &amp; Teacher Hub
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    Routine, contacts &amp; faculty directory
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#990000] group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
            </div>

            {/* 5. Department Coordinator */}
            <div
              onClick={() => navigate('/dept')}
              className="p-4 rounded-xl border border-slate-200/90 bg-white hover:border-[#990000]/40 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors truncate">
                    Academic Departments
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    Programs, syllabus &amp; faculties
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#990000] group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
            </div>

            {/* 6. Administration */}
            <div
              onClick={() => navigate('/administration')}
              className="p-4 rounded-xl border border-slate-200/90 bg-white hover:border-[#8E040D]/40 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-slate-700" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#8E040D] transition-colors truncate">
                    Administration
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    Offices, leadership &amp; services
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#8E040D] group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
            </div>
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

            {/* Banner 2 (1/3 width = 4 cols): Download Mobile App Card (Brand Color BG, Concise) */}
            <div className="lg:col-span-4 bg-[#8E040D] rounded-2xl border border-red-950/20 p-6 text-white flex flex-col justify-between shadow-sm">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase bg-white/20 text-white px-2.5 py-0.5 rounded-full">
                    Android APK
                  </span>
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                    Download App
                  </h3>
                  <p className="text-xs text-white/80 mt-0.5">
                    DailyCampus Mobile Application for Students &amp; Faculty
                  </p>
                </div>
              </div>

              <div className="pt-4 flex items-center gap-2.5">
                <button
                  onClick={handleDownloadApk}
                  disabled={isDownloading}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-white text-[#8E040D] hover:bg-slate-100 font-extrabold text-xs shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>{isDownloading ? 'Downloading...' : 'Download APK'}</span>
                </button>

                {/* Compact Mini QR */}
                <div
                  className="w-10 h-10 rounded-xl bg-white p-1 shrink-0 flex items-center justify-center shadow-xs"
                  title="Scan & open on mobile"
                >
                  <QrCode className="w-full h-full text-[#8E040D]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 5. CO-CURRICULAR SECTION (Campus Facilities & Clubs - 4 per row)    */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section id="facilities-section" className="py-10 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Campus Facilities &amp; Student Life
            </h2>
            <span className="text-xs text-slate-400 font-medium">Resources &amp; Clubs</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {coCurricularItems.map(item => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  onClick={() => navigate(item.route)}
                  className="p-3.5 rounded-xl border border-slate-200/90 bg-white hover:border-[#8E040D]/40 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 group-hover:bg-red-50 text-slate-700 group-hover:text-[#8E040D] flex items-center justify-center shrink-0 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-900 group-hover:text-[#8E040D] truncate transition-colors">
                      {item.title}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#8E040D] group-hover:translate-x-0.5 transition-all shrink-0 ml-1.5" />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 6. DEVELOPER INFO SECTION (Creative Nexus IT - Simple Clean Color)  */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-10 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#8E040D]" />
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Platform Architecture &amp; Engineering
              </h2>
            </div>
            <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              v2.4.0 Production Live
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Developer Card 1: Core Engineering */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#8E040D] text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                  CN
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Creative Nexus IT</h3>
                  <p className="text-xs text-slate-500 font-mono">
                    Lead Technology &amp; Systems Engineering Partner
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                DailyCampus is architected by Creative Nexus IT as the unified digital operations system for Bangladesh University.
              </p>

              {/* Clean Architecture Badges */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-center">
                  <div className="text-[9px] font-mono text-slate-400">FRONTEND</div>
                  <div className="text-[11px] font-bold text-slate-800 mt-0.5">React 19 + TS</div>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-center">
                  <div className="text-[9px] font-mono text-slate-400">STYLING</div>
                  <div className="text-[11px] font-bold text-slate-800 mt-0.5">Tailwind CSS</div>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-center">
                  <div className="text-[9px] font-mono text-slate-400">BACKEND</div>
                  <div className="text-[11px] font-bold text-slate-800 mt-0.5">Node + Express</div>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-center">
                  <div className="text-[9px] font-mono text-slate-400">DATABASE</div>
                  <div className="text-[11px] font-bold text-slate-800 mt-0.5">MongoDB Atlas</div>
                </div>
              </div>
            </div>

            {/* Developer Card 2: System Status & Action */}
            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between space-y-3 shadow-xs">
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-slate-100 text-slate-600">
                  <span className="text-slate-400">Target Institution:</span>
                  <span className="text-slate-900 font-semibold">Bangladesh University</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-100 text-slate-600">
                  <span className="text-slate-400">Engineering:</span>
                  <span className="text-slate-900 font-semibold">Creative Nexus IT</span>
                </div>
                <div className="flex items-center justify-between py-1 text-slate-600">
                  <span className="text-slate-400">Performance:</span>
                  <span className="text-emerald-600 font-mono font-semibold">&lt; 150ms Response</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => navigate('/administration')}
                  className="flex-1 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200 transition-all text-center cursor-pointer"
                >
                  Administration Info
                </button>
                <button
                  onClick={scrollToTopSoftly}
                  className="px-4 py-2 rounded-lg bg-[#8E040D] hover:bg-[#720209] text-white text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span>Top</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* 7. PROFESSIONAL EXECUTIVE FOOTER (Clean Simple Color Combination)   */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <footer className="bg-white text-slate-600 py-12 text-xs border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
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
                Unified digital routines, bus transport monitoring, and academic operations platform.
              </p>
              <div className="text-[11px] text-slate-500 font-mono">
                UGC Approved • Established 2001
              </div>
            </div>

            {/* Col 2: Academic Portals */}
            <div className="space-y-2.5">
              <div className="font-bold text-slate-900 text-xs uppercase tracking-wider font-mono">
                Academic Portals
              </div>
              <ul className="space-y-1.5 text-[11px]">
                <li><button onClick={() => navigate('/routine')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Class Routine</button></li>
                <li><button onClick={() => navigate('/exam-routine')} className="hover:text-[#8E040D] transition-colors cursor-pointer text-[#8E040D] font-bold">Exam Routine (Fall 2026)</button></li>
                <li><button onClick={() => navigate('/bus')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Campus Bus Live Map</button></li>
                <li><button onClick={() => navigate('/student')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Student Profile &amp; ID</button></li>
                <li><button onClick={() => navigate('/faculty')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Faculty Hub</button></li>
                <li><button onClick={() => navigate('/dept')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Department Portals</button></li>
              </ul>
            </div>

            {/* Col 3: Student Facilities */}
            <div className="space-y-2.5">
              <div className="font-bold text-slate-900 text-xs uppercase tracking-wider font-mono">
                Campus Facilities
              </div>
              <ul className="space-y-1.5 text-[11px]">
                <li><button onClick={() => navigate('/library')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Central Library</button></li>
                <li><button onClick={() => navigate('/canteen')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Cafeteria Services</button></li>
                <li><button onClick={() => navigate('/security')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Safety &amp; Security Office</button></li>
                <li><button onClick={() => navigate('/blood')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Blood Donors Network</button></li>
                <li><button onClick={() => navigate('/sports')} className="hover:text-[#8E040D] transition-colors cursor-pointer">Sports &amp; Athletics</button></li>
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
                <div>Email: info@bu.edu.bd</div>
                <div>Technical Support: Creative Nexus IT</div>
              </div>
            </div>
          </div>

          {/* Bottom Bar with Soft Back to Top */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-3">
            <div>
              &copy; 2026 Bangladesh University • Designed &amp; Developed by <span className="text-slate-800 font-semibold">Creative Nexus IT</span>.
            </div>
            <div className="flex items-center gap-4">
              <span>Security Verified</span>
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
    </div>
  );
};

export default CampusDesktopPortalView;
