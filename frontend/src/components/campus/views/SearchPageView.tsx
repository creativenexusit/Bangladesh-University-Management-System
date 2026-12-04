import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  Clock,
  ArrowRight,
  BookOpen,
  Bus,
  FileText,
  Building2,
  Users,
  Briefcase,
  Home,
  UserCheck,
  HeartPulse,
  Shield,
} from 'lucide-react';
import { useGetDepartmentsQuery } from '../../../features/infrastructure/infrastructureApi';
import { useGetTeachersQuery } from '../../../features/identity/identityApi';
import { useGetExamRoutinesQuery } from '../../../features/examination/examRoutineApi';
import { useGetCampusClubsQuery, useGetCampusPostsQuery } from '../../../features/campus/campusApi';
import { useGetNoticesQuery } from '../../../features/operations/routine/routineApi';
import { useGetBusSchedulesQuery } from '../../../features/routine/busScheduleApi';
import { getDepartmentClubsFromStore } from '../../../features/admin/adminEntityStore';

interface SearchPageViewProps {
  role?: string;
  onBack?: () => void;
  onSelectAction?: (action: string) => void;
}

interface SearchResultItem {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  route: string;
}

export const SearchPageView: React.FC<SearchPageViewProps> = ({
  onBack,
  onSelectAction,
}) => {
  const navigate = useNavigate();
  const handleBack = onBack || (() => navigate('/'));
  const [query, setQuery] = useState('');

  const { data: deptData } = useGetDepartmentsQuery();
  const { data: teacherData } = useGetTeachersQuery();
  const { data: examData } = useGetExamRoutinesQuery();
  const { data: postData } = useGetCampusPostsQuery();
  const { data: clubData } = useGetCampusClubsQuery();
  const { data: noticeData } = useGetNoticesQuery({});
  const { data: busData } = useGetBusSchedulesQuery();

  const quickLinks = [
    { label: 'Class Routine', route: '/routine', action: 'routine', icon: Clock },
    { label: 'Exam Routine', route: '/exam', action: 'exam', icon: BookOpen },
    { label: 'Bus Schedule', route: '/bus', action: 'bus', icon: Bus },
    { label: 'Departments', route: '/dept', action: 'dept', icon: Building2 },
    { label: 'Faculty', route: '/faculty', action: 'faculty', icon: UserCheck },
    { label: 'Clubs', route: '/clubs', action: 'clubs', icon: Users },
    { label: 'Jobs', route: '/jobs', action: 'jobs', icon: Briefcase },
    { label: 'Hostel', route: '/hostel', action: 'hostel', icon: Home },
    { label: 'Blood', route: '/blood', action: 'blood', icon: HeartPulse },
    { label: 'Notices', route: '/notices', action: 'notice', icon: FileText },
    { label: 'Administration', route: '/administration', action: 'admin', icon: Shield },
  ];

  const allSearchItems = useMemo<SearchResultItem[]>(() => {
    const items: SearchResultItem[] = [];

    // 1. Departments
    const departments = deptData?.departments || [];
    departments.forEach((d: any) => {
      items.push({
        id: `dept-${d._id || d.shortCode}`,
        title: `${d.shortCode}: ${d.name}`,
        subtitle: d.faculty || 'Academic Department',
        category: 'Department',
        route: `/dept/${(d.shortCode || '').toLowerCase()}`,
      });
    });

    // 2. Faculty / Teachers
    const teachers = teacherData?.teachers || [];
    teachers.forEach((t: any) => {
      const name = t.userId?.name || t.name || 'Faculty Member';
      const dept = t.departmentId?.shortCode || '';
      items.push({
        id: `teacher-${t._id}`,
        title: name,
        subtitle: [t.designation, dept, t.initials].filter(Boolean).join(' • '),
        category: 'Faculty',
        route: '/faculty',
      });
    });

    // 3. Exam Routines
    const exams = examData?.exams || [];
    exams.slice(0, 80).forEach((e: any, idx: number) => {
      items.push({
        id: `exam-${e._id || idx}`,
        title: `${e.courseCode}: ${e.courseTitle}`,
        subtitle: `${e.departmentCode || e.deptCode || ''} • Batch ${e.batch} • ${e.examDateStr || e.examDate || ''} (${e.timeSlot || ''})`,
        category: 'Exam Routine',
        route: `/exam/${(e.departmentCode || e.deptCode || 'cse').toLowerCase()}`,
      });
    });

    // 4. Jobs & Hostels
    const posts = postData?.posts || [];
    posts.forEach((p) => {
      items.push({
        id: `post-${p._id}`,
        title: p.title,
        subtitle: `${p.locationOrOrg}${p.compensationOrRent ? ` • ${p.compensationOrRent}` : ''}`,
        category: p.type === 'JOB' ? 'Jobs' : 'Hostel',
        route: p.type === 'JOB' ? '/jobs' : '/hostel',
      });
    });

    // 5. Clubs (Backend + Local)
    const serverClubs = clubData?.clubs || [];
    const localClubs = getDepartmentClubsFromStore();
    const clubSeen = new Set<string>();
    [...serverClubs, ...localClubs].forEach((c: any) => {
      const key = `${(c.deptCode || '').toUpperCase()}::${(c.name || '').toLowerCase()}`;
      if (clubSeen.has(key)) return;
      clubSeen.add(key);
      items.push({
        id: `club-${c._id || c.id}`,
        title: c.name,
        subtitle: `${(c.deptCode || 'Campus').toUpperCase()} Club`,
        category: 'Club',
        route: '/clubs',
      });
    });

    // 6. Notices
    const notices = (noticeData as any)?.notices || [];
    notices.forEach((n: any) => {
      items.push({
        id: `notice-${n._id}`,
        title: n.title,
        subtitle: n.category || 'Campus Notice',
        category: 'Notice',
        route: '/notices',
      });
    });

    // 7. Bus Schedules
    const buses = (busData as any)?.schedules || (busData as any)?.routes || [];
    buses.forEach((b: any, idx: number) => {
      items.push({
        id: `bus-${b._id || idx}`,
        title: b.routeName || b.name || `Bus Route ${b.routeNumber || idx + 1}`,
        subtitle: b.stops?.join(' → ') || b.departureTime || 'University Bus',
        category: 'Bus',
        route: '/bus',
      });
    });

    return items;
  }, [deptData, teacherData, examData, postData, clubData, noticeData, busData]);

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allSearchItems.slice(0, 12);
    }
    return allSearchItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          (item.subtitle || '').toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 40);
  }, [allSearchItems, query]);

  const handleShortcutClick = (item: (typeof quickLinks)[number]) => {
    if (onSelectAction) {
      onSelectAction(item.action);
    } else {
      navigate(item.route);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col select-none pb-28">
      {/* Sticky Top Search Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-2.5 flex items-center gap-2.5">
          <button
            onClick={handleBack}
            className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 shrink-0 cursor-pointer"
            title="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search exams, faculty, departments, clubs, jobs, hostel, bus..."
              className="w-full bg-slate-50 border border-slate-300 rounded pl-9 pr-3 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#990000] font-medium transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-3xl mx-auto px-4 py-4 space-y-5">
        {/* Quick Suggestion Pills */}
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-2 px-1">
            Quick Shortcuts
          </span>
          <div className="flex flex-wrap gap-2">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={() => handleShortcutClick(item)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-[#990000]/40 transition-colors cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 text-[#990000]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Search Results */}
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-2 px-1">
            {query.trim()
              ? `Search Results (${filteredResults.length})`
              : `Campus Directory Preview (${allSearchItems.length} indexed)`}
          </span>

          {filteredResults.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
              No matching records found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="space-y-1.5">
              {filteredResults.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.route)}
                  className="w-full bg-white rounded-lg p-3 border border-slate-200 hover:border-[#990000]/40 flex items-center justify-between text-left transition-colors cursor-pointer gap-3"
                >
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight truncate">
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-[10px] font-bold text-[#990000] bg-red-50 border border-red-100 px-1.5 py-0.5 rounded uppercase">
                        {item.category}
                      </span>
                      {item.subtitle && (
                        <span className="text-[11px] text-slate-500 truncate">
                          {item.subtitle}
                        </span>
                      )}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPageView;
