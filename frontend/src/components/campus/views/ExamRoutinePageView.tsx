import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import {
  Calendar,
  Clock,
  DoorOpen,
  UserCheck,
  GraduationCap,
  Search,
  Printer,
  ChevronRight,
  ChevronLeft,
  Building2,
  FileSpreadsheet,
  Users,
  Sparkles,
  BookOpen,
  Filter,
  CheckCircle2,
  Layers,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import {
  ExamRoutineItem,
  getAdminExamRoutines,
  getAdminDepartments,
  getAdminTeachers,
  getAdminRooms,
} from '../../../features/admin/adminEntityStore';
import { useGetAllExamRoutinesQuery } from '../../../features/routine/routineApi';

const COLOR_MAP: Record<string, { bg: string; text: string; border: string; pill: string }> = {
  '#10b981': { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200', pill: 'bg-emerald-600 text-white' },
  '#3b82f6': { bg: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-200', pill: 'bg-blue-600 text-white' },
  '#8b5cf6': { bg: 'bg-purple-50', text: 'text-purple-800', border: 'border-purple-200', pill: 'bg-purple-600 text-white' },
  '#f59e0b': { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200', pill: 'bg-amber-600 text-white' },
  '#ec4899': { bg: 'bg-pink-50', text: 'text-pink-800', border: 'border-pink-200', pill: 'bg-pink-600 text-white' },
  '#06b6d4': { bg: 'bg-cyan-50', text: 'text-cyan-800', border: 'border-cyan-200', pill: 'bg-cyan-600 text-white' },
  '#6366f1': { bg: 'bg-indigo-50', text: 'text-indigo-800', border: 'border-indigo-200', pill: 'bg-indigo-600 text-white' },
  '#f97316': { bg: 'bg-orange-50', text: 'text-orange-800', border: 'border-orange-200', pill: 'bg-orange-600 text-white' },
  '#14b8a6': { bg: 'bg-teal-50', text: 'text-teal-800', border: 'border-teal-200', pill: 'bg-teal-600 text-white' },
  '#84cc16': { bg: 'bg-lime-50', text: 'text-lime-800', border: 'border-lime-200', pill: 'bg-lime-600 text-white' },
};

export const ExamRoutinePageView: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ deptCode?: string; batch?: string; section?: string }>();

  // Extract dept, batch, section from URL parameters
  const routeDept = (params.deptCode || '').replace(/^dept[=-]/i, '').toUpperCase();
  const routeBatch = (params.batch || '').replace(/^batch[=-]/i, '');
  const routeSection = (params.section || '').replace(/^section[=-]/i, '').toUpperCase();

  const [exams, setExams] = useState<ExamRoutineItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'batch' | 'sheets' | 'teacher' | 'room'>('batch');

  // Filter selections
  const [selectedDept, setSelectedDept] = useState<string>(routeDept || 'CSE');
  const [selectedSessionType, setSelectedSessionType] = useState<'Midterm' | 'Final' | 'ALL'>('Midterm');
  const [selectedBatch, setSelectedBatch] = useState<string>(routeBatch || '70');
  const [selectedSection, setSelectedSection] = useState<string>(routeSection || 'ALL');
  const [selectedDateSheet, setSelectedDateSheet] = useState<string>('ALL');
  const [selectedTeacher, setSelectedTeacher] = useState<string>('');
  const [selectedRoom, setSelectedRoom] = useState<string>('');

  // Stores
  const campusDepts = getAdminDepartments();
  const campusTeachers = getAdminTeachers();
  const campusRooms = getAdminRooms();

  // RTK Query backend fetch
  const { data: apiExamsData } = useGetAllExamRoutinesQuery();

  // Load from store / API
  useEffect(() => {
    const localExams = getAdminExamRoutines();
    if (apiExamsData?.exams && apiExamsData.exams.length > 0) {
      // Overlay API exams
      const idMap = new Map<string, ExamRoutineItem>();
      localExams.forEach((e) => idMap.set(e.id, e));
      apiExamsData.exams.forEach((item: any) => {
        const id = item._id || item.id;
        idMap.set(id, {
          id,
          deptCode: item.departmentCode || item.deptCode || 'CSE',
          courseCode: item.courseCode || '',
          courseTitle: item.courseTitle || item.courseCode || '',
          batch: item.batch || '',
          section: item.section || 'A',
          dayNumber: item.dayNumber || 'Day 01',
          examDate: item.examDateStr || (typeof item.examDate === 'string' ? item.examDate.slice(0, 10) : '2026-10-28'),
          dayOfWeek: item.dayOfWeek || '',
          programType: item.programType || 'Day Program',
          timeSlot: item.timeSlot || '10:00 AM - 11:30 AM',
          roomCode: item.roomCode || '',
          invigilator: item.invigilator || '',
          coInvigilators: item.coInvigilators || '',
          studentCount: item.studentCount || 30,
          colorTag: item.colorTag || '#3b82f6',
          sessionType: item.sessionType || 'Midterm',
          status: item.status === 'CANCELLED' ? 'Completed' : 'Scheduled',
          examTitle: item.examTitle || 'Mid Term Exam Routine, Fall 2026',
          term: item.term || 'Fall 2026',
        });
      });
      setExams(Array.from(idMap.values()));
    } else {
      setExams(localExams);
    }
  }, [apiExamsData]);

  // Sync route params with local state
  useEffect(() => {
    if (routeDept) setSelectedDept(routeDept);
    if (routeBatch) setSelectedBatch(routeBatch);
    if (routeSection) setSelectedSection(routeSection);
  }, [routeDept, routeBatch, routeSection]);

  // Filter exams by dept and session type
  const deptExams = useMemo(() => {
    return exams.filter((e) => {
      const matchDept = selectedDept === 'ALL' || e.deptCode.toUpperCase() === selectedDept.toUpperCase();
      const matchSession = selectedSessionType === 'ALL' || (e.sessionType || 'Midterm').toLowerCase() === selectedSessionType.toLowerCase();
      return matchDept && matchSession;
    });
  }, [exams, selectedDept, selectedSessionType]);

  // Distinct available batches for selected department
  const availableBatches = useMemo(() => {
    const set = new Set<string>();
    deptExams.forEach((e) => {
      if (e.batch && e.batch.trim()) set.add(e.batch.trim());
    });
    return Array.from(set).sort((a, b) => {
      const numA = parseInt(a, 10);
      const numB = parseInt(b, 10);
      if (!isNaN(numA) && !isNaN(numB)) return numB - numA;
      return a.localeCompare(b);
    });
  }, [deptExams]);

  // Distinct Date Sheets (Day 01 to Day 11, etc.)
  const distinctDateSheets = useMemo(() => {
    const map = new Map<string, { date: string; dayNumber: string; dayOfWeek: string; count: number }>();
    deptExams.forEach((e) => {
      const key = e.examDate || e.dayNumber || 'TBA';
      if (!map.has(key)) {
        map.set(key, {
          date: e.examDate,
          dayNumber: e.dayNumber || '',
          dayOfWeek: e.dayOfWeek || '',
          count: 0,
        });
      }
      map.get(key)!.count += 1;
    });
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [deptExams]);

  // Initialize selected batch & sheet
  useEffect(() => {
    if (availableBatches.length > 0 && (!selectedBatch || !availableBatches.includes(selectedBatch))) {
      setSelectedBatch(availableBatches[0]);
    }
    if (distinctDateSheets.length > 0 && selectedDateSheet === 'ALL') {
      setSelectedDateSheet(distinctDateSheets[0].date);
    }
  }, [availableBatches, distinctDateSheets]);

  // Batch specific exams
  const batchExams = useMemo(() => {
    return deptExams
      .filter((e) => {
        const matchBatch = !selectedBatch || e.batch === selectedBatch;
        const matchSec = selectedSection === 'ALL' || !e.section || e.section.toUpperCase() === selectedSection.toUpperCase();
        return matchBatch && matchSec;
      })
      .sort((a, b) => a.examDate.localeCompare(b.examDate) || a.timeSlot.localeCompare(b.timeSlot));
  }, [deptExams, selectedBatch, selectedSection]);

  // Date sheet specific exams
  const dateSheetExams = useMemo(() => {
    if (selectedDateSheet === 'ALL') return deptExams;
    return deptExams
      .filter((e) => e.examDate === selectedDateSheet || e.dayNumber === selectedDateSheet)
      .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot) || a.roomCode.localeCompare(b.roomCode));
  }, [deptExams, selectedDateSheet]);

  // Teacher specific exams
  const teacherExams = useMemo(() => {
    if (!selectedTeacher) return [];
    const q = selectedTeacher.toLowerCase();
    return deptExams.filter(
      (e) =>
        (e.invigilator && e.invigilator.toLowerCase().includes(q)) ||
        (e.coInvigilators && e.coInvigilators.toLowerCase().includes(q)) ||
        (e.invigilatorCode && e.invigilatorCode.toLowerCase() === q)
    );
  }, [deptExams, selectedTeacher]);

  // Search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return exams.filter(
      (e) =>
        e.courseCode.toLowerCase().includes(q) ||
        e.courseTitle.toLowerCase().includes(q) ||
        e.batch.toLowerCase().includes(q) ||
        (e.invigilator && e.invigilator.toLowerCase().includes(q)) ||
        (e.coInvigilators && e.coInvigilators.toLowerCase().includes(q)) ||
        e.roomCode.toLowerCase().includes(q) ||
        e.examDate.toLowerCase().includes(q)
    );
  }, [exams, searchQuery]);

  const activeDateInfo = distinctDateSheets.find((d) => d.date === selectedDateSheet);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans pb-28">
      {/* ── HEADER HERO BANNER ─────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-[#8E040D] via-[#A30813] to-[#600207] text-white py-6 px-4 sm:px-6 shadow-md border-b border-red-900 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white tracking-wide uppercase flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                Examination Portal
              </span>
              <span className="text-xs text-red-200 font-mono">Fall 2026 • BU</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <FileSpreadsheet className="w-6 h-6 text-amber-300" />
              <span>{deptExams[0]?.examTitle || 'Mid Term Exam Routine, Fall 2026'}</span>
            </h1>
            <p className="text-xs sm:text-sm text-red-100/90 mt-1">
              Official University Examination Schedule & Personalized Seat Plan for Students & Faculty
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Midterm / Final Toggle */}
            <div className="inline-flex rounded-lg bg-black/30 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setSelectedSessionType('Midterm')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                  selectedSessionType === 'Midterm'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Mid Term
              </button>
              <button
                type="button"
                onClick={() => setSelectedSessionType('Final')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                  selectedSessionType === 'Final'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Final Term
              </button>
              <button
                type="button"
                onClick={() => setSelectedSessionType('ALL')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all ${
                  selectedSessionType === 'ALL'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                All
              </button>
            </div>

            {/* Print Button */}
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 border border-white/20 transition-all cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Routine</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── TOP CONTROLS & SEARCH ────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-4 print:hidden">
        <div className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Department Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            <span className="text-xs font-bold text-slate-500 uppercase mr-1 flex items-center gap-1 shrink-0">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              Dept:
            </span>
            {['CSE', 'EEE', 'BBA', 'ENG', 'ALL'].map((dept) => {
              const active = selectedDept.toUpperCase() === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => {
                    setSelectedDept(dept);
                    navigate(`/exam-routine/${dept.toLowerCase()}`);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#8E040D] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search course code, batch, teacher, room..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E040D]/20 focus:border-[#8E040D]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-xs text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Global Search Results overlay */}
        {searchQuery.trim() && (
          <div className="mt-3 bg-white rounded-xl p-4 border border-slate-200 shadow-md">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Search Results ({searchResults.length} matches)</span>
              <button onClick={() => setSearchQuery('')} className="text-xs text-[#8E040D] font-semibold hover:underline">
                Clear
              </button>
            </h3>
            {searchResults.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No exam slots found matching "{searchQuery}"</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto">
                {searchResults.map((item) => {
                  const color = COLOR_MAP[item.colorTag || '#3b82f6'] || COLOR_MAP['#3b82f6'];
                  return (
                    <div key={item.id} className={`p-3 rounded-lg border ${color.border} ${color.bg} space-y-1.5`}>
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-black text-xs text-slate-900">{item.courseCode}</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/80 border border-slate-200 text-slate-700">
                          Batch {item.batch}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-800 line-clamp-1">{item.courseTitle}</div>
                      <div className="text-[11px] text-slate-600 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{item.examDate} ({item.dayOfWeek})</span>
                      </div>
                      <div className="text-[11px] text-slate-600 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{item.timeSlot}</span>
                      </div>
                      <div className="text-[11px] text-slate-700 font-medium flex items-center gap-1">
                        <DoorOpen className="w-3 h-3 text-emerald-600" />
                        <span className="font-semibold">Room: {item.roomCode}</span>
                      </div>
                      <div className="text-[11px] text-slate-700 flex items-center gap-1">
                        <UserCheck className="w-3 h-3 text-blue-600" />
                        <span>Invigilator: {item.invigilator}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── MAIN NAVIGATION TABS ────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-4 print:hidden">
        <div className="flex items-center gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('batch')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'batch'
                ? 'border-[#8E040D] text-[#8E040D]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Batch & Section View</span>
            <span className="ml-1 text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">
              {availableBatches.length} Batches
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sheets')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'sheets'
                ? 'border-[#8E040D] text-[#8E040D]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Official Date Sheets (Excel Layout)</span>
            <span className="ml-1 text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">
              {distinctDateSheets.length} Days
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('teacher')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'teacher'
                ? 'border-[#8E040D] text-[#8E040D]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Teacher Invigilation Duty</span>
          </button>
        </div>
      </div>

      {/* ── TAB 1: BATCH & SECTION ROUTINE VIEW ─────────────────────────── */}
      {activeTab === 'batch' && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-5 space-y-4">
          {/* Batch Selector Bar */}
          <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <span className="text-xs font-bold text-slate-500 uppercase mr-1">Select Batch:</span>
              {availableBatches.map((b) => {
                const active = selectedBatch === b;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => {
                      setSelectedBatch(b);
                      navigate(`/exam-routine/${selectedDept.toLowerCase()}/${b}`);
                    }}
                    className={`px-3 py-1 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#8E040D] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    B{b}
                  </button>
                );
              })}
            </div>

            {/* Section Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-500 uppercase mr-1">Section:</span>
              {['ALL', 'A', 'B'].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSelectedSection(sec)}
                  className={`px-2.5 py-0.5 rounded text-xs font-bold transition-all cursor-pointer ${
                    selectedSection === sec
                      ? 'bg-slate-800 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>
          </div>

          {/* Printable Header */}
          <div className="hidden print:block text-center border-b pb-4 mb-4">
            <h2 className="text-lg font-bold uppercase">Bangladesh University</h2>
            <h3 className="text-sm font-semibold text-slate-700">Department of {selectedDept} • {selectedSessionType} Examination</h3>
            <p className="text-xs text-slate-500">Batch: {selectedBatch} {selectedSection !== 'ALL' ? `(Section ${selectedSection})` : ''} • Routine Schedule</p>
          </div>

          {/* Batch Routine Cards / List */}
          {batchExams.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-2">
              <GraduationCap className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-700">No exam routine scheduled for Batch {selectedBatch}</h3>
              <p className="text-xs text-slate-500">Please select another batch or check the Official Date Sheets tab.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 font-medium px-1 print:hidden">
                <span>Total Exams: <strong className="text-slate-800">{batchExams.length} courses</strong></span>
                <span>Department of {selectedDept} • Batch {selectedBatch}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {batchExams.map((exam, idx) => {
                  const color = COLOR_MAP[exam.colorTag || '#3b82f6'] || COLOR_MAP['#3b82f6'];
                  return (
                    <div
                      key={exam.id}
                      className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-all space-y-3 relative overflow-hidden"
                    >
                      {/* Left color bar */}
                      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${color.pill}`} />

                      {/* Header row */}
                      <div className="flex items-start justify-between gap-2 pl-1">
                        <div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 uppercase font-mono">
                            {exam.dayNumber || `Day ${idx + 1}`} • {exam.programType || 'Day Program'}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 mt-1">{exam.courseCode}</h4>
                          <p className="text-xs text-slate-600 font-medium">{exam.courseTitle}</p>
                        </div>
                        <span className="text-xs font-mono font-bold px-2 py-1 rounded bg-[#8E040D]/10 text-[#8E040D] shrink-0">
                          B{exam.batch}
                        </span>
                      </div>

                      {/* Date & Time */}
                      <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100 space-y-1.5 pl-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            Date:
                          </span>
                          <strong className="text-slate-800 font-mono">
                            {exam.examDate} ({exam.dayOfWeek})
                          </strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            Time Slot:
                          </span>
                          <strong className="text-slate-800 font-mono">{exam.timeSlot}</strong>
                        </div>
                      </div>

                      {/* Room & Invigilators */}
                      <div className="space-y-1 text-xs pl-1">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1">
                            <DoorOpen className="w-3.5 h-3.5 text-emerald-600" />
                            Exam Hall / Room:
                          </span>
                          <span className="font-bold text-slate-900 bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                            {exam.roomCode}
                          </span>
                        </div>
                        <div className="pt-1 border-t border-slate-100 flex items-start justify-between gap-2">
                          <span className="text-slate-500 flex items-center gap-1 shrink-0">
                            <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                            Invigilator:
                          </span>
                          <span className="font-medium text-slate-800 text-right">
                            {exam.invigilator}
                            {exam.coInvigilators && (
                              <span className="block text-[10px] text-red-600 font-semibold">
                                + {exam.coInvigilators}
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: OFFICIAL DATE SHEETS (EXCEL SPREADSHEET LAYOUT) ──────── */}
      {activeTab === 'sheets' && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-5 space-y-4">
          {/* Date Sheets Tab Bar (Like Excel Tabs) */}
          <div className="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm print:hidden">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-xs font-bold text-slate-500 uppercase mr-1 shrink-0 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Select Date:
              </span>
              {distinctDateSheets.map((ds) => {
                const active = selectedDateSheet === ds.date;
                return (
                  <button
                    key={ds.date}
                    type="button"
                    onClick={() => setSelectedDateSheet(ds.date)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      active
                        ? 'bg-[#8E040D] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <span>{ds.dayNumber || ds.date}</span>
                    <span className="text-[10px] opacity-80">({ds.date})</span>
                    <span className={`text-[9px] px-1 py-0.2 rounded-full font-mono ${active ? 'bg-white/20' : 'bg-slate-200'}`}>
                      {ds.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Official Spreadsheet Header Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 p-4 text-center space-y-1">
              <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-wide">
                {deptExams[0]?.examTitle || 'Mid Term Exam Routine, Fall 2026'}
              </h2>
              <p className="text-xs font-bold text-[#8E040D]">
                DEPARTMENT OF {selectedDept}, BANGLADESH UNIVERSITY
              </p>
              {activeDateInfo && (
                <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full text-xs font-bold text-amber-900 mt-1">
                  <span>{activeDateInfo.dayNumber}</span>
                  <span>•</span>
                  <span>Date: {activeDateInfo.date}</span>
                  {activeDateInfo.dayOfWeek && (
                    <>
                      <span>•</span>
                      <span>{activeDateInfo.dayOfWeek}</span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Official Spreadsheet Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                    <th className="py-2.5 px-3 border-r border-slate-200 w-12 text-center">#</th>
                    <th className="py-2.5 px-3 border-r border-slate-200">Program & Time Slot</th>
                    <th className="py-2.5 px-3 border-r border-slate-200">Course Code & Title</th>
                    <th className="py-2.5 px-3 border-r border-slate-200 text-center">Batch</th>
                    <th className="py-2.5 px-3 border-r border-slate-200">Name of Invigilators</th>
                    <th className="py-2.5 px-3 border-r border-slate-200 text-center">Room</th>
                    <th className="py-2.5 px-3 text-center">No. of Student</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {dateSheetExams.map((slot, idx) => {
                    const color = COLOR_MAP[slot.colorTag || '#3b82f6'] || COLOR_MAP['#3b82f6'];
                    return (
                      <tr key={slot.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-2.5 px-3 border-r border-slate-200 text-center font-mono font-bold text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                          <span className="font-bold text-slate-800 block">{slot.timeSlot}</span>
                          <span className="text-[10px] text-slate-500 font-medium">{slot.programType}</span>
                        </td>
                        <td className="py-2.5 px-3 border-r border-slate-200">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${color.bg} ${color.text} ${color.border}`}>
                              {slot.courseCode}
                            </span>
                            <span className="font-medium text-slate-700 truncate max-w-xs">{slot.courseTitle}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 border-r border-slate-200 text-center font-mono font-bold text-slate-900">
                          <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                            {slot.batch}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 border-r border-slate-200">
                          <span className="font-semibold text-slate-800">{slot.invigilator}</span>
                          {slot.coInvigilators && (
                            <span className="block text-[11px] text-red-600 font-medium">
                              , {slot.coInvigilators}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 border-r border-slate-200 text-center font-mono font-bold text-emerald-800">
                          <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 whitespace-nowrap">
                            {slot.roomCode}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-700">
                          {slot.studentCount || 30}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {dateSheetExams.length === 0 && (
              <div className="p-8 text-center text-xs text-slate-500">
                No exam slots registered on this date sheet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 3: TEACHER INVIGILATION DUTY SCHEDULE ───────────────────── */}
      {activeTab === 'teacher' && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-5 space-y-4">
          {/* Teacher Search & Selector Bar */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-3 print:hidden">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Faculty Invigilation Schedule Lookup
                </h3>
                <p className="text-[11px] text-slate-500">
                  Select or search an instructor to see their assigned exam hall duties across dates
                </p>
              </div>

              <div className="w-full sm:w-80">
                <input
                  type="text"
                  value={selectedTeacher}
                  onChange={(e) => setSelectedTeacher(e.target.value)}
                  placeholder="Type teacher name (e.g. Tanveer Hasan)..."
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E040D]/20 focus:border-[#8E040D]"
                />
              </div>
            </div>

            {/* Quick Teacher Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase shrink-0">Quick Picks:</span>
              {[
                'Tanveer Hasan',
                'Umme Salma',
                'Md. Rakibul Hasan',
                'Akash Kumar Pal',
                'Mohammed Ibrahim Hussain',
                'Md. Mamun',
                'Mahmud Naeem',
              ].map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedTeacher(name)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all shrink-0 cursor-pointer ${
                    selectedTeacher === name
                      ? 'bg-[#8E040D] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* Teacher Duty Results */}
          {!selectedTeacher ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-2">
              <UserCheck className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-700">Please select or type a faculty name</h3>
              <p className="text-xs text-slate-500">Their scheduled invigilation slots and room allocations will appear here.</p>
            </div>
          ) : teacherExams.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-2">
              <UserCheck className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-700">No invigilation duties found for "{selectedTeacher}"</h3>
              <p className="text-xs text-slate-500">Try searching with a shorter name or checking the spelling.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-600 font-medium px-1">
                <span>
                  Invigilation Duties for: <strong className="text-slate-900">{selectedTeacher}</strong>
                </span>
                <span className="font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200 font-bold">
                  {teacherExams.length} duties scheduled
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {teacherExams.map((slot) => {
                  const isPrimary = slot.invigilator.toLowerCase().includes(selectedTeacher.toLowerCase());
                  return (
                    <div
                      key={slot.id}
                      className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3 relative overflow-hidden"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {slot.dayNumber} • {slot.examDate}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isPrimary ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {isPrimary ? 'Chief Invigilator' : 'Co-Invigilator'}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{slot.courseCode}</h4>
                        <p className="text-xs text-slate-600 line-clamp-1">{slot.courseTitle}</p>
                      </div>

                      <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100 space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Day:</span>
                          <strong className="text-slate-800">{slot.dayOfWeek}</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Time:</span>
                          <strong className="text-slate-800 font-mono">{slot.timeSlot}</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Batch:</span>
                          <strong className="text-slate-800 font-mono">Batch {slot.batch}</strong>
                        </div>
                      </div>

                      <div className="pt-1 flex items-center justify-between text-xs">
                        <span className="text-slate-500 flex items-center gap-1">
                          <DoorOpen className="w-3.5 h-3.5 text-emerald-600" />
                          Allocated Room:
                        </span>
                        <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {slot.roomCode}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExamRoutinePageView;

