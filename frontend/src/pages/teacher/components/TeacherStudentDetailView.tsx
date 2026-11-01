import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Users,
  UserMinus,
} from 'lucide-react';
import { BrandDatePicker, getTodayDateString } from './BrandDatePicker';
import {
  ClassStudentItem,
  getStudentDateAttendance,
} from '../TeacherCourseBatchPage';

interface TeacherStudentDetailViewProps {
  student: ClassStudentItem;
  allStudents?: ClassStudentItem[];
  courseCode: string;
  courseTitle: string;
  batch: string;
  section: string;
  teacherDeptCode: string;
  classDates: string[];
  maxMarksMap: Record<string, number>;
  onUpdateAttendance: (dateStr: string, status: 'Present' | 'Late' | 'Absent') => void;
  onUpdateBatchAttendance?: (studentId: string, dateStr: string, status: 'Present' | 'Late' | 'Absent') => void;
  onUpdateAssessmentMarks: (asgId: string, mark: number, max: number) => void;
  onBack: () => void;
  onSelectStudent?: (roll: string) => void;
  prevStudent?: ClassStudentItem | null;
  nextStudent?: ClassStudentItem | null;
  studentIndex: number;
  totalStudents: number;
  onOpenBatchAttendance?: () => void;
  onExportCSV?: () => void;
  onDropStudent?: (student: ClassStudentItem) => void;
}

const TODAY_STR = getTodayDateString();

export interface CourseAssessmentItem {
  id: string;
  name: string;
  shortName: string;
  term: 'mid' | 'final';
  defaultMaxMarks: number;
}

export const getStudentAssessmentMark = (
  assignmentMarks: Record<string, number> | undefined,
  asgId: string
): number | undefined => {
  if (!assignmentMarks) return undefined;
  if (typeof assignmentMarks[asgId] === 'number') return assignmentMarks[asgId];
  if (asgId === 'ct1' && typeof assignmentMarks['c1'] === 'number') return assignmentMarks['c1'];
  if (asgId === 'ct2' && typeof assignmentMarks['c2'] === 'number') return assignmentMarks['c2'];
  if (asgId === 'presentation1' && typeof assignmentMarks['presentation'] === 'number') return assignmentMarks['presentation'];
  if (asgId === 'presentation2' && typeof assignmentMarks['presentation'] === 'number') return assignmentMarks['presentation'];
  if (asgId === 'class_performance' || asgId === 'class_performance1') {
    if (typeof assignmentMarks['class_performance'] === 'number') return assignmentMarks['class_performance'];
    if (typeof assignmentMarks['class_performance1'] === 'number') return assignmentMarks['class_performance1'];
    if (typeof assignmentMarks['class_assignment1'] === 'number') return assignmentMarks['class_assignment1'];
    if (typeof assignmentMarks['class_assignment'] === 'number') return assignmentMarks['class_assignment'];
  }
  if (asgId === 'class_performance2') {
    if (typeof assignmentMarks['class_performance2'] === 'number') return assignmentMarks['class_performance2'];
    if (typeof assignmentMarks['class_assignment2'] === 'number') return assignmentMarks['class_assignment2'];
  }
  if (asgId === 'mid_exam' || asgId === 'mid') {
    if (typeof assignmentMarks['mid_exam'] === 'number') return assignmentMarks['mid_exam'];
    if (typeof assignmentMarks['mid-exam'] === 'number') return assignmentMarks['mid-exam'];
    if (typeof assignmentMarks['mid'] === 'number') return assignmentMarks['mid'];
    if (typeof assignmentMarks['midterm'] === 'number') return assignmentMarks['midterm'];
  }
  if (asgId === 'final_exam' || asgId === 'final') {
    if (typeof assignmentMarks['final_exam'] === 'number') return assignmentMarks['final_exam'];
    if (typeof assignmentMarks['final-exam'] === 'number') return assignmentMarks['final-exam'];
    if (typeof assignmentMarks['final'] === 'number') return assignmentMarks['final'];
  }
  if (asgId === 'assignment1' && typeof assignmentMarks['asg1'] === 'number') return assignmentMarks['asg1'];
  if (asgId === 'assignment2' && typeof assignmentMarks['asg2'] === 'number') return assignmentMarks['asg2'];

  const cleanAsgId = asgId.toLowerCase().replace(/[_-]/g, '');
  for (const k of Object.keys(assignmentMarks)) {
    if (k.toLowerCase().replace(/[_-]/g, '') === cleanAsgId && typeof assignmentMarks[k] === 'number') {
      return assignmentMarks[k];
    }
  }

  return undefined;
};

