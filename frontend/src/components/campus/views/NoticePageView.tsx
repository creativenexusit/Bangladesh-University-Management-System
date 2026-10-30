import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  X,
  Calendar,
  Download,
  Eye,
  FileText,
  AlertCircle,
  Pin,
  Building2,
  Share2,
  Printer,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { CampusRole, ROLE_THEMES, getActiveCampusRole } from '../CampusTypes';

interface NoticePageViewProps {
  role?: CampusRole;
  onBack?: () => void;
}

export interface NoticeItem {
  id: string;
  refNo: string;
  title: string;
  bengaliTitle?: string;
  category: 'Academic' | 'Exam' | 'Accounts' | 'Transport' | 'Holiday' | 'Admin';
  date: string;
  time?: string;
  publisher: string;
  publisherDesignation: string;
  isUrgent?: boolean;
  isPinned?: boolean;
  summary: string;
  content: string[];
  hasAttachment?: boolean;
  fileSize?: string;
  viewCount: number;
}

const ALL_NOTICES: NoticeItem[] = [
  {
    id: 'not-01',
    refNo: 'BU/EXAM/2026/842',
    title: 'Summer 2026 Semester Final Examination Schedule & Admit Card Clearance',
    bengaliTitle: 'সামার ২০২৬ সেমিস্টার ফাইনাল পরীক্ষার সময়সূচী ও প্রবেশপত্র বিতরণ সংক্রান্ত বিজ্ঞপ্তি',
    category: 'Exam',
    date: '20 Oct 2026',
    time: '11:30 AM',
    publisher: 'Controller of Examinations',
    publisherDesignation: 'Office of the Controller of Examinations',
    isUrgent: true,
    isPinned: true,
    summary:
      'The semester final examinations for all undergraduate programs will commence from November 15, 2026. Students must complete account clearance and collect physical admit cards by November 08, 2026.',
    content: [
      'This is for the information of all concerned that the Semester Final Examinations of Summer 2026 for all Undergraduate and Graduate programs will commence from Sunday, November 15, 2026.',
      'Students are advised to clear all outstanding tuition and semester fees to receive the official Examination Admit Card from the Accounts & Controller booths.',
      'No student will be allowed to sit for examinations without a verified physical or digital admit card accompanied by the university student ID card.',
      'Detailed course-wise room allocations and slot timings have been published on the respective department notice boards and the DailyCampus portal.',
    ],
    hasAttachment: true,
    fileSize: '1.4 MB PDF',
    viewCount: 1420,
  },
  {
    id: 'not-02',
    refNo: 'BU/ACC/2026/319',
    title: 'Tuition Fee Payment Schedule & 100% Late Fee Waiver Period',
    bengaliTitle: 'টিউশন ফি পরিশোধ ও লেট ফি মওকুফের শেষ সময়সীমা সংক্রান্ত বিজ্ঞপ্তি',
    category: 'Accounts',
    date: '19 Oct 2026',
    time: '02:15 PM',
    publisher: 'Director, Finance & Accounts',
    publisherDesignation: 'Accounts Division, Admin Block',
    isUrgent: true,
    isPinned: false,
    summary:
      'Students can pay remaining semester tuition fees through bKash, Nagad, or Dutch-Bangla Bank with a zero-late-fee facility up to October 31, 2026.',
    content: [
      'Respected students and guardians are hereby notified that the university management has approved an extension of tuition fee payments with 100% late fee waiver up to October 31, 2026.',
      'Payments can be made directly via bKash Merchant Gateway, Dutch-Bangla Rocket, or at designated university bank collection booths at the Permanent Campus.',
      'After payment, online clearance status will automatically sync within 24 hours in your DailyCampus student profile.',
    ],
    hasAttachment: true,
    fileSize: '840 KB PDF',
    viewCount: 980,
  },
  {
    id: 'not-03',
    refNo: 'BU/TRN/2026/115',
    title: 'Special Student Bus Schedule for Permanent Campus Examination Shifts',
    bengaliTitle: 'পরীক্ষাকালীন স্থায়ী ক্যাম্পাসের বিশেষ বাস শিডিউল প্রকাশ',
    category: 'Transport',
    date: '18 Oct 2026',
    time: '09:45 AM',
    publisher: 'Transport Management Committee',
    publisherDesignation: 'Central Transport Fleet Division',
    isUrgent: false,
    isPinned: false,
    summary:
      'Additional transport bus trips have been added across Route 1 (Mirpur), Route 2 (Uttara-Airport), and Route 3 (Sadarghat) to support student commutes during morning and afternoon shifts.',
    content: [
      'In view of the upcoming examination rush, the university transport department has arranged additional fleet trips on all major bus routes connecting Dhaka city and the Permanent Campus (Beribandh Main Road, Adabar, Mohammadpur).',
      'Morning Shift Arrival: Buses will depart terminal pickup points at 06:45 AM sharp.',
      'Evening Shift Departure: Additional buses will leave the Permanent Campus at 05:45 PM and 07:15 PM.',
      'Live GPS tracking of running buses is available on the DailyCampus "Bus Schedule" page.',
    ],
    hasAttachment: true,
    fileSize: '1.1 MB PDF',
    viewCount: 1640,
  },
  {
    id: 'not-04',
    refNo: 'BU/REG/2026/502',
    title: 'University Closure on Account of National Holidays',
    bengaliTitle: 'জাতীয় ছুটি উপলক্ষে বিশ্ববিদ্যালয় বন্ধের নোটিশ',
    category: 'Holiday',
    date: '16 Oct 2026',
    time: '04:00 PM',
    publisher: 'Office of the Registrar',
    publisherDesignation: 'Bangladesh University Central Administration',
    isUrgent: false,
    isPinned: false,
    summary:
      'All academic classes, departmental laboratories, and administrative offices will remain closed on Sunday, October 26, 2026.',
    content: [
      'This is for the information of all faculty members, officers, staff, and students of Bangladesh University that the university will remain closed on Sunday, October 26, 2026, on account of public national holidays.',
      'All emergency services, campus security control rooms, and transport maintenance booths will remain operational 24/7 as per usual roster.',
      'All regular class activities and administrative services will resume on Monday, October 27, 2026, at 08:30 AM.',
    ],
    hasAttachment: false,
    viewCount: 750,
  },
  {
    id: 'not-05',
    refNo: 'BU/ACAD/2026/221',
    title: 'Course Pre-Registration & Academic Advising for Fall 2026',
    bengaliTitle: 'ফল ২০২৬ সেমিস্টারের কোর্স প্রি-রেজিস্ট্রেশন ও অ্যাডভাইজিং বিজ্ঞপ্তি',
    category: 'Academic',
    date: '14 Oct 2026',
    time: '10:00 AM',
    publisher: 'Academic Council & Dean Office',
    publisherDesignation: 'Faculty of Science & Engineering',
    isUrgent: false,
    isPinned: false,
    summary:
      'Online course pre-registration will be open from October 25 to November 05, 2026. All students must consult their designated batch advisors before section lock.',
    content: [
      'Pre-registration for Fall 2026 Semester will be conducted via the student web portal between October 25 and November 05, 2026.',
      'Students are instructed to consult their respective batch advisors to review prerequisite course clearances and credit limits before submission.',
      'Retake and improvement requests must be submitted directly through the department coordinator counter with verified transcript copies.',
    ],
    hasAttachment: true,
    fileSize: '920 KB PDF',
    viewCount: 1120,
  },
  {
    id: 'not-06',
    refNo: 'BU/PROC/2026/094',
    title: 'Mandatory Display of Student Digital/Physical ID Card Within Campus Premises',
    bengaliTitle: 'ক্যাম্পাসে আইডি কার্ড পরিধান ও প্রদর্শন বাধ্যতামূলক সংক্রান্ত নির্দেশনা',
    category: 'Admin',
    date: '12 Oct 2026',
    time: '12:30 PM',
    publisher: 'Office of the Proctor',
    publisherDesignation: 'Campus Security & Proctorial Vigilance Team',
    isUrgent: true,
    isPinned: false,
    summary:
      'Students are strictly required to visibly wear their physical ID card or display the active DailyCampus digital ID at main campus gates, library, and cafeteria counters.',
    content: [
      'To maintain campus discipline, security surveillance, and verify valid enrollment, all students of Bangladesh University are instructed to wear their official Student ID card visibly while entering and staying within campus premises.',
      'Security guards and on-duty proctors have been authorized to deny entry to unauthorized individuals without university verification.',
      'Students who have misplaced physical cards may display their active DailyCampus digital ID pass on their smartphone while re-issue is in process.',
    ],
    hasAttachment: false,
    viewCount: 890,
  },
  {
    id: 'not-07',
    refNo: 'BU/LIB/2026/047',
    title: 'Central Library Extended Evening Reading Hours for Midterm Preparation',
    bengaliTitle: 'পরীক্ষার প্রস্তুতিতে সেন্ট্রাল লাইব্রেরির সময়সীমা বর্ধিতকরণ',
    category: 'Academic',
    date: '10 Oct 2026',
    time: '03:45 PM',
    publisher: 'Head Librarian',
    publisherDesignation: 'Central Library, Building A, 4th Floor',
    isUrgent: false,
    isPinned: false,
    summary:
      'The Central Library study halls and digital archive cubicles will remain open until 08:30 PM on all working days starting next week.',
    content: [
      'To assist students in preparing for upcoming examinations, the university central library will extend its operating hours until 08:30 PM (Saturday to Thursday).',
      'The digital reference section, high-speed Wi-Fi study zone, and question bank archives will be fully staffed during extended hours.',
      'Students are reminded to maintain complete silence in the quiet study zones.',
    ],
    hasAttachment: true,
    fileSize: '650 KB PDF',
    viewCount: 620,
  },
];

