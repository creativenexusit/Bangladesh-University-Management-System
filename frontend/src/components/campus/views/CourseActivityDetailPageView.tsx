import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Award,
  FileText,
  User,
  Clock,
  MapPin,
  ChevronRight,
  TrendingUp,
  BarChart3,
  Layers,
  Sparkles,
  HelpCircle,
  Share2,
} from 'lucide-react';
import { CampusRole, ROLE_THEMES, getActiveCampusRole } from '../CampusTypes';
import {
  REGISTERED_COURSES_DATA,
  RegisteredCourseActivity,
} from '../data/courseActivityData';

interface CourseActivityDetailPageViewProps {
  role?: CampusRole;
  onBack?: () => void;
}

export const CourseActivityDetailPageView: React.FC<CourseActivityDetailPageViewProps> = ({
  role,
  onBack,
}) => {
  const navigate = useNavigate();
  const { courseId } = useParams<{ courseId: string }>();
  const currentRole = role || getActiveCampusRole();
  const theme = ROLE_THEMES[currentRole];
  const handleBack = onBack || (() => navigate('/activities'));

  // Find course by ID or code
  const course: RegisteredCourseActivity =
    REGISTERED_COURSES_DATA.find(
      c =>
        c.id.toLowerCase() === courseId?.toLowerCase() ||
        c.code.toLowerCase().replace(/\s+/g, '-') === courseId?.toLowerCase() ||
        c.code.toLowerCase() === courseId?.toLowerCase()
    ) || REGISTERED_COURSES_DATA[0];

  // Active section tab inside course details
  const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'ct' | 'presentation' | 'marks'>('overview');

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col font-sans select-none pb-28 animate-in fade-in duration-150">
      {/* 1. Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer border border-slate-200"
              title="Back to Activities"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200">
                  {course.code}
                </span>
                <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-tight truncate max-w-[220px] sm:max-w-none">
                  {course.title}
                </h1>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                {course.teacher} • {course.credits} Credits
              </p>
            </div>
          </div>

          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
              course.marks.grandTotal.obtained >= 80
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
          >
            Grade: {course.marks.projectedGrade} ({course.marks.grandTotal.obtained.toFixed(1)}/100)
          </span>
        </div>
      </header>

      {/* 2. Main Content Container */}
      <main className="w-full max-w-4xl mx-auto px-4 py-4 space-y-4 flex-1">
        {/* Navigation Tabs for this Subject */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {[
            { id: 'overview', label: 'Overview & Summary' },
            { id: 'marks', label: 'Marks Breakdown (Midterm আগে/পরে)' },
            { id: 'attendance', label: `Attendance (${course.attendancePercentage}%)` },
            { id: 'ct', label: 'Class Tests & Quizzes' },
            { id: 'presentation', label: 'Presentation & Assignments' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-1.5 px-3 rounded text-xs font-bold transition-colors shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#990000] text-white'
                  : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: OVERVIEW & EXECUTIVE SUMMARY                                        */}
        {/* ========================================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* Hero Course Status Card */}
            <div className="bg-white border-l-4 border-l-[#990000] border border-slate-200 rounded p-4 text-slate-900">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono tracking-wider text-[#990000] uppercase font-bold">
                    {course.semester}
                  </span>
                  <h2 className="text-base font-bold text-slate-900 mt-0.5">{course.title}</h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Instructor: {course.teacher} ({course.teacherDesignation})
                  </p>
                </div>

                <div className="bg-slate-50 px-3 py-1.5 rounded border border-slate-200 text-center">
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Current Total</span>
                  <span className="text-base font-extrabold text-[#990000]">
                    {course.marks.grandTotal.obtained.toFixed(1)}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 block">
                    {course.marks.projectedGrade} (4.00)
                  </span>
                </div>
              </div>

              {/* 3 Quick Highlight Metrics */}
              <div className="mt-4 pt-3 border-t border-slate-200 grid grid-cols-3 gap-2 text-center text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-medium">
                    Attendance
                  </span>
                  <span className="font-bold text-slate-900 text-sm">
                    {course.presentCount} / {course.totalClassesHeld} ({course.attendancePercentage}%)
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-medium">
                    Pre-Midterm Total
                  </span>
                  <span className="font-bold text-slate-900 text-sm">
                    {course.marks.totalPreMidterm.obtained} / {course.marks.totalPreMidterm.total}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-medium">
                    Final / Post-Mid
                  </span>
                  <span className="font-bold text-slate-900 text-sm">
                    {course.marks.totalPostMidterm.obtained} / {course.marks.totalPostMidterm.total}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Navigation Action Grid (Direct Jumps) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                onClick={() => setActiveTab('marks')}
                className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#990000]/40 rounded text-left transition-colors cursor-pointer group"
              >
                <div className="w-7 h-7 rounded bg-red-50 text-[#990000] flex items-center justify-center mb-2 border border-red-200">
                  <Award className="w-3.5 h-3.5" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 leading-snug">Midterm আগে ও পরে</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">Total Marks & Grades</p>
              </button>

              <button
                onClick={() => setActiveTab('attendance')}
                className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#990000]/40 rounded text-left transition-colors cursor-pointer group"
              >
                <div className="w-7 h-7 rounded bg-emerald-50 text-emerald-700 flex items-center justify-center mb-2 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 leading-snug">উপস্থিতি ও অনুপস্থিতি</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">{course.absentCount} Days Absent</p>
              </button>

              <button
                onClick={() => setActiveTab('ct')}
                className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#990000]/40 rounded text-left transition-colors cursor-pointer group"
              >
                <div className="w-7 h-7 rounded bg-red-50 text-[#990000] flex items-center justify-center mb-2 border border-red-200">
                  <FileText className="w-3.5 h-3.5" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 leading-snug">Class Tests (CT)</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">{course.classTests.length} CTs Conducted</p>
              </button>

              <button
                onClick={() => setActiveTab('presentation')}
                className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#990000]/40 rounded text-left transition-colors cursor-pointer group"
              >
                <div className="w-7 h-7 rounded bg-red-50 text-[#990000] flex items-center justify-center mb-2 border border-red-200">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 leading-snug">প্রেজেন্টেশন ও কুইজ</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">Score: {course.presentation.obtainedMarks}/10</p>
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: MARKS BREAKDOWN (MIDTERM ER AGE O PORE TOTAL MARKS)                */}
        {/* ========================================================================= */}
        {(activeTab === 'marks' || activeTab === 'overview') && (
          <div className="space-y-4">
            <div className="bg-white rounded p-4 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#990000]" />
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Total Marks Breakdown (মিডটার্মের আগে ও পরে)
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Total: {course.marks.grandTotal.obtained.toFixed(1)} / {course.marks.grandTotal.total}
                </span>
              </div>

              {/* 1. Pre-Midterm Section (মিডটার্মের আগে) */}
              <div className="rounded bg-slate-50 p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#990000] bg-red-50 px-2 py-0.5 rounded border border-red-200">
                      Phase 1: Pre-Midterm (মিডটার্মের আগে)
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">
                      Continuous Assessment & Midterm Exam
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-900 text-sm">
                      {course.marks.totalPreMidterm.obtained} / {course.marks.totalPreMidterm.total}
                    </span>
                    <span className="text-[10px] text-slate-500 block font-medium">60% Weight</span>
                  </div>
                </div>

                {/* Pre-Midterm Detailed Line Items */}
                <div className="space-y-2 pt-1 text-xs">
                  {/* Attendance */}
                  <div className="flex items-center justify-between p-2.5 bg-white rounded border border-slate-200">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <div>
                        <span className="font-bold text-slate-900">Class Attendance</span>
                        <span className="text-[10px] text-slate-500 block">
                          Based on {course.attendancePercentage}% physical attendance
                        </span>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-slate-900">
                      {course.marks.attendance.obtained} / {course.marks.attendance.total}
                    </span>
                  </div>

                  {/* Class Tests (CT) */}
                  <div className="flex items-center justify-between p-2.5 bg-white rounded border border-slate-200">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#990000]" />
                      <div>
                        <span className="font-bold text-slate-900">Class Test (CT) Score</span>
                        <span className="text-[10px] text-slate-500 block">
                          {course.marks.classTest.note}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-slate-900">
                      {course.marks.classTest.obtained} / {course.marks.classTest.total}
                    </span>
                  </div>

                  {/* Presentation */}
                  <div className="flex items-center justify-between p-2.5 bg-white rounded border border-slate-200">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#990000]" />
                      <div>
                        <span className="font-bold text-slate-900">Formal Presentation</span>
                        <span className="text-[10px] text-slate-500 block">
                          {course.presentation.topic}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-slate-900">
                      {course.marks.presentation.obtained} / {course.marks.presentation.total}
                    </span>
                  </div>

                  {/* Quizzes & Assignments */}
                  <div className="flex items-center justify-between p-2.5 bg-white rounded border border-slate-200">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-amber-600" />
                      <div>
                        <span className="font-bold text-slate-900">Quizzes & Assignments</span>
                        <span className="text-[10px] text-slate-500 block">
                          Quizzes ({course.marks.quizzes.obtained}/5) + Assignments ({course.marks.assignment.obtained}/5)
                        </span>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-slate-900">
                      {(course.marks.quizzes.obtained + course.marks.assignment.obtained).toFixed(1)} / 10.0
                    </span>
                  </div>

                  {/* Midterm Exam */}
                  <div className="flex items-center justify-between p-2.5 bg-red-50/50 rounded border border-red-200">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#990000]" />
                      <div>
                        <span className="font-bold text-red-950">Mid-Term Examination</span>
                        <span className="text-[10px] text-slate-500 block">
                          Held on {course.marks.midtermExam.examDate} • Highest in class: {course.marks.midtermExam.highestInClass}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-[#990000] text-sm">
                      {course.marks.midtermExam.obtained} / {course.marks.midtermExam.total}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Post-Midterm Section (মিডটার্মের পরে) */}
              <div className="rounded bg-slate-50 p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 bg-slate-200 px-2 py-0.5 rounded border border-slate-300">
                      Phase 2: Post-Midterm (মিডটার্মের পরে)
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">
                      Final Examination & Project Viva
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-900 text-sm">
                      {course.marks.totalPostMidterm.obtained} / {course.marks.totalPostMidterm.total}
                    </span>
                    <span className="text-[10px] text-slate-500 block font-medium">40% Weight</span>
                  </div>
                </div>

                {/* Post-Midterm Items */}
                <div className="space-y-2 pt-1 text-xs">
                  <div className="flex items-center justify-between p-2.5 bg-white rounded border border-slate-200">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-700" />
                      <div>
                        <span className="font-bold text-slate-900">Semester Final Examination</span>
                        <span className="text-[10px] text-slate-500 block">
                          Comprehensive 40-mark written theory paper (or Lab Practical)
                        </span>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-slate-900">
                      {course.marks.finalExam.obtained} / {course.marks.finalExam.total}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grand Total Bar */}
              <div className="p-4 bg-slate-900 rounded text-white flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    Total Subject Evaluation
                  </span>
                  <div className="text-lg font-black mt-0.5">
                    {course.marks.grandTotal.obtained.toFixed(1)} / 100 Marks
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-emerald-400 block tracking-wider">
                    Official Grade
                  </span>
                  <div className="text-xl font-black text-white">
                    {course.marks.projectedGrade}{' '}
                    <span className="text-xs text-slate-300 font-mono font-semibold">
                      (GP: {course.marks.gradePoint.toFixed(2)})
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: ATTENDANCE & ABSENT LOG (উপস্থিতি ও অনুপস্থিতি)                     */}
        {/* ========================================================================= */}
        {activeTab === 'attendance' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* Attendance Analytics Card */}
            <div className="bg-white rounded p-4 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Attendance & Absence Statistics
                  </h3>
                </div>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded border ${
                    course.attendancePercentage >= 80
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {course.attendancePercentage}% Attendance Rate
                </span>
              </div>

              {/* Attendance Quick Count Grid */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Classes</span>
                  <span className="text-lg font-black text-slate-900">{course.totalClassesHeld}</span>
                </div>

                <div className="p-3 bg-emerald-50/70 rounded border border-emerald-200">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">Present Days</span>
                  <span className="text-lg font-black text-emerald-700">{course.presentCount}</span>
                </div>

                <div className="p-3 bg-rose-50/70 rounded border border-rose-200">
                  <span className="text-[10px] uppercase font-bold text-rose-700 block">Absent Days</span>
                  <span className="text-lg font-black text-rose-700">{course.absentCount}</span>
                </div>
              </div>

              {/* Attendance Marks Status */}
              <div className="p-3.5 bg-slate-50 rounded border border-slate-200 flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-900 block">Attendance Marks Awarded</span>
                  <span className="text-[11px] text-slate-500">
                    Full 10-mark continuous assessment criteria
                  </span>
                </div>
                <span className="text-sm font-mono font-bold text-emerald-700 bg-white px-3 py-1 rounded border border-slate-200">
                  {course.marks.attendance.obtained} / 10.0 Marks
                </span>
              </div>
            </div>

            {/* Date-by-Date Attendance Log Table */}
            <div className="bg-white rounded p-4 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Date-wise Class Session Records ({course.attendanceHistory.length} Sessions)
                </h4>
                <span className="text-[11px] text-slate-400">Class Roll Verified</span>
              </div>

              <div className="space-y-2">
                {course.attendanceHistory.map((session, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 flex items-center justify-between gap-2 text-xs transition-colors"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{session.date}</span>
                        <span className="text-[10px] text-slate-500 font-medium">({session.day})</span>
                        <span className="text-[10px] text-slate-500 font-mono">• {session.timeSlot}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 truncate">{session.topic}</p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded shrink-0 border ${
                        session.status === 'Present'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : session.status === 'Absent'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {session.status === 'Present' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      <span>{session.status}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: CLASS TESTS & QUIZZES (CT ও কুইজ)                                   */}
        {/* ========================================================================= */}
        {activeTab === 'ct' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* CT Summary */}
            <div className="bg-white rounded p-4 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#990000]" />
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Class Tests Evaluation
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold text-[#990000] bg-red-50 px-2 py-0.5 rounded border border-red-200">
                  Awarded: {course.marks.classTest.obtained} / 15.0 Marks
                </span>
              </div>

              {/* CT Cards List */}
              <div className="space-y-3">
                {course.classTests.map(ct => (
                  <div
                    key={ct.id}
                    className="p-3.5 bg-slate-50 rounded border border-slate-200 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">{ct.name}</span>
                          <span className="text-[10px] text-slate-500 font-medium">({ct.date})</span>
                          {ct.isCounted ? (
                            <span className="text-[9.5px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              Counted (Best 2)
                            </span>
                          ) : (
                            <span className="text-[9.5px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                              Optional / Dropped
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          Syllabus: {ct.syllabus}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-base font-black text-slate-900 font-mono">
                          {ct.obtainedMarks}
                        </span>
                        <span className="text-xs text-slate-500 font-mono"> / {ct.totalMarks}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Highest in Class: {ct.highestMarks}</span>
                      <span>Class Average: {ct.averageMarks}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quizzes Card */}
            <div className="bg-white rounded p-4 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Surprise Quizzes & Viva
                </h4>
                <span className="text-xs font-mono font-bold text-slate-700">
                  {course.marks.quizzes.obtained} / 5.0 Marks
                </span>
              </div>

              <div className="space-y-2">
                {course.quizzes.map(q => (
                  <div
                    key={q.id}
                    className="p-3 bg-slate-50 rounded border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900 block">{q.title}</span>
                      <span className="text-[10px] text-slate-500">{q.topic} • {q.date}</span>
                    </div>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {q.obtainedMarks} / {q.totalMarks}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: PRESENTATION & ASSIGNMENTS (প্রেজেন্টেশন ও অ্যাসাইনমেন্ট)              */}
        {/* ========================================================================= */}
        {activeTab === 'presentation' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* Formal Presentation Card */}
            <div className="bg-white rounded p-4 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#990000]" />
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Formal Class Presentation
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold text-[#990000] bg-red-50 px-2 py-0.5 rounded border border-red-200">
                  Awarded: {course.presentation.obtainedMarks} / {course.presentation.totalMarks} Marks
                </span>
              </div>

              <div className="p-3.5 bg-slate-50 rounded border border-slate-200 space-y-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#990000] block">
                    Presentation Topic
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                    {course.presentation.topic}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Presented by: {course.presentation.groupName} • Date: {course.presentation.date}
                  </p>
                </div>

                <div className="p-3 bg-white rounded border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-0.5">
                    Evaluator Feedback ({course.presentation.evaluator}):
                  </span>
                  <p className="text-xs text-slate-700 italic">
                    &quot;{course.presentation.feedback}&quot;
                  </p>
                </div>
              </div>
            </div>

            {/* Assignments Card */}
            <div className="bg-white rounded p-4 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Coursework Assignments ({course.assignments.length} Tasks)
                </h4>
                <span className="text-xs font-mono font-bold text-slate-700">
                  {course.marks.assignment.obtained} / {course.marks.assignment.total} Marks
                </span>
              </div>

              <div className="space-y-2.5">
                {course.assignments.map(ass => (
                  <div
                    key={ass.id}
                    className="p-3 bg-slate-50 rounded border border-slate-200 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <span className="font-bold text-slate-900 block">{ass.title}</span>
                      <div className="flex items-center gap-2 text-[10px] text-slate-500">
                        <span>Assigned: {ass.assignedDate}</span>
                        <span>•</span>
                        <span>Due: {ass.dueDate}</span>
                      </div>
                      <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {ass.submissionStatus}
                      </span>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {ass.obtainedMarks}
                      </span>
                      <span className="text-xs text-slate-500 font-mono"> / {ass.totalMarks}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CourseActivityDetailPageView;
