import React, { useState, useMemo, useEffect } from 'react';
import {
  Calendar,
  Clock,
  DoorOpen,
  UserCheck,
  Search,
  Printer,
  CheckCircle2,
  Shield,
  Users,
} from 'lucide-react';
import { useAppSelector } from '../../../app/hooks';
import { ExamRoutineSlotItem } from '../../../features/examination/examRoutineApi';

interface TeacherExamRoutineProps {
  exams: ExamRoutineSlotItem[];
  selectedDept?: string;
}

export const TeacherExamRoutine: React.FC<TeacherExamRoutineProps> = ({ exams, selectedDept }) => {
  const { user, profile } = useAppSelector((state) => state.auth);

  // Check if current user is logged in as teacher / faculty
  const isTeacher = user?.role === 'TEACHER' || (user as any)?.roles?.includes('TEACHER');

  // Derive teacher name from login profile
  const loggedInTeacherName = useMemo(() => {
    return (
      (profile as any)?.fullName ||
      (profile as any)?.name ||
      user?.name ||
      ''
    ).trim();
  }, [user, profile]);

  // Extract all distinct teachers (Chief & Co-invigilators)
  const availableTeachers = useMemo(() => {
    const set = new Set<string>();
    exams.forEach((e) => {
      if (e.invigilator && e.invigilator.trim()) {
        set.add(e.invigilator.trim());
      }
      if (e.coInvigilators && e.coInvigilators.trim()) {
        const cos = e.coInvigilators.split(/[,&/]/).map((s) => s.trim()).filter(Boolean);
        cos.forEach((c) => set.add(c));
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [exams]);

  // Teacher selected in state (default to logged in teacher if matched)
  const [selectedTeacher, setSelectedTeacher] = useState<string>(() => {
    if (loggedInTeacherName) {
      const match = availableTeachers.find(
        (t) =>
          t.toLowerCase().includes(loggedInTeacherName.toLowerCase()) ||
          loggedInTeacherName.toLowerCase().includes(t.toLowerCase())
      );
      if (match) return match;
    }
    return availableTeachers[0] || '';
  });

  // Filter exams where this teacher is assigned (as Chief or Co-Invigilator)
  const teacherExams = useMemo(() => {
    if (!selectedTeacher) return [];
    const tQuery = selectedTeacher.toLowerCase().trim();

    return exams
      .filter((e) => {
        const chief = (e.invigilator || '').toLowerCase();
        const co = (e.coInvigilators || '').toLowerCase();
        return chief.includes(tQuery) || co.includes(tQuery);
      })
      .sort((a, b) => {
        const dateA = a.examDateStr || a.examDate || '';
        const dateB = b.examDateStr || b.examDate || '';
        return dateA.localeCompare(dateB) || (a.timeSlot || '').localeCompare(b.timeSlot || '');
      });
  }, [exams, selectedTeacher]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* ── TEACHER HEADER & SELECTOR BAR ─────────────────────────────────── */}
      <div className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 shadow-2xs space-y-3 print:hidden">
        {/* Logged in Teacher Info Banner */}
        {isTeacher && user && (
          <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <span className="font-bold text-emerald-950">
                  Welcome, {user.name || 'Faculty Member'}!
                </span>
                <span className="ml-1.5 text-emerald-800">
                  Invigilation roster ({teacherExams.length} duties scheduled).
                </span>
              </div>
            </div>
            <span className="text-[10px] uppercase font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200 shadow-2xs">
              Faculty
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Faculty Dropdown Selector */}
          <div className="flex items-center gap-2 flex-1 min-w-[220px]">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-[#990000]" />
              Faculty:
            </span>
            <select
              value={selectedTeacher}
              onChange={(e) => setSelectedTeacher(e.target.value)}
              className="flex-1 max-w-xs px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 bg-slate-50 focus:outline-none focus:border-[#990000] cursor-pointer"
            >
              <option value="">Select Instructor...</option>
              {availableTeachers.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Print Button */}
          <button
            onClick={handlePrint}
            type="button"
            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 flex items-center gap-1.5 cursor-pointer transition-colors ml-auto"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print Roster</span>
          </button>
        </div>
      </div>

      {/* ── PRINT-ONLY OFFICIAL HEADER ────────────────────────────────────── */}
      <div className="hidden print:block text-center border-b border-gray-400 pb-3 mb-4">
        <h2 className="text-base font-black uppercase tracking-wide">Bangladesh University</h2>
        <h3 className="text-xs font-bold text-gray-800 uppercase">
          Faculty Invigilation Duty Roster
        </h3>
        <p className="text-xs font-mono font-bold mt-1 text-gray-600">
          Instructor: {selectedTeacher || 'Faculty Member'} •{' '}
          {exams[0]?.examTitle || 'Fall 2026 Examination'}
        </p>
      </div>

      {/* ── TEACHER DUTY CARDS (Mobile-First Pattern matching RoutineScheduleView) ── */}
      {teacherExams.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-2 shadow-2xs">
          <div className="w-12 h-12 mx-auto rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400">
            <UserCheck className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">
            No duties found for {selectedTeacher || 'selected faculty'}
          </h3>
          <p className="text-xs text-slate-500">
            Please choose another faculty member above or check the department notice board.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5">
          {teacherExams.map((exam, idx) => {
            const rawDate = exam.examDateStr || exam.examDate || '';
            const displayDate = rawDate.includes('-')
              ? `${rawDate.split('-')[2]}/${rawDate.split('-')[1]}`
              : rawDate.includes('.')
              ? `${rawDate.split('.')[0]}/${rawDate.split('.')[1]}`
              : rawDate;

            const isChief =
              (exam.invigilator || '').toLowerCase().includes((selectedTeacher || '').toLowerCase());

            return (
              <div
                key={exam.id || (exam as any)._id || idx}
                className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 hover:border-slate-300 transition-all shadow-2xs flex items-center justify-between gap-3"
              >
                {/* Left: Code, Batch, Role Badge, Title, and Co-Invigilators */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#990000]">
                      {exam.courseCode}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 uppercase font-mono">
                      {exam.departmentCode || 'CSE'} • Batch {exam.batch} {exam.section ? `(${exam.section})` : ''}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase tracking-wider ${
                        isChief
                          ? 'bg-red-50 text-[#990000] border border-red-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {isChief ? 'Chief Invigilator' : 'Co-Invigilator'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {exam.courseTitle || exam.courseCode}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                      {isChief
                        ? exam.coInvigilators
                          ? `Co-Invigilator(s): ${exam.coInvigilators}`
                          : 'Solo Invigilation'
                        : `Chief Invigilator: ${exam.invigilator}`}
                    </p>
                  </div>
                </div>

                {/* Right: Time + Room + Date */}
                <div className="text-right shrink-0 space-y-0.5">
                  <p className="text-xs sm:text-sm font-bold text-slate-800 font-mono">
                    {exam.timeSlot || '10:00 AM - 11:30 AM'}
                  </p>
                  <p className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 inline-block font-mono">
                    Room {exam.roomCode || 'TBA'}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    {displayDate} {exam.dayOfWeek ? `(${exam.dayOfWeek.slice(0, 3)})` : ''}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TeacherExamRoutine;