const CATEGORIES = [
  'All',
  'Academic',
  'Exam',
  'Accounts',
  'Transport',
  'Holiday',
  'Admin',
] as const;

export const NoticePageView: React.FC<NoticePageViewProps> = ({ role, onBack }) => {
  const navigate = useNavigate();
  const currentRole = role || getActiveCampusRole();
  const theme = ROLE_THEMES[currentRole];
  const handleBack = onBack || (() => navigate('/'));

  // Filter & Search states
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);

  // Filter notices based on category and search query
  const filteredNotices = useMemo(() => {
    return ALL_NOTICES.filter(notice => {
      const matchCategory =
        selectedCategory === 'All' ||
        notice.category.toLowerCase() === selectedCategory.toLowerCase();

      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        notice.title.toLowerCase().includes(q) ||
        (notice.bengaliTitle && notice.bengaliTitle.toLowerCase().includes(q)) ||
        notice.refNo.toLowerCase().includes(q) ||
        notice.publisher.toLowerCase().includes(q) ||
        notice.summary.toLowerCase().includes(q);

      return matchCategory && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Pinned Notice (first urgent or pinned notice)
  const pinnedNotice = useMemo(() => {
    return ALL_NOTICES.find(n => n.isPinned) || ALL_NOTICES[0];
  }, []);

  const handleShareNotice = (notice: NoticeItem) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `[BU Notice] ${notice.title} (${notice.refNo}) - View on DailyCampus Portal: ${window.location.origin}/notices`
      );
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2500);
    }
  };

  const handleDownloadNotice = (notice: NoticeItem) => {
    setDownloadFeedback(notice.id);
    setTimeout(() => {
      setDownloadFeedback(null);
      alert(`Downloading official circular: ${notice.refNo}.pdf`);
    }, 600);
  };

  const getCategoryBadgeStyle = (category: string) => {
    switch (category.toLowerCase()) {
      case 'exam':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'academic':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'accounts':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'transport':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'holiday':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans select-none pb-28">
      {/* 1. Sticky Top Header with Back Button (docks below desktop fixed navbar) */}
      <header className="sticky top-0 sm:top-16 z-30 bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleBack}
              className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000]">
                NOTICES
              </span>
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                Notice Board
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000] text-[10px] font-mono font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#990000] animate-pulse" />
              <span>LIVE UPDATES</span>
            </span>
          </div>
        </div>
      </header>

      {/* 2. Main Content Container */}
      <main className="w-full max-w-4xl mx-auto px-4 py-4 space-y-3.5 flex-1">
        {/* Search Bar */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notices by keyword, exam, routine, ref no..."
            className="w-full pl-9 pr-9 py-1.5 bg-white border border-slate-300 rounded text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`py-1 px-3 rounded text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#990000] text-white'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Pinned Executive Notice Card */}
        {selectedCategory === 'All' && !searchQuery && pinnedNotice && (
          <div className="bg-white rounded p-4 border-l-4 border-l-[#990000] border border-slate-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded bg-red-50 text-[#990000] border border-red-200 flex items-center justify-center">
                  <Pin className="w-3 h-3" />
                </span>
                <span className="text-[10px] font-bold text-[#990000] uppercase tracking-wider font-mono">
                  Pinned University Circular
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                {pinnedNotice.refNo}
              </span>
            </div>

            <h2 className="text-sm font-bold text-slate-900 leading-snug">
              {pinnedNotice.title}
            </h2>
            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-medium">
              {pinnedNotice.summary}
            </p>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{pinnedNotice.date}</span>
                <span>•</span>
                <span className="font-semibold text-slate-700">{pinnedNotice.publisher}</span>
              </div>

              <button
                onClick={() => setSelectedNotice(pinnedNotice)}
                className="px-3 py-1 rounded text-white text-xs font-semibold bg-[#990000] hover:bg-[#7a0000] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View Notice</span>
              </button>
            </div>
          </div>
        )}

        {/* Notices Count & Sorting Status */}
        <div className="flex items-center justify-between px-1 text-xs">
          <span className="font-bold text-slate-800">
            {filteredNotices.length} Notice{filteredNotices.length !== 1 ? 's' : ''} Published
          </span>
          <span className="text-slate-400 text-[11px] font-mono">Sorted by latest date</span>
        </div>

        {/* Notices List */}
        {filteredNotices.length === 0 ? (
          <div className="bg-white rounded p-8 border border-slate-200 text-center space-y-3">
            <div className="w-10 h-10 rounded bg-slate-100 mx-auto flex items-center justify-center text-slate-400 border border-slate-200">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">No notices found</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              We couldn't find any announcements matching &quot;{searchQuery}&quot;. Try clearing filters or searching for another keyword.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
            >
              Clear Search & Filter
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredNotices.map((notice) => (
              <div
                key={notice.id}
                className={`bg-white rounded p-4 border transition-colors ${
                  notice.isUrgent
                    ? 'border-l-4 border-l-[#990000] border-slate-200'
                    : 'border-slate-200 hover:border-[#990000]/40'
                }`}
              >
                {/* Notice Top Meta: Category + Ref + Date */}
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded border font-mono ${getCategoryBadgeStyle(
                        notice.category
                      )}`}
                    >
                      {notice.category}
                    </span>
                    {notice.isUrgent && (
                      <span className="inline-flex items-center gap-1 text-[9.5px] font-bold text-[#990000] bg-red-50 px-1.5 py-0.2 rounded border border-red-200 font-mono">
                        <AlertCircle className="w-3 h-3" />
                        <span>URGENT</span>
                      </span>
                    )}
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono">
                    {notice.refNo}
                  </span>
                </div>

                {/* Notice Title */}
                <h3
                  onClick={() => setSelectedNotice(notice)}
                  className="text-sm font-bold text-slate-900 leading-snug hover:text-[#990000] transition-colors cursor-pointer"
                >
                  {notice.title}
                </h3>

                {notice.bengaliTitle && (
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    {notice.bengaliTitle}
                  </p>
                )}

                {/* Notice Summary */}
                <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed font-medium">
                  {notice.summary}
                </p>

                {/* Notice Footer: Date, Publisher, Action Buttons */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{notice.date}</span>
                    <span>•</span>
                    <span className="font-semibold text-slate-700">{notice.publisher}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {notice.hasAttachment && (
                      <button
                        onClick={() => handleDownloadNotice(notice)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded border border-slate-200 transition-colors cursor-pointer"
                        title="Download PDF Notice"
                      >
                        <Download className="w-3 h-3 text-slate-500" />
                        <span>PDF</span>
                      </button>
                    )}

                    <button
                      onClick={() => setSelectedNotice(notice)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded text-white bg-[#990000] hover:bg-[#7a0000] transition-colors cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 3. Executive Notice Details Modal */}
      {selectedNotice && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border border-slate-200 rounded max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded border font-mono ${getCategoryBadgeStyle(
                      selectedNotice.category
                    )}`}
                  >
                    {selectedNotice.category}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 font-bold">
                    {selectedNotice.refNo}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">
                  {selectedNotice.title}
                </h3>
              </div>

              <button
                onClick={() => setSelectedNotice(null)}
                className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors border border-slate-200 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-4 space-y-3.5 overflow-y-auto flex-1 text-xs leading-relaxed text-slate-700">
              {/* Publishing Authority Banner */}
              <div className="p-2.5 bg-slate-50 rounded border border-slate-200 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <div>
                    <span className="font-bold text-slate-800 block">
                      {selectedNotice.publisher}
                    </span>
                    <span className="text-slate-500">{selectedNotice.publisherDesignation}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-slate-400 block font-medium font-mono text-[10px]">Issue Date</span>
                  <span className="font-bold text-slate-800 font-mono">{selectedNotice.date}</span>
                </div>
              </div>

              {/* Full Notice Content Paragraphs */}
              <div className="space-y-2 pt-0.5 text-xs text-slate-700 leading-relaxed font-medium">
                {selectedNotice.content.map((para, index) => (
                  <p key={index} className="leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>

              {/* PDF Document Attachment Card if present */}
              {selectedNotice.hasAttachment && (
                <div className="p-3 rounded bg-red-50/60 border border-red-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded bg-red-100 text-[#990000] border border-red-200 flex items-center justify-center">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 text-xs block">
                        Official Signed Circular (PDF)
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {selectedNotice.fileSize || 'PDF Document'}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDownloadNotice(selectedNotice)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              )}
            </div>

            {/* Modal Bottom Actions */}
            <div className="p-3 border-t border-slate-200 bg-white flex items-center justify-between gap-2">
              <button
                onClick={() => handleShareNotice(selectedNotice)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copyFeedback ? 'Link Copied!' : 'Share Notice'}</span>
              </button>

              <button
                onClick={() => setSelectedNotice(null)}
                className="px-4 py-1.5 rounded text-white text-xs font-semibold bg-slate-900 hover:bg-black transition-colors cursor-pointer"
              >
                Close Notice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoticePageView;
