import React, { useState, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Calendar,
  Download,
  Search,
  Users,
  ChevronRight,
  X,
  CheckCircle2,
  SlidersHorizontal,
  ArrowUpDown,
  BookOpen,
  Award,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  ClassStudentItem,
  getStudentDateAttendance,
  TODAY_STR,
} from '../TeacherCourseBatchPage';
import {
  COURSE_TERM_ASSESSMENTS,
  CourseAssessmentItem,
  getStudentAssessmentMark,
} from './courseAssessmentConstants';
import { BrandDatePicker } from './BrandDatePicker';

interface TeacherBatchAttendancePageProps {
  students: ClassStudentItem[];
  classDates: string[];
  courseCode: string;
  courseTitle: string;
  batch: string;
  section: string;
  maxMarksMap?: Record<string, number>;
  activeAssessmentIds?: string[];
  onToggleAssessmentActive?: (asgId: string) => void;
  onUpdateAttendance: (studentId: string, dateStr: string, status: 'Present' | 'Late' | 'Absent') => void;
  onUpdateAssessmentMarks: (studentId: string, asgId: string, markValue: number, maxMarks: number) => void;
  onUpdateMaxMarks?: (asgId: string, newMax: number) => void;
  onAddLectureDate: (dateStr: string) => void;
  onDeleteLectureDate: (dateStr: string) => void;
  onClearLectureDate: (dateStr: string) => void;
  onSelectStudent: (roll: string) => void;
  onBack: () => void;
  onExportCSV: () => void;
}