export const COURSE_TERM_ASSESSMENTS: CourseAssessmentItem[] = [
  // Mid Term Assessments
  { id: 'ct1', name: 'CT 1 (C1)', shortName: 'CT 1', term: 'mid', defaultMaxMarks: 20 },
  { id: 'assignment1', name: 'Assignment 1', shortName: 'Asg 1', term: 'mid', defaultMaxMarks: 10 },
  { id: 'quiz1', name: 'Quiz 1', shortName: 'Quiz 1', term: 'mid', defaultMaxMarks: 10 },
  { id: 'presentation1', name: 'Presentation 1', shortName: 'Pres 1', term: 'mid', defaultMaxMarks: 10 },
  { id: 'class_performance', name: 'Class Performance', shortName: 'Class Perf', term: 'mid', defaultMaxMarks: 10 },
  { id: 'mid_exam', name: 'Mid Exam', shortName: 'Mid Exam', term: 'mid', defaultMaxMarks: 30 },

  // Final Term Assessments
  { id: 'ct2', name: 'CT 2 (C2)', shortName: 'CT 2', term: 'final', defaultMaxMarks: 20 },
  { id: 'assignment2', name: 'Assignment 2', shortName: 'Asg 2', term: 'final', defaultMaxMarks: 10 },
  { id: 'quiz2', name: 'Quiz 2', shortName: 'Quiz 2', term: 'final', defaultMaxMarks: 10 },
  { id: 'presentation2', name: 'Presentation 2', shortName: 'Pres 2', term: 'final', defaultMaxMarks: 10 },
  { id: 'class_performance2', name: 'Class Performance 2', shortName: 'Class Perf 2', term: 'final', defaultMaxMarks: 10 },
  { id: 'final_exam', name: 'Final Exam', shortName: 'Final Exam', term: 'final', defaultMaxMarks: 40 },
];

