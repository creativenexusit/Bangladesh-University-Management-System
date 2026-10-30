import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  GraduationCap,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  User,
  ChevronRight,
  TrendingUp,
  Award,
  Layers,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { CampusRole, ROLE_THEMES, getActiveCampusRole } from '../CampusTypes';
import { REGISTERED_COURSES_DATA, RegisteredCourseActivity } from '../data/courseActivityData';

interface ActivitiesPageViewProps {
  role?: CampusRole;
  onBack?: () => void;
}

export const ActivitiesPageView: React.FC<ActivitiesPageViewProps> = ({ role, onBack }) => {
  const navigate = useNavigate();
  const currentRole = role || getActiveCampusRole();
  const theme = ROLE_THEMES[currentRole];
  const handleBack = onBack || (() => navigate('/'));

  // Saved student profile for personalized context
  const [studentProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('dailycampus_user_profile');
      if (saved) return JSON.parse(saved);
    } catch {}
    return { name: 'Nazmul Hasan', id: '20230104056', dept: 'CSE', batch: '56' };
  });

  const totalCredits = REGISTERED_COURSES_DATA.reduce((acc, c) => acc + c.credits, 0);
  const avgAttendance = Math.round(
    REGISTERED_COURSES_DATA.reduce((acc, c) => acc + c.attendancePercentage, 0) /
      REGISTERED_COURSES_DATA.length
  );

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col font-sans select-none pb-28 animate-in fade-in duration-150">
      {/* 1. Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer border border-slate-200"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-base font-bold text-slate-900 leading-tight">Academic Activities</h1>
          </div>

          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200 font-mono"
          >
            Summer 2026
          </span>
        </div>
      </header>

      {/* 2. Main Content Area */}
      <main className="w-full max-w-4xl mx-auto px-4 py-4 space-y-4 flex-1">
        {/* Semester Standing Overview Card */}
        <div className="bg-white border-l-4 border-l-[#990000] border border-slate-200 rounded p-4 text-slate-900">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-mono tracking-wider text-[#990000] uppercase font-bold">
                {studentProfile.name} • ID: {studentProfile.id}
              </span>
              <h2 className="text-base font-bold text-slate-900 mt-0.5">Summer 2026 Course Roster</h2>
              <div className="text-xs text-slate-600 mt-0.5">
                Batch {studentProfile.batch || '56'} • 6th Semester
              </div>
            </div>

            <div className="bg-slate-50 px-3 py-1.5 rounded border border-slate-200 text-center">
              <span className="text-[9px] uppercase font-bold text-slate-500 block">Total Credits</span>
              <span className="text-base font-extrabold text-[#990000]">{totalCredits.toFixed(1)} cr</span>
            </div>
          </div>

          {/* Key Semester Metrics */}
          <div className="mt-4 pt-3 border-t border-slate-200 grid grid-cols-3 gap-2 text-center text-xs">
            <div>
              <span className="text-[10px] text-slate-500 block uppercase font-medium">Courses</span>
              <span className="font-bold text-slate-900 text-sm">
                {REGISTERED_COURSES_DATA.length} Subjects
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block uppercase font-medium">
                Avg. Attendance
              </span>
              <span className="font-bold text-slate-900 text-sm">{avgAttendance}%</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block uppercase font-medium">Status</span>
              <span className="font-bold text-emerald-700 text-sm">Eligible</span>
            </div>
          </div>
        </div>

        {/* Section Heading */}
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-slate-900">Registered Courses This Semester</h3>
          <span className="text-xs font-mono font-bold text-slate-500">
            {REGISTERED_COURSES_DATA.length} Courses
          </span>
        </div>

        {/* Registered Courses Cards List */}
        <div className="space-y-3">
          {REGISTERED_COURSES_DATA.map(course => (
            <div
              key={course.id}
              onClick={() => navigate(`/activities/${course.id}`)}
              className="bg-white rounded p-4 border border-slate-200 hover:border-[#990000]/40 transition-colors cursor-pointer group"
            >
              {/* Card Header: Code, Title, Credits */}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200"
                    >
                      {course.code}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      {course.credits} Credits • {course.type}
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#990000] transition-colors leading-snug">
                    {course.title}
                  </h4>
                  {course.bengaliTitle && (
                    <p className="text-xs text-slate-500">{course.bengaliTitle}</p>
                  )}
                </div>

                <div className="w-7 h-7 rounded bg-slate-50 group-hover:bg-slate-100 flex items-center justify-center text-slate-400 group-hover:text-slate-700 transition-colors shrink-0 border border-slate-200">
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>

              {/* Faculty & Room Info */}
              <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 font-medium">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{course.teacher}</span>
                </div>

                <div className="flex items-center gap-1.5 font-medium text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{course.room}</span>
                </div>
              </div>

              {/* Performance Indicator Bar (Attendance + Pre-Midterm Marks) */}
              <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
                {/* Attendance Metric */}
                <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Attendance
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        course.attendancePercentage >= 80 ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {course.attendancePercentage}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded overflow-hidden">
                    <div
                      className={`h-full rounded ${
                        course.attendancePercentage >= 80 ? 'bg-emerald-600' : 'bg-amber-600'
                      }`}
                      style={{ width: `${course.attendancePercentage}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">
                    Present: {course.presentCount} / {course.totalClassesHeld} Classes
                  </span>
                </div>

                {/* Pre-Midterm & Projected Grade */}
                <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Midterm Progress
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {course.marks.totalPreMidterm.obtained} / {course.marks.totalPreMidterm.total}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded overflow-hidden">
                    <div
                      className="h-full rounded bg-[#990000]"
                      style={{
                        width: `${(course.marks.totalPreMidterm.obtained /
                          course.marks.totalPreMidterm.total) *
                          100}%`,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">
                    Projected: <span className="font-bold text-slate-900">{course.marks.projectedGrade}</span> (Grade Point: {course.marks.gradePoint.toFixed(2)})
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default ActivitiesPageView;