export const TeacherBatchAttendancePage: React.FC<TeacherBatchAttendancePageProps> = ({
  students,
  classDates,
  courseCode,
  courseTitle,
  batch,
  section,
  maxMarksMap = {},
  activeAssessmentIds = ['ct1'],
  onToggleAssessmentActive,
  onUpdateAttendance,
  onUpdateAssessmentMarks,
  onUpdateMaxMarks,
  onAddLectureDate,
  onDeleteLectureDate,
  onClearLectureDate,
  onSelectStudent,
  onBack,
  onExportCSV,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [newDateVal, setNewDateVal] = useState<string>(TODAY_STR);
  const [rateFilter, setRateFilter] = useState<'all' | 'high' | 'low'>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc'); // chronological asc by default (L1 -> L2 -> Today)
  // Section view focus: 'all' | 'attendance' | 'mid' | 'final'
  const [viewFocus, setViewFocus] = useState<'all' | 'attendance' | 'mid' | 'final'>('all');

  // Assessments grouped by term
  const midAssessments = useMemo(() => {
    return COURSE_TERM_ASSESSMENTS.filter(a => a.term === 'mid');
  }, []);

  const finalAssessments = useMemo(() => {
    return COURSE_TERM_ASSESSMENTS.filter(a => a.term === 'final');
  }, []);

  // Consolidate all attendance dates across classDates and student records (dynamically adds column for every date attendance is taken)
  const allDates = useMemo(() => {
    const set = new Set<string>();
    if (Array.isArray(classDates)) {
      classDates.forEach(d => {
        if (typeof d === 'string' && d.trim()) set.add(d.trim());
      });
    }
    students.forEach(s => {
      if (s.attendanceByDate && typeof s.attendanceByDate === 'object') {
        Object.keys(s.attendanceByDate).forEach(d => {
          if (typeof d === 'string' && d.trim()) set.add(d.trim());
        });
      }
    });

    if (set.size === 0) set.add(TODAY_STR);

    const arr = Array.from(set);
    if (sortOrder === 'asc') {
      return arr.sort((a, b) => a.localeCompare(b));
    } else {
      return arr.sort((a, b) => b.localeCompare(a));
    }
  }, [classDates, students, sortOrder]);

  // Calculate individual metrics using standard default rule:
  // Today's date defaults to Present, past dates default to Absent
  const studentMetrics = useMemo(() => {
    const map = new Map<
      string,
      {
        present: number;
        late: number;
        absent: number;
        total: number;
        rate: number;
        midTotal: number;
        finalTotal: number;
        grandTotal: number;
      }
    >();

    students.forEach(s => {
      let p = 0;
      let l = 0;
      let a = 0;
      allDates.forEach(d => {
        const st = getStudentDateAttendance(s, d);
        if (st === 'Present') p++;
        else if (st === 'Late') l++;
        else if (st === 'Absent') a++;
      });
      const total = allDates.length;
      const rate = total > 0 ? Math.round(((p + l * 0.5) / total) * 100) : 0;

      // Calculate Mid Term marks sum
      let midSum = 0;
      midAssessments.forEach(asg => {
        const mark = getStudentAssessmentMark(s.assignmentMarks, asg.id);
        if (activeAssessmentIds.includes(asg.id) && typeof mark === 'number') midSum += mark;
      });

      // Calculate Final Term marks sum
      let finalSum = 0;
      finalAssessments.forEach(asg => {
        const mark = getStudentAssessmentMark(s.assignmentMarks, asg.id);
        if (activeAssessmentIds.includes(asg.id) && typeof mark === 'number') finalSum += mark;
      });

      const grandTotal = midSum + finalSum;

      map.set(s.id, {
        present: p,
        late: l,
        absent: a,
        total,
        rate,
        midTotal: midSum,
        finalTotal: finalSum,
        grandTotal,
      });
    });
    return map;
  }, [students, allDates, midAssessments, finalAssessments, activeAssessmentIds]);

  // Overall batch statistics
  const batchStats = useMemo(() => {
    if (students.length === 0)
      return {
        avgRate: 0,
        todayPresent: 0,
        todayAbsent: 0,
        totalP: 0,
        totalL: 0,
        totalA: 0,
        avgMid: 0,
        avgFinal: 0,
      };
    let sumRate = 0;
    let todayPresent = 0;
    let todayAbsent = 0;
    let totalP = 0;
    let totalL = 0;
    let totalA = 0;
    let sumMid = 0;
    let sumFinal = 0;

    students.forEach(s => {
      const m = studentMetrics.get(s.id);
      sumRate += m?.rate ?? 0;
      totalP += m?.present ?? 0;
      totalL += m?.late ?? 0;
      totalA += m?.absent ?? 0;
      sumMid += m?.midTotal ?? 0;
      sumFinal += m?.finalTotal ?? 0;

      const todaySt = getStudentDateAttendance(s, TODAY_STR);
      if (todaySt === 'Present') todayPresent++;
      else if (todaySt === 'Absent') todayAbsent++;
    });

    const avgRate = Math.round(sumRate / students.length);
    const avgMid = (sumMid / students.length).toFixed(1);
    const avgFinal = (sumFinal / students.length).toFixed(1);

    return {
      avgRate,
      todayPresent,
      todayAbsent,
      totalP,
      totalL,
      totalA,
      avgMid,
      avgFinal,
    };
  }, [students, studentMetrics]);

  // Per-date column statistics (how many present on that day)
  const columnStats = useMemo(() => {
    const map = new Map<string, { present: number; late: number; absent: number; total: number; rate: number }>();
    const total = students.length;
    allDates.forEach(d => {
      let p = 0;
      let l = 0;
      let a = 0;
      students.forEach(s => {
        const st = getStudentDateAttendance(s, d);
        if (st === 'Present') p++;
        else if (st === 'Late') l++;
        else if (st === 'Absent') a++;
      });
      const rate = total > 0 ? Math.round(((p + l * 0.5) / total) * 100) : 0;
      map.set(d, { present: p, late: l, absent: a, total, rate });
    });
    return map;
  }, [allDates, students]);

  // Per-assessment column statistics (Average, High, Low)
  const assessmentStats = useMemo(() => {
    const map = new Map<string, { avg: string; high: number; low: number; gradedCount: number }>();
    COURSE_TERM_ASSESSMENTS.forEach(asg => {
      const max = maxMarksMap[asg.id] ?? asg.defaultMaxMarks;
      let sum = 0;
      let high = 0;
      let low = max;
      let count = 0;

      students.forEach(s => {
        const m = getStudentAssessmentMark(s.assignmentMarks, asg.id);
        if (typeof m === 'number') {
          sum += m;
          count++;
          if (m > high) high = m;
          if (m < low) low = m;
        }
      });

      const avg = count > 0 ? (sum / count).toFixed(1) : '—';
      map.set(asg.id, {
        avg,
        high: count > 0 ? high : 0,
        low: count > 0 ? low : 0,
        gradedCount: count,
      });
    });
    return map;
  }, [students, maxMarksMap]);

  // Filtered students by search & rate filter
  const filteredStudents = useMemo(() => {
    let list = students;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(s => s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q));
    }
    if (rateFilter === 'low') {
      list = list.filter(s => (studentMetrics.get(s.id)?.rate ?? 100) < 75);
    } else if (rateFilter === 'high') {
      list = list.filter(s => (studentMetrics.get(s.id)?.rate ?? 0) >= 80);
    }
    return list;
  }, [students, searchQuery, rateFilter, studentMetrics]);

  // Drag-to-Scroll (Mouse Pan) & Touch Pan Tracking for Table
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const scrollLeftStart = useRef(0);
  const isMoveAction = useRef(false);

  // Mouse pan: click anywhere on table and drag left/right to scroll
  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.closest('input, button')) return;
    if (!scrollContainerRef.current) return;

    setIsDragging(true);
    isMoveAction.current = false;
    startX.current = e.pageX - scrollContainerRef.current.offsetLeft;
    scrollLeftStart.current = scrollContainerRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollContainerRef.current) return;
    const x = e.pageX - scrollContainerRef.current.offsetLeft;
    const walk = (x - startX.current) * 1.5;
    if (Math.abs(walk) > 4) {
      isMoveAction.current = true;
    }
    scrollContainerRef.current.scrollLeft = scrollLeftStart.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
    setTimeout(() => {
      isMoveAction.current = false;
    }, 60);
  };

  // Touch tracking for phone / touch devices
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    isMoveAction.current = false;
    touchStartX.current = e.touches[0].pageX;
    touchStartY.current = e.touches[0].pageY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const deltaX = Math.abs(e.touches[0].pageX - touchStartX.current);
    const deltaY = Math.abs(e.touches[0].pageY - touchStartY.current);
    if (deltaX > 6 || deltaY > 6) {
      isMoveAction.current = true;
    }
  };

  // Cycle status on cell click (only if user was not dragging/scrolling)
  const handleCycleStatus = (studentId: string, dateStr: string, currentStatus: 'Present' | 'Late' | 'Absent') => {
    if (isMoveAction.current) return;
    const nextStatus: 'Present' | 'Late' | 'Absent' =
      currentStatus === 'Present' ? 'Late' : currentStatus === 'Late' ? 'Absent' : 'Present';
    onUpdateAttendance(studentId, dateStr, nextStatus);
  };

  // Select student (only if user was not dragging/scrolling)
  const handleSelectStudent = (roll: string) => {
    if (isMoveAction.current) return;
    onSelectStudent(roll);
  };

  // Add date handler: selects date from calendar and adds to sheet
  const handleAddDate = (dateVal: string) => {
    if (!dateVal) return;
    setNewDateVal(dateVal);
    onAddLectureDate(dateVal);
  };

  // Mark all students present for today
  const handleMarkAllTodayPresent = () => {
    students.forEach(s => {
      onUpdateAttendance(s.id, TODAY_STR, 'Present');
    });
  };

  // Format date header label (e.g. "10/04")
  const formatDateHeader = (dStr: string) => {
    try {
      const parts = dStr.split('-');
      if (parts.length === 3) {
        return `${parts[1]}/${parts[2]}`;
      }
    } catch { }
    return dStr;
  };

  // Determine which sections to render based on viewFocus
  const showAttendance = viewFocus === 'all' || viewFocus === 'attendance';
  const showMid = viewFocus === 'all' || viewFocus === 'mid';
  const showFinal = viewFocus === 'all' || viewFocus === 'final';

  return (
    <div className="w-full space-y-3 pb-16 animate-fadeIn font-sans text-slate-900">
      {/* ===================================================================== */}
      {/* 1. SPREADSHEET HEADER TOOLBAR                                         */}
      {/* ===================================================================== */}
      <div className="bg-white rounded-lg border border-slate-200/90 p-3.5 shadow-2xs border-t-3 border-t-[#990000]">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          {/* Back & Course info */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={onBack}
              className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer shrink-0"
              title="Back to Course Batch"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-bold text-xs text-[#990000] bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                  {courseCode}
                </span>
                <span className="font-mono font-semibold text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  Batch {batch} ({section})
                </span>

              </div>
              <h1 className="text-sm font-bold text-slate-900 truncate mt-1">
                {courseTitle}
              </h1>
            </div>
          </div>

          {/* Action Toolbar (Single Line on Mobile & Desktop) */}
          <div className="flex items-center gap-1.5 sm:gap-2 ml-auto flex-nowrap overflow-x-auto no-scrollbar py-0.5 max-w-full">
            {/* Search Box */}
            <div className="relative w-28 sm:w-44 shrink-0">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full pl-7 pr-6 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#990000] focus:bg-white"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Quick Mark All Present Today */}
            <button
              onClick={handleMarkAllTodayPresent}
              className="px-2 sm:px-2.5 py-1.5 rounded bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
              title="Mark all registered students present for Today"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="hidden sm:inline">Mark All Present</span>
              <span className="sm:hidden text-[11px]">All P</span>
            </button>

            {/* Select / Add Date from Calendar (Clean Date Button Only) */}
            <div className="shrink-0">
              <BrandDatePicker
                value={newDateVal}
                onChange={d => handleAddDate(d)}
                compact
              />
            </div>

            {/* Export Sheet */}
            <button
              onClick={onExportCSV}
              disabled={students.length === 0}
              className="px-2.5 sm:px-3 py-1.5 rounded bg-[#990000] hover:bg-[#7a0000] disabled:bg-slate-300 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors shrink-0"
              title="Download Full Attendance & Continuous Assessment Sheet"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Export Sheet</span>
              <span className="sm:hidden text-[11px]">Export</span>
            </button>
          </div>
        </div>

        {/* Minimalist Metrics Strip - Always in a Single Line on Mobile and Desktop */}
        <div className="grid grid-cols-4 gap-1 sm:gap-2 pt-2.5 mt-2.5 border-t border-slate-100 font-mono text-xs">
          {/* Card 1: Students */}
          <div className="p-1 sm:p-2 rounded bg-slate-50 border border-slate-200/80 min-w-0">
            <span className="text-[9px] sm:text-[10px] uppercase font-sans text-slate-500 block font-semibold truncate">
              <span className="sm:hidden">Student</span>
              <span className="hidden sm:inline">Registered Students</span>
            </span>
            <span className="text-xs sm:text-sm font-bold text-slate-900">{students.length}</span>
          </div>

          {/* Card 2: Attendance Rate */}
          <div className="p-1 sm:p-2 rounded bg-blue-50/70 border border-blue-100 min-w-0">
            <span className="text-[9px] sm:text-[10px] uppercase font-sans text-blue-600 block font-semibold truncate">
              <span className="sm:hidden">Attendance</span>
              <span className="hidden sm:inline">Attendance Rate</span>
            </span>
            <span className="text-xs sm:text-sm font-bold text-blue-800">{batchStats.avgRate}%</span>
          </div>

          {/* Card 3: Today */}
          <div className="p-1 sm:p-2 rounded bg-emerald-50/70 border border-emerald-100 min-w-0">
            <span className="text-[9px] sm:text-[10px] uppercase font-sans text-emerald-700 block font-semibold truncate">
              <span className="sm:hidden">Today</span>
              <span className="hidden sm:inline">Today ({TODAY_STR.slice(5)})</span>
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xs sm:text-sm font-bold text-emerald-800">{batchStats.todayPresent}P</span>
              <span className="text-slate-300">•</span>
              <span className="text-[10px] sm:text-xs font-bold text-rose-600">{batchStats.todayAbsent}A</span>
            </div>
          </div>

          {/* Card 4: Mid & Final */}
          <div className="p-1 sm:p-2 rounded bg-purple-50/70 border border-purple-100 min-w-0">
            <span className="text-[9px] sm:text-[10px] uppercase font-sans text-purple-700 block font-semibold truncate">
              <span className="sm:hidden">Mid & Final</span>
              <span className="hidden sm:inline">Mid & Final Marks</span>
            </span>
            <div className="flex items-baseline gap-1 mt-0.5 text-[10px] sm:text-xs font-bold">
              <span className="text-indigo-800">M:{batchStats.avgMid}</span>
              <span className="text-slate-300">•</span>
              <span className="text-purple-800">F:{batchStats.avgFinal}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. SPREADSHEET FILTER & VIEW FOCUS SELECTOR                           */}
      {/* ===================================================================== */}
      <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
        {/* Section Focus Switcher (All Matrix, Attendance, Mid Term, Final Term) */}
        <div className="flex items-center gap-1 bg-white p-0.5 rounded border border-slate-200 font-mono shadow-2xs">
          <span className="px-1.5 sm:px-2 text-[10px] font-sans font-semibold text-slate-400 uppercase">View:</span>
          <button
            onClick={() => setViewFocus('all')}
            className={`px-2 sm:px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${viewFocus === 'all'
              ? 'bg-[#990000] text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <span className="sm:hidden">All</span>
            <span className="hidden sm:inline">All Matrix</span>
          </button>
          <button
            onClick={() => setViewFocus('attendance')}
            className={`px-2 sm:px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${viewFocus === 'attendance'
              ? 'bg-blue-600 text-white shadow-2xs'
              : 'text-blue-700 hover:bg-blue-50'
              }`}
          >
            <span className="sm:hidden">Att</span>
            <span className="hidden sm:inline">Attendance</span>
          </button>
          <button
            onClick={() => setViewFocus('mid')}
            className={`px-2 sm:px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${viewFocus === 'mid'
              ? 'bg-indigo-600 text-white shadow-2xs'
              : 'text-indigo-700 hover:bg-indigo-50'
              }`}
          >
            <span className="sm:hidden">Mid</span>
            <span className="hidden sm:inline">Mid Term</span>
          </button>
          <button
            onClick={() => setViewFocus('final')}
            className={`px-2 sm:px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${viewFocus === 'final'
              ? 'bg-purple-600 text-white shadow-2xs'
              : 'text-purple-700 hover:bg-purple-50'
              }`}
          >
            <span className="sm:hidden">Final</span>
            <span className="hidden sm:inline">Final Term</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Rate Filter Pills */}
          <div className="flex items-center gap-1 bg-white p-0.5 rounded border border-slate-200 font-mono">
            <button
              onClick={() => setRateFilter('all')}
              className={`px-2.5 py-0.5 rounded text-[11px] font-bold transition-all cursor-pointer ${rateFilter === 'all'
                ? 'bg-slate-800 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              All
            </button>
            <button
              onClick={() => setRateFilter('high')}
              className={`px-2.5 py-0.5 rounded text-[11px] font-bold transition-all cursor-pointer ${rateFilter === 'high'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-emerald-700 hover:bg-emerald-50'
                }`}
            >
              ≥80%
            </button>
            <button
              onClick={() => setRateFilter('low')}
              className={`px-2.5 py-0.5 rounded text-[11px] font-bold transition-all cursor-pointer ${rateFilter === 'low'
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'text-rose-700 hover:bg-rose-50'
                }`}
            >
              &lt;75%
            </button>
          </div>

          {/* Chronological Sort Toggle */}
          {showAttendance && allDates.length > 1 && (
            <button
              onClick={() => setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'))}
              className="px-2 py-1 rounded bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-mono inline-flex items-center gap-1 cursor-pointer transition-colors"
              title="Toggle date order"
            >
              <ArrowUpDown className="w-3 h-3 text-slate-500" />
              <span>{sortOrder === 'asc' ? 'L1 → Today' : 'Today → L1'}</span>
            </button>
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. THE COMPREHENSIVE SPREADSHEET TABLE                                */}
      {/* ===================================================================== */}
      <div className="bg-white rounded-lg border border-slate-300 shadow-2xs overflow-hidden">
        {filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No matching students found in this batch.
          </div>
        ) : (
          <div
            ref={scrollContainerRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            className={`overflow-x-auto max-h-[75vh] select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            style={{
              WebkitOverflowScrolling: 'touch',
              touchAction: 'pan-x pan-y',
            }}
          >
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead className="bg-slate-100 text-slate-800 font-mono text-[11px] sticky top-0 z-30 shadow-xs">
                {/* Super Header Row: Grouping Titles */}
                <tr className="border-b border-slate-300 text-center font-bold text-[10px] uppercase">
                  {/* Sticky Student Name Super Header */}
                  <th
                    className="py-1 px-3 bg-slate-200 text-slate-700 border-r border-slate-300 sticky left-0 z-40 text-left pl-3 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.1)]"
                  >
                    Student Name
                  </th>

                  {/* Roll No Super Header */}
                  <th
                    className="py-1 px-2 bg-slate-200 text-slate-700 border-r border-slate-300 text-center"
                  >
                    Roll No
                  </th>

                  {/* Attendance Super Header */}
                  {showAttendance && (
                    <th
                      colSpan={2 + allDates.length}
                      className="py-1 px-2 bg-blue-100/80 text-blue-900 border-r border-slate-300"
                    >
                      <span className="sm:hidden">Attendance ({allDates.length})</span>
                      <span className="hidden sm:inline">Class Attendance Matrix ({allDates.length} {allDates.length === 1 ? 'Lecture' : 'Lectures'})</span>
                    </th>
                  )}

                  {/* Mid Term Super Header */}
                  {showMid && (
                    <th
                      colSpan={midAssessments.length + 1}
                      className="py-1 px-2 bg-indigo-100/80 text-indigo-900 border-r border-slate-300"
                    >
                      <span className="sm:hidden">Mid Term Marks</span>
                      <span className="hidden sm:inline">Mid Term Assessments (Continuous Marks)</span>
                    </th>
                  )}

                  {/* Final Term Super Header */}
                  {showFinal && (
                    <th
                      colSpan={finalAssessments.length + 1}
                      className="py-1 px-2 bg-purple-100/80 text-purple-900 border-r border-slate-300"
                    >
                      <span className="sm:hidden">Final Term Marks</span>
                      <span className="hidden sm:inline">Final Term Assessments (Continuous Marks)</span>
                    </th>
                  )}

                  {/* Grand Total Super Header */}
                  {showMid && showFinal && (
                    <th className="py-1 px-2 bg-amber-100 text-amber-900 border-r border-slate-300">
                      Grand Total
                    </th>
                  )}
                </tr>

                {/* Sub Header Row: Specific Column Titles */}
                <tr className="border-b-2 border-slate-300">
                  {/* Column 1: Sticky Student Name (ONLY this column is pinned) */}
                  <th className="py-2 px-3 text-left min-w-[150px] sm:min-w-[180px] font-bold sticky left-0 z-40 bg-slate-100 border-r border-slate-300 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.1)]">
                    Student Name
                  </th>

                  {/* Column 2: Roll No (Scrolls naturally, NOT sticky) */}
                  <th className="py-2 px-2 text-center w-24 font-bold bg-slate-100 border-r border-slate-300">
                    Roll No
                  </th>

                  {/* Attendance Rate */}
                  {showAttendance && (
                    <>
                      <th className="py-2 px-2.5 text-center w-18 font-bold bg-blue-50 text-blue-900 border-r border-slate-300">
                        Att %
                      </th>
                      <th className="py-2 px-2 text-center w-20 font-bold text-slate-700 border-r border-slate-300">
                        P • L • A
                      </th>

                      {/* Date Columns with Clear & Delete actions */}
                      {allDates.map((dateStr, idx) => {
                        const isToday = dateStr === TODAY_STR;
                        const cStat = columnStats.get(dateStr);
                        const lectureNum = sortOrder === 'asc' ? `L${idx + 1}` : `L${allDates.length - idx}`;

                        return (
                          <th
                            key={dateStr}
                            className={`py-1.5 px-2 text-center min-w-[86px] font-mono whitespace-nowrap border-r border-slate-300 relative group/col ${isToday
                              ? 'bg-red-50 text-[#990000] font-bold'
                              : 'bg-slate-100 text-slate-800'
                              }`}
                          >
                            <div className="flex items-center justify-between gap-1 mb-0.5">
                              <span className="text-[10px] font-bold opacity-75">{lectureNum}</span>
                              {/* Quick Action Icons: Clear & Delete */}
                              <div className="flex items-center gap-0.5 opacity-80 group-hover/col:opacity-100 transition-opacity">
                                <button
                                  onClick={e => {
                                    e.stopPropagation();
                                    if (window.confirm(`Clear attendance for ${dateStr}? (Sets all students to Absent)`)) {
                                      onClearLectureDate(dateStr);
                                    }
                                  }}
                                  className="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-amber-700 transition-colors cursor-pointer"
                                  title={`Clear all attendance for ${dateStr} (Reset to Absent)`}
                                >
                                  <RotateCcw className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={e => {
                                    e.stopPropagation();
                                    if (window.confirm(`Delete lecture date ${dateStr} completely from sheet?`)) {
                                      onDeleteLectureDate(dateStr);
                                    }
                                  }}
                                  className="p-1 rounded hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                                  title={`Delete lecture date ${dateStr} from sheet`}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            <div className="text-[11px] font-bold">{formatDateHeader(dateStr)}</div>
                            {isToday ? (
                              <span className="text-[9px] font-sans font-bold bg-[#990000] text-white px-1 py-0.2 rounded block mt-0.5">
                                Today
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono text-slate-500 block mt-0.5 font-normal">
                                {cStat?.present ?? 0}P
                              </span>
                            )}
                          </th>
                        );
                      })}
                    </>
                  )}

                  {/* Mid Term Assessment Columns */}
                  {showMid && (
                    <>
                      {midAssessments.map(asg => {
                        const isActive = activeAssessmentIds.includes(asg.id);
                        const max = maxMarksMap[asg.id] ?? asg.defaultMaxMarks;
                        return (
                          <th
                            key={asg.id}
                            className={`py-1.5 px-2 text-center min-w-[85px] border-r border-slate-300 font-mono transition-colors ${
                              isActive ? 'bg-indigo-50/70 text-indigo-900' : 'bg-slate-100 text-slate-400 opacity-70'
                            }`}
                          >
                            <div className="font-bold text-xs truncate max-w-[85px] mx-auto">{asg.name}</div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleAssessmentActive?.(asg.id);
                              }}
                              className={`mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase transition-all cursor-pointer inline-flex items-center justify-center gap-1 mx-auto ${
                                isActive
                                  ? 'bg-emerald-600 text-white shadow-2xs hover:bg-emerald-700'
                                  : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                              }`}
                              title={isActive ? 'Active: Click to disable assessment' : 'Disabled: Click to activate assessment'}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-white' : 'bg-slate-400'}`}></span>
                              {isActive ? 'Active' : 'Off'}
                            </button>
                            <div className="flex items-center justify-center gap-1 mt-1">
                              <span className="text-[10px] text-indigo-600 font-normal">Max:</span>
                              <input
                                type="number"
                                min="1"
                                max="500"
                                disabled={!isActive}
                                className={`w-10 text-[10px] text-center font-bold rounded px-0.5 py-0 shadow-2xs focus:outline-none ${
                                  isActive
                                    ? 'bg-white text-indigo-950 border border-indigo-300 focus:ring-1 focus:ring-indigo-500'
                                    : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                }`}
                                value={max}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10);
                                  if (!isNaN(val) && val > 0 && onUpdateMaxMarks) {
                                    onUpdateMaxMarks(asg.id, val);
                                  }
                                }}
                                onClick={(e) => e.stopPropagation()}
                                title={isActive ? 'Click to edit max marks' : 'Activate to edit max marks'}
                              />
                            </div>
                          </th>
                        );
                      })}
                      <th className="py-2 px-2.5 text-center min-w-[75px] bg-indigo-100 text-indigo-950 border-r border-slate-300 font-mono font-bold">
                        <div>Mid Total</div>
                        <span className="text-[10px] font-normal opacity-80">Sum</span>
                      </th>
                    </>
                  )}

                  {/* Final Term Assessment Columns */}
                  {showFinal && (
                    <>
                      {finalAssessments.map(asg => {
                        const isActive = activeAssessmentIds.includes(asg.id);
                        const max = maxMarksMap[asg.id] ?? asg.defaultMaxMarks;
                        return (
                          <th
                            key={asg.id}
                            className={`py-1.5 px-2 text-center min-w-[85px] border-r border-slate-300 font-mono transition-colors ${
                              isActive ? 'bg-purple-50/70 text-purple-900' : 'bg-slate-100 text-slate-400 opacity-70'
                            }`}
                          >
                            <div className="font-bold text-xs truncate max-w-[85px] mx-auto">{asg.name}</div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleAssessmentActive?.(asg.id);
                              }}
                              className={`mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase transition-all cursor-pointer inline-flex items-center justify-center gap-1 mx-auto ${
                                isActive
                                  ? 'bg-emerald-600 text-white shadow-2xs hover:bg-emerald-700'
                                  : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                              }`}
                              title={isActive ? 'Active: Click to disable assessment' : 'Disabled: Click to activate assessment'}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-white' : 'bg-slate-400'}`}></span>
                              {isActive ? 'Active' : 'Off'}
                            </button>
                            <div className="flex items-center justify-center gap-1 mt-1">
                              <span className="text-[10px] text-purple-600 font-normal">Max:</span>
                              <input
                                type="number"
                                min="1"
                                max="500"
                                disabled={!isActive}
                                className={`w-10 text-[10px] text-center font-bold rounded px-0.5 py-0 shadow-2xs focus:outline-none ${
                                  isActive
                                    ? 'bg-white text-purple-950 border border-purple-300 focus:ring-1 focus:ring-purple-500'
                                    : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                }`}
                                value={max}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10);
                                  if (!isNaN(val) && val > 0 && onUpdateMaxMarks) {
                                    onUpdateMaxMarks(asg.id, val);
                                  }
                                }}
                                onClick={(e) => e.stopPropagation()}
                                title={isActive ? 'Click to edit max marks' : 'Activate to edit max marks'}
                              />
                            </div>
                          </th>
                        );
                      })}
                      <th className="py-2 px-2.5 text-center min-w-[75px] bg-purple-100 text-purple-950 border-r border-slate-300 font-mono font-bold">
                        <div>Final Total</div>
                        <span className="text-[10px] font-normal opacity-80">Sum</span>
                      </th>
                    </>
                  )}

                  {/* Grand Continuous Total Column */}
                  {showMid && showFinal && (
                    <th className="py-2 px-3 text-center min-w-[85px] bg-amber-50 text-amber-950 border-r border-slate-300 font-mono font-bold">
                      <div>Total Mark</div>
                      <span className="text-[10px] text-amber-700 font-normal">Mid+Final</span>
                    </th>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 bg-white font-sans text-xs">
                {filteredStudents.map((s, sIdx) => {
                  const m = studentMetrics.get(s.id) || {
                    present: 0,
                    late: 0,
                    absent: 0,
                    rate: 0,
                    midTotal: 0,
                    finalTotal: 0,
                    grandTotal: 0,
                  };

                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-blue-50/30 transition-colors group border-b border-slate-200"
                    >
                      {/* Column 1: Sticky Student Name (ONLY THIS COLUMN IS STICKY) */}
                      <td
                        onClick={() => handleSelectStudent(s.roll)}
                        className="py-2 px-3 font-semibold text-slate-900 sticky left-0 z-20 bg-white group-hover:bg-blue-50/60 border-r border-slate-300 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.1)] truncate max-w-[150px] sm:max-w-[200px] cursor-pointer group-hover:text-[#990000] transition-colors"
                        title={s.name}
                      >
                        <span className="text-[10px] font-mono text-slate-400 mr-1.5 font-bold">
                          #{sIdx + 1}
                        </span>
                        {s.name}
                      </td>

                      {/* Column 2: Roll No (Scrolls naturally, NOT sticky) */}
                      <td
                        onClick={() => handleSelectStudent(s.roll)}
                        className="py-2 px-2 text-center font-mono font-bold text-slate-700 border-r border-slate-200 cursor-pointer hover:bg-slate-100"
                        title={`Roll: ${s.roll}`}
                      >
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-xs group-hover:border-slate-300 transition-colors">
                          {s.roll}
                          <ChevronRight className="w-2.5 h-2.5 opacity-60" />
                        </span>
                      </td>

                      {/* Attendance Columns */}
                      {showAttendance && (
                        <>
                          {/* Overall Rate % */}
                          <td className="py-2 px-2 text-center font-mono font-bold bg-blue-50/20 border-r border-slate-200">
                            <span
                              className={`inline-block px-1.5 py-0.5 rounded text-[11px] ${m.rate >= 80
                                ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                                : m.rate >= 75
                                  ? 'text-blue-700 bg-blue-50 border border-blue-200'
                                  : 'text-rose-700 bg-rose-50 border border-rose-200'
                                }`}
                            >
                              {m.rate}%
                            </span>
                          </td>

                          {/* P • L • A breakdown */}
                          <td className="py-2 px-2 text-center font-mono text-[10px] text-slate-500 whitespace-nowrap border-r border-slate-200">
                            <span className="text-emerald-700 font-bold">{m.present}</span>
                            <span className="text-slate-300"> • </span>
                            <span className="text-amber-600 font-bold">{m.late}</span>
                            <span className="text-slate-300"> • </span>
                            <span className="text-rose-600 font-bold">{m.absent}</span>
                          </td>

                          {/* Interactive Spreadsheet Date Cells */}
                          {allDates.map(dateStr => {
                            const status = getStudentDateAttendance(s, dateStr);

                            return (
                              <td
                                key={dateStr}
                                onClick={() => handleCycleStatus(s.id, dateStr, status)}
                                className="py-1 px-1 text-center cursor-pointer transition-colors hover:bg-slate-100 border-r border-slate-200"
                                title={`${s.name} (${s.roll}) - ${dateStr}: ${status} (Click to toggle)`}
                              >
                                <span
                                  className={`inline-flex items-center justify-center w-7 h-6 rounded text-xs font-bold font-mono transition-transform hover:scale-110 active:scale-95 ${status === 'Present'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs'
                                    : status === 'Late'
                                      ? 'bg-amber-100 text-amber-800 border border-amber-300 shadow-2xs'
                                      : 'bg-rose-100 text-rose-800 border border-rose-300 shadow-2xs'
                                    }`}
                                >
                                  {status[0]}
                                </span>
                              </td>
                            );
                          })}
                        </>
                      )}

                      {/* Mid Term Marks Input Cells */}
                      {showMid && (
                        <>
                          {midAssessments.map(asg => {
                            const isActive = activeAssessmentIds.includes(asg.id);
                            const max = maxMarksMap[asg.id] ?? asg.defaultMaxMarks;
                            const currentMark = getStudentAssessmentMark(s.assignmentMarks, asg.id);

                            return (
                              <td
                                key={asg.id}
                                className={`py-1.5 px-2 text-center border-r border-slate-200 ${
                                  isActive ? 'bg-indigo-50/15' : 'bg-slate-100/50 opacity-40 cursor-not-allowed'
                                }`}
                              >
                                <div className="flex items-center justify-center gap-1">
                                  <input
                                    type="number"
                                    min={0}
                                    max={max}
                                    disabled={!isActive}
                                    value={typeof currentMark === 'number' ? currentMark : ''}
                                    placeholder={isActive ? "—" : "Off"}
                                    onChange={e => {
                                      if (!isActive) return;
                                      const val = e.target.value === '' ? 0 : parseFloat(e.target.value);
                                      onUpdateAssessmentMarks(s.id, asg.id, isNaN(val) ? 0 : val, max);
                                    }}
                                    onClick={e => e.stopPropagation()}
                                    className={`w-13 text-center font-mono font-bold text-xs rounded px-1 py-1 shadow-2xs ${
                                      isActive
                                        ? 'text-slate-900 bg-white border border-slate-300 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-500'
                                        : 'text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed'
                                    }`}
                                    title={!isActive ? 'Assessment is disabled' : undefined}
                                  />
                                </div>
                              </td>
                            );
                          })}
                          {/* Mid Total Cell */}
                          <td className="py-2 px-2 text-center font-mono font-bold text-xs text-indigo-900 bg-indigo-100/50 border-r border-slate-200">
                            {m.midTotal}
                          </td>
                        </>
                      )}

                      {/* Final Term Marks Input Cells */}
                      {showFinal && (
                        <>
                          {finalAssessments.map(asg => {
                            const isActive = activeAssessmentIds.includes(asg.id);
                            const max = maxMarksMap[asg.id] ?? asg.defaultMaxMarks;
                            const currentMark = getStudentAssessmentMark(s.assignmentMarks, asg.id);

                            return (
                              <td
                                key={asg.id}
                                className={`py-1.5 px-2 text-center border-r border-slate-200 ${
                                  isActive ? 'bg-purple-50/15' : 'bg-slate-100/50 opacity-40 cursor-not-allowed'
                                }`}
                              >
                                <div className="flex items-center justify-center gap-1">
                                  <input
                                    type="number"
                                    min={0}
                                    max={max}
                                    disabled={!isActive}
                                    value={typeof currentMark === 'number' ? currentMark : ''}
                                    placeholder={isActive ? "—" : "Off"}
                                    onChange={e => {
                                      if (!isActive) return;
                                      const val = e.target.value === '' ? 0 : parseFloat(e.target.value);
                                      onUpdateAssessmentMarks(s.id, asg.id, isNaN(val) ? 0 : val, max);
                                    }}
                                    onClick={e => e.stopPropagation()}
                                    className={`w-13 text-center font-mono font-bold text-xs rounded px-1 py-1 shadow-2xs ${
                                      isActive
                                        ? 'text-slate-900 bg-white border border-slate-300 focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-500'
                                        : 'text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed'
                                    }`}
                                    title={!isActive ? 'Assessment is disabled' : undefined}
                                  />
                                </div>
                              </td>
                            );
                          })}
                          {/* Final Total Cell */}
                          <td className="py-2 px-2 text-center font-mono font-bold text-xs text-purple-900 bg-purple-100/50 border-r border-slate-200">
                            {m.finalTotal}
                          </td>
                        </>
                      )}

                      {/* Grand Total Cell */}
                      {showMid && showFinal && (
                        <td className="py-2 px-2.5 text-center font-mono font-bold text-xs text-amber-900 bg-amber-50/60 border-r border-slate-200">
                          <span className="inline-block px-2 py-0.5 rounded bg-amber-100 border border-amber-300">
                            {m.grandTotal}
                          </span>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>

              {/* SPREADSHEET FOOTER ROW (Column Averages & Totals) */}
              <tfoot className="bg-slate-100 text-slate-800 font-mono text-[11px] sticky bottom-0 z-30 border-t-2 border-slate-300">
                <tr>
                  <td className="py-2 px-3 font-bold sticky left-0 z-40 bg-slate-100 border-r border-slate-300 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.1)]">
                    Batch Summary
                  </td>
                  <td className="py-2 px-2 text-center font-semibold text-slate-600 border-r border-slate-300">
                    {filteredStudents.length} Students
                  </td>

                  {/* Attendance Summary */}
                  {showAttendance && (
                    <>
                      <td className="py-2 px-2 text-center font-bold text-blue-900 bg-blue-50 border-r border-slate-300">
                        {batchStats.avgRate}%
                      </td>
                      <td className="py-2 px-2 text-center font-bold text-slate-700 border-r border-slate-300 text-[10px]">
                        {batchStats.totalP}P • {batchStats.totalA}A
                      </td>
                      {allDates.map(dateStr => {
                        const cStat = columnStats.get(dateStr);
                        return (
                          <td
                            key={dateStr}
                            className="py-1.5 px-1 text-center font-bold border-r border-slate-300 whitespace-nowrap"
                            title={`${dateStr}: ${cStat?.present ?? 0} Present out of ${cStat?.total ?? 0}`}
                          >
                            <span className="text-emerald-700 text-xs block">{cStat?.present ?? 0}P</span>
                            <span className="text-[9px] text-slate-400 block font-normal">{cStat?.rate ?? 0}%</span>
                          </td>
                        );
                      })}
                    </>
                  )}

                  {/* Mid Term Summary */}
                  {showMid && (
                    <>
                      {midAssessments.map(asg => {
                        const stat = assessmentStats.get(asg.id);
                        return (
                          <td
                            key={asg.id}
                            className="py-1.5 px-2 text-center font-bold border-r border-slate-300 bg-indigo-50/50"
                            title={`${asg.name} - Avg: ${stat?.avg}, High: ${stat?.high}, Low: ${stat?.low}`}
                          >
                            <span className="text-indigo-900 text-xs block">Avg {stat?.avg}</span>
                            <span className="text-[9px] text-slate-400 block font-normal">
                              H:{stat?.high} L:{stat?.low}
                            </span>
                          </td>
                        );
                      })}
                      <td className="py-2 px-2 text-center font-bold text-indigo-950 bg-indigo-100 border-r border-slate-300">
                        {batchStats.avgMid}
                      </td>
                    </>
                  )}

                  {/* Final Term Summary */}
                  {showFinal && (
                    <>
                      {finalAssessments.map(asg => {
                        const stat = assessmentStats.get(asg.id);
                        return (
                          <td
                            key={asg.id}
                            className="py-1.5 px-2 text-center font-bold border-r border-slate-300 bg-purple-50/50"
                            title={`${asg.name} - Avg: ${stat?.avg}, High: ${stat?.high}, Low: ${stat?.low}`}
                          >
                            <span className="text-purple-900 text-xs block">Avg {stat?.avg}</span>
                            <span className="text-[9px] text-slate-400 block font-normal">
                              H:{stat?.high} L:{stat?.low}
                            </span>
                          </td>
                        );
                      })}
                      <td className="py-2 px-2 text-center font-bold text-purple-950 bg-purple-100 border-r border-slate-300">
                        {batchStats.avgFinal}
                      </td>
                    </>
                  )}

                  {/* Grand Total Summary */}
                  {showMid && showFinal && (
                    <td className="py-2 px-2 text-center font-bold text-amber-950 bg-amber-100 border-r border-slate-300">
                      {(parseFloat(batchStats.avgMid.toString()) + parseFloat(batchStats.avgFinal.toString())).toFixed(1)}
                    </td>
                  )}
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* Spreadsheet Footer Legend & Information */}
        <div className="p-3 bg-slate-50 border-t border-slate-300 flex items-center justify-between gap-3 flex-wrap text-xs font-mono">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-slate-500 font-sans text-[11px]">Legend:</span>
            <span className="inline-flex items-center gap-1 text-emerald-800 font-bold">
              <span className="w-4 h-4 rounded bg-emerald-100 border border-emerald-300 text-center leading-4 text-[10px]">P</span>
              Present
            </span>
            <span className="inline-flex items-center gap-1 text-amber-800 font-bold">
              <span className="w-4 h-4 rounded bg-amber-100 border border-amber-300 text-center leading-4 text-[10px]">L</span>
              Late
            </span>
            <span className="inline-flex items-center gap-1 text-rose-800 font-bold">
              <span className="w-4 h-4 rounded bg-rose-100 border border-rose-300 text-center leading-4 text-[10px]">A</span>
              Absent
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-600 text-[11px]">
              Use <RotateCcw className="w-2.5 h-2.5 inline mx-0.5" /> to clear a date, <Trash2 className="w-2.5 h-2.5 inline mx-0.5 text-rose-500" /> to delete.
            </span>
          </div>

          <div className="text-[11px] text-slate-500 font-sans">
            Only actual class dates appear. Pick any date from calendar to add attendance.
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherBatchAttendancePage;