export const TeacherStudentDetailView: React.FC<TeacherStudentDetailViewProps> = ({
  student,
  allStudents,
  courseCode,
  courseTitle,
  batch,
  section,
  teacherDeptCode,
  classDates,
  maxMarksMap,
  onUpdateAttendance,
  onUpdateBatchAttendance,
  onUpdateAssessmentMarks,
  onBack,
  onSelectStudent,
  prevStudent,
  nextStudent,
  studentIndex,
  totalStudents,
  onOpenBatchAttendance,
  onExportCSV,
  onDropStudent,
}) => {
  // Mobile Tab: 'attendance' | 'assessments'
  const [mobileTab, setMobileTab] = useState<'attendance' | 'assessments'>('attendance');
  const [newLectureDate, setNewLectureDate] = useState<string>(TODAY_STR);
  // Attendance filter: 'all' | 'present' | 'late' | 'absent'
  const [attFilter, setAttFilter] = useState<'all' | 'present' | 'late' | 'absent'>('all');
  // Continuous Assessment Term: 'mid' | 'final'
  const [selectedTerm, setSelectedTerm] = useState<'mid' | 'final'>('mid');

  // Consolidate all actual lecture dates for this course (strictly from classDates)
  const allLectureDates = useMemo(() => {
    const list = classDates && classDates.length > 0 ? classDates : [TODAY_STR];
    return Array.from(new Set(list)).sort((a, b) => b.localeCompare(a));
  }, [classDates]);

  // Attendance metrics for this student:
  // Today's date defaults to Present, past dates default to Absent
  const attStats = useMemo(() => {
    const dates = allLectureDates;
    let present = 0;
    let late = 0;
    let absent = 0;

    dates.forEach(d => {
      const status = getStudentDateAttendance(student, d);
      if (status === 'Present') present++;
      else if (status === 'Late') late++;
      else if (status === 'Absent') absent++;
    });

    const total = dates.length;
    const rate = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 0;
    return { total, present, late, absent, rate };
  }, [allLectureDates, student]);

  // Filtered lecture dates based on attFilter ('all' | 'present' | 'late' | 'absent')
  const displayedDates = useMemo(() => {
    if (attFilter === 'all') return allLectureDates;
    return allLectureDates.filter(d => {
      const status = getStudentDateAttendance(student, d);
      if (attFilter === 'present') return status === 'Present';
      if (attFilter === 'late') return status === 'Late';
      if (attFilter === 'absent') return status === 'Absent';
      return true;
    });
  }, [allLectureDates, student, attFilter]);

  // Mid Term & Final Term Continuous Assessment metrics
  const { midList, finalList, midStats, finalStats, totalStats } = useMemo(() => {
    let midObtained = 0;
    let midMax = 0;
    let finalObtained = 0;
    let finalMax = 0;

    const midItems = COURSE_TERM_ASSESSMENTS.filter(a => a.term === 'mid').map(asg => {
      const max = maxMarksMap[asg.id] ?? asg.defaultMaxMarks;
      midMax += max;
      const rawMark = getStudentAssessmentMark(student.assignmentMarks, asg.id);
      const isGraded = typeof rawMark === 'number';
      const mark = isGraded ? rawMark : 0;
      if (isGraded) midObtained += mark;
      const pct = max > 0 ? Math.round((mark / max) * 100) : 0;
      return { ...asg, maxMarks: max, obtained: rawMark, isGraded, pct };
    });

    const finalItems = COURSE_TERM_ASSESSMENTS.filter(a => a.term === 'final').map(asg => {
      const max = maxMarksMap[asg.id] ?? asg.defaultMaxMarks;
      finalMax += max;
      const rawMark = getStudentAssessmentMark(student.assignmentMarks, asg.id);
      const isGraded = typeof rawMark === 'number';
      const mark = isGraded ? rawMark : 0;
      if (isGraded) finalObtained += mark;
      const pct = max > 0 ? Math.round((mark / max) * 100) : 0;
      return { ...asg, maxMarks: max, obtained: rawMark, isGraded, pct };
    });

    const midPct = midMax > 0 ? Math.round((midObtained / midMax) * 100) : 0;
    const finalPct = finalMax > 0 ? Math.round((finalObtained / finalMax) * 100) : 0;
    const totalObtained = midObtained + finalObtained;
    const totalMax = midMax + finalMax;
    const totalPct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;

    return {
      midList: midItems,
      finalList: finalItems,
      midStats: { obtained: midObtained, max: midMax, pct: midPct },
      finalStats: { obtained: finalObtained, max: finalMax, pct: finalPct },
      totalStats: { obtained: totalObtained, max: totalMax, pct: totalPct },
    };
  }, [student.assignmentMarks, maxMarksMap]);

  // Displayed assessments based on selectedTerm ('mid' | 'final')
  const displayedAssessments = useMemo(() => {
    return selectedTerm === 'mid' ? midList : finalList;
  }, [selectedTerm, midList, finalList]);

  // Helper to format date display
  const formatDateLabel = (dateStr: string) => {
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
        const monthName = d.toLocaleDateString('en-US', { month: 'short' });
        const dayNum = parseInt(parts[2], 10);
        const isToday = dateStr === TODAY_STR;
        return {
          formatted: `${monthName} ${dayNum}`,
          dayName,
          isToday,
        };
      }
    } catch { }
    return { formatted: dateStr, dayName: '', isToday: dateStr === TODAY_STR };
  };

  // Handle adding new lecture date
  const handleAddNewDate = (dateVal: string) => {
    setNewLectureDate(dateVal);
    onUpdateAttendance(dateVal, 'Present');
  };

  return (
    <div className="w-full space-y-2.5 animate-fadeIn pb-12">
      {/* ===================================================================== */}
      {/* 1. TOP HEADER (Simple, Clean, Minimalist)                              */}
      {/* ===================================================================== */}
      <div className="bg-white rounded-lg border border-slate-200/90 p-3 shadow-2xs border-t-3 border-t-[#990000] space-y-2">
        {/* Line 1: Course & Batch on left, Prev & Next on right */}
        <div className="flex items-center justify-between gap-2">
          {/* Left: Back button + Course Code + Batch & Section */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer shrink-0"
              title="Back to Course Batch"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 flex-wrap min-w-0">
              <span className="font-mono font-bold text-xs text-[#990000] bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                {courseCode}
              </span>
              <span className="font-mono font-semibold text-xs text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                Batch {batch} ({section})
              </span>
            </div>
          </div>

          {/* Right: Quick Prev / Next Switcher (Arrow only on phone, Full on desktop) */}
          <div className="flex items-center gap-1 shrink-0 font-mono text-xs">
            <button
              type="button"
              onClick={() => prevStudent && onSelectStudent?.(prevStudent.roll)}
              disabled={!prevStudent}
              className="p-1 sm:px-2.5 sm:py-1 rounded bg-slate-50 hover:bg-slate-100 disabled:opacity-30 border border-slate-200 text-slate-700 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors"
              title={prevStudent ? `Previous: ID ${prevStudent.roll}` : 'First Student'}
            >
              <ChevronLeft className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">Prev</span>
            </button>
            <button
              type="button"
              onClick={() => nextStudent && onSelectStudent?.(nextStudent.roll)}
              disabled={!nextStudent}
              className="p-1 sm:px-2.5 sm:py-1 rounded bg-slate-50 hover:bg-slate-100 disabled:opacity-30 border border-slate-200 text-slate-700 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors"
              title={nextStudent ? `Next: ID ${nextStudent.roll}` : 'Last Student'}
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
          </div>
        </div>

        {/* Line 2: Student ID & Name with Registration Badge & Drop Button */}
        <div className="flex items-center justify-between gap-2 pt-0.5 min-w-0 flex-wrap">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <span className="font-mono text-xs sm:text-sm font-semibold text-slate-500 shrink-0">
              ID: <span className="font-bold text-slate-800">{student.roll}</span>
            </span>
            <span className="text-slate-300">•</span>
            <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
              {student.name}
            </h1>
            {student.registrationType && student.registrationType !== 'REGULAR' && (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200 uppercase">
                {student.registrationType} {student.originalBatch ? `(${student.originalBatch})` : ''}
              </span>
            )}
          </div>

          {onDropStudent && (
            <button
              type="button"
              onClick={() => onDropStudent(student)}
              className="px-2.5 py-1 rounded bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ml-auto"
              title="Remove or drop this student from course"
            >
              <UserMinus className="w-3.5 h-3.5 text-rose-600" />
              <span>Remove Student</span>
            </button>
          )}
        </div>

        {/* Minimalist Metrics Strip */}
        <div className="grid grid-cols-3 sm:grid-cols-3 gap-2 pt-2.5 mt-2.5 border-t border-slate-100 font-mono text-xs">
          <button
            onClick={() => onOpenBatchAttendance?.()}
            className="p-2 rounded bg-blue-50/70 hover:bg-blue-100/90 border border-blue-200 transition-all cursor-pointer text-left group"
            title="Click to view Batch Attendance Sheet (Date-wise for all students in a new page)"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-sans text-blue-600 block font-semibold group-hover:text-blue-800">
                Attendance
              </span>
              <Users className="w-3.5 h-3.5 text-blue-500 group-hover:scale-110 transition-transform" />
            </div>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-sm font-bold text-blue-800">{attStats.rate}%</span>
              {/* <span className="text-[10px] text-blue-600 font-sans">
                ({attStats.present}P • {attStats.late}L • {attStats.absent}A)
              </span> */}
            </div>
          </button>

          <div className="p-2 rounded bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] uppercase font-sans text-slate-500 block font-semibold">Mid </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-sm font-bold text-slate-900">{midStats.obtained}</span>
              <span className="text-[11px] text-slate-500">/ {midStats.max}</span>
              <span className="text-[10px] text-slate-500 ml-1 font-sans">({midStats.pct}%)</span>
            </div>
          </div>

          <div className="p-2 rounded bg-purple-50/70 border border-purple-100">
            <span className="text-[10px] uppercase font-sans text-purple-700 block font-semibold">Final </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-sm font-bold text-purple-900">{finalStats.obtained}</span>
              <span className="text-[11px] text-purple-500">/ {finalStats.max}</span>
              <span className="text-[10px] text-purple-600 ml-1 font-sans">({finalStats.pct}%)</span>
            </div>
          </div>
          {/* 
          <div className="p-2 rounded bg-emerald-50/70 border border-emerald-100 flex flex-col justify-between">
            <span className="text-[10px] uppercase font-sans text-emerald-700 block font-semibold">Today ({TODAY_STR.slice(5)})</span>
            <div className="inline-flex rounded p-0.5 bg-white border border-emerald-200 mt-0.5 self-start">
              {(['Present', 'Late', 'Absent'] as const).map(st => {
                const currentToday = student.attendanceByDate?.[TODAY_STR] || student.attendanceStatus || 'Present';
                const isSelected = currentToday === st;
                return (
                  <button
                    key={st}
                    onClick={() => onUpdateAttendance(TODAY_STR, st)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold font-mono transition-colors cursor-pointer ${isSelected
                      ? st === 'Present'
                        ? 'bg-emerald-600 text-white'
                        : st === 'Late'
                          ? 'bg-amber-500 text-white'
                          : 'bg-rose-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    {st[0]}
                  </button>
                );
              })}
            </div>
          </div> */}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. MOBILE PHONE TAB SELECTOR (< md)                                   */}
      {/* ===================================================================== */}
      <div className="block md:hidden">
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs font-bold">
          <button
            onClick={() => setMobileTab('attendance')}
            className={`py-1.5 rounded-md transition-all cursor-pointer ${mobileTab === 'attendance'
              ? 'bg-[#990000] text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            Attendance ({allLectureDates.length})
          </button>
          <button
            onClick={() => setMobileTab('assessments')}
            className={`py-1.5 rounded-md transition-all cursor-pointer ${mobileTab === 'assessments'
              ? 'bg-[#990000] text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            Mid & Final Marks
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. MAIN WORKSPACE (Split Grid on Desktop, Tabs on Mobile)             */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* =================================================================== */}
        {/* SECTION A: DAY-WISE ATTENDANCE                                      */}
        {/* =================================================================== */}
        <div
          className={`md:col-span-7 space-y-2.5 ${mobileTab === 'attendance' ? 'block' : 'hidden md:block'
            }`}
        >
          <div className="bg-white rounded-lg border border-slate-200/90 shadow-2xs overflow-hidden">
            {/* Header Toolbar */}
            <div className="p-3 bg-slate-50 flex items-center border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
              {/* <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#990000]" />
                <span className="text-xs font-bold text-slate-900">
                  Attendance
                </span>
              </div> */}

              {/* Attendance Filter Selector: All / Present / Late / Absent */}
              <div className="flex items-center gap-1 bg-white p-0.5 rounded border border-slate-200 text-xs font-mono overflow-x-auto no-scrollbar max-w-full">
                <button
                  onClick={() => setAttFilter('all')}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${attFilter === 'all'
                    ? 'bg-[#990000] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  All
                </button>
                <button
                  onClick={() => setAttFilter('present')}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${attFilter === 'present'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-emerald-700 hover:bg-emerald-50'
                    }`}
                  title="Show only present dates"
                >
                  P({attStats.present})
                </button>
                <button
                  onClick={() => setAttFilter('late')}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${attFilter === 'late'
                    ? 'bg-amber-500 text-white shadow-2xs'
                    : 'text-amber-700 hover:bg-amber-50'
                    }`}
                  title="Show only late dates"
                >
                  L({attStats.late})
                </button>
                <button
                  onClick={() => setAttFilter('absent')}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${attFilter === 'absent'
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'text-rose-700 hover:bg-rose-50'
                    }`}
                  title="Show only absent dates"
                >
                  A({attStats.absent})
                </button>
              </div>

              {/* Add / Mark Lecture Date */}
              <div className="flex items-center gap-1.5 ml-auto">
                <span className="text-[11px] text-slate-500 font-sans hidden sm:inline">Add Date:</span>
                <BrandDatePicker
                  value={newLectureDate}
                  onChange={d => handleAddNewDate(d)}
                />
              </div>
            </div>

            {/* Attendance Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[11px]">
                  <tr>
                    <th className="py-2.5 px-3 text-left w-12 font-semibold">#</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Date</th>
                    <th className="py-2.5 px-3 text-left w-20 font-semibold hidden sm:table-cell">Day</th>
                    <th className="py-2.5 px-3 text-center w-24 font-semibold">Status</th>
                    <th className="py-2.5 px-3 text-center w-32 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {displayedDates.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                        No {attFilter} attendance records found.
                      </td>
                    </tr>
                  ) : (
                    displayedDates.map(dateStr => {
                      const { formatted, dayName, isToday } = formatDateLabel(dateStr);
                      const currentStatus = getStudentDateAttendance(student, dateStr);

                      return (
                        <tr key={dateStr} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-2.5 px-3 font-mono text-slate-400">
                            #{allLectureDates.length - allLectureDates.indexOf(dateStr)}
                          </td>

                          <td className="py-2.5 px-3 font-mono">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900 text-xs">{formatted}</span>
                              {isToday && (
                                <span className="text-[10px] font-sans font-bold bg-[#990000] text-white px-1.5 py-0.2 rounded">
                                  Today
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-2.5 px-3 text-slate-500 font-sans text-xs hidden sm:table-cell">
                            {dayName}
                          </td>

                          <td className="py-2.5 px-3 text-center">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold font-mono ${currentStatus === 'Present'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : currentStatus === 'Late'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                            >
                              {currentStatus}
                            </span>
                          </td>

                          <td className="py-2.5 px-3 text-center">
                            <div className="inline-flex rounded-md p-0.5 bg-slate-100 border border-slate-200">
                              <button
                                onClick={() => onUpdateAttendance(dateStr, 'Present')}
                                className={`w-7 h-6 rounded text-xs font-bold font-mono transition-colors cursor-pointer flex items-center justify-center ${currentStatus === 'Present'
                                  ? 'bg-emerald-600 text-white shadow-2xs'
                                  : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
                                  }`}
                                title="Present"
                              >
                                P
                              </button>
                              <button
                                onClick={() => onUpdateAttendance(dateStr, 'Late')}
                                className={`w-7 h-6 rounded text-xs font-bold font-mono transition-colors cursor-pointer flex items-center justify-center ${currentStatus === 'Late'
                                  ? 'bg-amber-500 text-white shadow-2xs'
                                  : 'text-slate-600 hover:text-amber-700 hover:bg-amber-50'
                                  }`}
                                title="Late"
                              >
                                L
                              </button>
                              <button
                                onClick={() => onUpdateAttendance(dateStr, 'Absent')}
                                className={`w-7 h-6 rounded text-xs font-bold font-mono transition-colors cursor-pointer flex items-center justify-center ${currentStatus === 'Absent'
                                  ? 'bg-rose-600 text-white shadow-2xs'
                                  : 'text-slate-600 hover:text-rose-700 hover:bg-rose-50'
                                  }`}
                                title="Absent"
                              >
                                A
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* SECTION B: CONTINUOUS ASSESSMENTS (MID & FINAL)                     */}
        {/* =================================================================== */}
        <div
          className={`md:col-span-5 space-y-2.5 ${mobileTab === 'assessments' ? 'block' : 'hidden md:block'
            }`}
        >
          <div className="bg-white rounded-lg border border-slate-200/90 shadow-2xs overflow-hidden">
            {/* Header: Strictly Mid & Final Term Switcher */}
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 bg-white p-0.5 rounded border border-slate-200 text-xs font-mono">
                <button
                  onClick={() => setSelectedTerm('mid')}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${selectedTerm === 'mid'
                    ? 'bg-[#990000] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  Mid Term
                </button>
                <button
                  onClick={() => setSelectedTerm('final')}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${selectedTerm === 'final'
                    ? 'bg-[#990000] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  Final Term
                </button>
              </div>

              {/* Term Score Display */}
              <span className="font-mono text-xs font-bold text-[#990000] bg-red-50 border border-red-200 px-2.5 py-1 rounded">
                {selectedTerm === 'mid'
                  ? `Mid: ${midStats.obtained} / ${midStats.max}`
                  : `Final: ${finalStats.obtained} / ${finalStats.max}`}
              </span>
            </div>

            {/* Assessment Cards List (Clean, No Subtitles, No Long Text) */}
            <div className="p-3 space-y-2">
              {displayedAssessments.map(asg => {
                const markValue = getStudentAssessmentMark(student.assignmentMarks, asg.id) ?? '';

                return (
                  <div
                    key={asg.id}
                    className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-colors space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {asg.name}
                      </span>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min={0}
                          max={asg.maxMarks}
                          value={markValue}
                          placeholder="—"
                          onChange={e => {
                            const val = e.target.value === '' ? 0 : parseFloat(e.target.value);
                            onUpdateAssessmentMarks(asg.id, isNaN(val) ? 0 : val, asg.maxMarks);
                          }}
                          className="w-14 text-center font-mono font-bold text-xs bg-white border border-slate-300 rounded px-1.5 py-0.5 text-slate-900 focus:outline-none focus:border-[#990000]"
                        />
                        <span className="font-mono text-xs text-slate-400">
                          / {asg.maxMarks}
                        </span>
                        {asg.isGraded && (
                          <span
                            className={`font-mono font-bold text-[11px] w-9 text-right ${asg.pct >= 80
                              ? 'text-emerald-700'
                              : asg.pct >= 50
                                ? 'text-blue-700'
                                : 'text-rose-600'
                              }`}
                          >
                            {asg.pct}%
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${asg.pct >= 80
                          ? 'bg-emerald-500'
                          : asg.pct >= 50
                            ? 'bg-blue-500'
                            : 'bg-rose-500'
                          }`}
                        style={{ width: `${Math.min(100, asg.pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Simple Footer */}
            <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs font-mono font-bold">
              <span className="text-slate-600">
                {selectedTerm === 'mid' ? 'Mid Total:' : 'Final Total:'}
              </span>
              <span className="text-[#990000]">
                {selectedTerm === 'mid'
                  ? `${midStats.obtained} / ${midStats.max} (${midStats.pct}%)`
                  : `${finalStats.obtained} / ${finalStats.max} (${finalStats.pct}%)`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherStudentDetailView;

