import React, { useState, useMemo, useEffect } from 'react';
import {
  Calendar,
  Clock,
  DoorOpen,
  UserCheck,
  GraduationCap,
  Printer,
  CheckCircle2,
} from 'lucide-react';
import { useAppSelector } from '../../../app/hooks';
import { ExamRoutineSlotItem } from '../../../features/examination/examRoutineApi';

interface StudentExamRoutineProps {
  exams: ExamRoutineSlotItem[];
  selectedDept: string;
}

export const StudentExamRoutine: React.FC<StudentExamRoutineProps> = ({ exams, selectedDept }) => {
  const { user, profile } = useAppSelector((state) => state.auth);

  // Check if current user is logged in as student
  const isStudent = user?.role === 'STUDENT' || (user as any)?.roles?.includes('STUDENT');

  // Derive student batch and section from login profile
  const loggedInBatch = useMemo(() => {
    const raw =
      (profile as any)?.currentBatch ||
      (profile as any)?.batch ||
      (user as any)?.batch ||
      (user as any)?.studentProfile?.batch ||
      '';
    const digits = `${raw}`.replace(/\D/g, '');
    return digits || '';
  }, [user, profile]);

  const loggedInSection = useMemo(() => {
    const raw =
      (profile as any)?.section ||
      (profile as any)?.currentSection ||
      (user as any)?.section ||
      (user as any)?.studentProfile?.section ||
      '';
    return raw ? `${raw}`.trim().toUpperCase() : 'ALL';
  }, [user, profile]);

  // Extract all batches present in the department exams
  const availableBatches = useMemo(() => {
    const set = new Set<string>();
    exams.forEach((e) => {
      if (e.batch && e.batch.trim()) set.add(e.batch.trim());
    });
    return Array.from(set).sort((a, b) => {
      const numA = parseInt(a, 10);
      const numB = parseInt(b, 10);
      if (!isNaN(numA) && !isNaN(numB)) return numB - numA;
      return a.localeCompare(b);
    });
  }, [exams]);

  // Default selected batch to student's own batch or first available
  const [selectedBatch, setSelectedBatch] = useState<string>(() => {
    if (loggedInBatch && availableBatches.includes(loggedInBatch)) return loggedInBatch;
    return availableBatches[0] || '70';
  });

  const [selectedSection, setSelectedSection] = useState<string>(loggedInSection || 'ALL');

  // Synchronize when batches load
  useEffect(() => {
    if (availableBatches.length > 0 && !availableBatches.includes(selectedBatch)) {
      if (loggedInBatch && availableBatches.includes(loggedInBatch)) {
        setSelectedBatch(loggedInBatch);
      } else {
        setSelectedBatch(availableBatches[0]);
      }
    }
  }, [availableBatches, selectedBatch, loggedInBatch]);

  // Filtered exams for this student batch & section
  const studentExams = useMemo(() => {
    if (!selectedBatch) return [];
    return exams
      .filter((e) => {
        const matchBatch = e.batch === selectedBatch;
        const matchSec =
          selectedSection === 'ALL' ||
          !e.section ||
          e.section.toUpperCase() === selectedSection.toUpperCase();
        return matchBatch && matchSec;
      })
      .sort((a, b) => {
        const dateA = a.examDateStr || a.examDate || '';
        const dateB = b.examDateStr || b.examDate || '';
        return dateA.localeCompare(dateB) || (a.timeSlot || '').localeCompare(b.timeSlot || '');
      });
  }, [exams, selectedBatch, selectedSection]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* ── STUDENT WELCOME & FILTER BAR ─────────────────────────────────── */}
      <div className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 shadow-2xs space-y-3 print:hidden">
        {/* Logged in Student Info Badge */}
        {isStudent && user && (
          <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <span className="font-bold text-emerald-950">
                  Welcome, {user.name || 'Student'}!
                </span>
                <span className="ml-1.5 text-emerald-800">
                  Timetable for{' '}
                  <strong className="underline">
                    Batch {loggedInBatch || selectedBatch}
                    {loggedInSection !== 'ALL' ? ` (${loggedInSection})` : ''}
                  </strong>
                </span>
              </div>
            </div>
            <span className="text-[10px] uppercase font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200 shadow-2xs">
              Student
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Batch Selector Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-[#990000]" />
              Batch:
            </span>
            {availableBatches.map((b) => {
              const active = selectedBatch === b;
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => setSelectedBatch(b)}
                  className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#990000] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Batch {b}
                </button>
              );
            })}
          </div>

          {/* Section Pills & Print */}
          <div className="flex items-center gap-2 ml-auto">
            {/* Section Switcher */}
            <div className="flex items-center gap-1">
              {['ALL', 'A', 'B', 'C'].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSelectedSection(sec)}
                  className={`px-2 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    selectedSection === sec
                      ? 'bg-[#990000] text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {sec === 'ALL' ? 'All Sec' : `Sec ${sec}`}
                </button>
              ))}
            </div>

            <button
              onClick={handlePrint}
              type="button"
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── PRINT-ONLY OFFICIAL HEADER ────────────────────────────────────── */}
      <div className="hidden print:block text-center border-b border-gray-400 pb-3 mb-4">
        <h2 className="text-base font-black uppercase tracking-wide">Bangladesh University</h2>
        <h3 className="text-xs font-bold text-gray-800 uppercase">
          Department of {selectedDept} • Examination Schedule
        </h3>
        <p className="text-xs font-mono font-bold mt-1 text-gray-600">
          Batch: {selectedBatch} {selectedSection !== 'ALL' ? `(Section ${selectedSection})` : ''} •{' '}
          {exams[0]?.examTitle || 'Fall 2026 Examination'}
        </p>
      </div>

      {/* ── EXAM TIMETABLE CARDS (Mobile-First Pattern matching RoutineScheduleView) ── */}
      {studentExams.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-2 shadow-2xs">
          <div className="w-12 h-12 mx-auto rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">
            No examinations scheduled for Batch {selectedBatch}
          </h3>
          <p className="text-xs text-slate-500">
            Please choose another batch above or check with your department coordinator.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5">
          {studentExams.map((exam, idx) => {
            const rawDate = exam.examDateStr || exam.examDate || '';
            const displayDate = rawDate.includes('-')
              ? `${rawDate.split('-')[2]}/${rawDate.split('-')[1]}`
              : rawDate.includes('.')
              ? `${rawDate.split('.')[0]}/${rawDate.split('.')[1]}`
              : rawDate;

            return (
              <div
                key={exam.id || (exam as any)._id || idx}
                className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 hover:border-slate-300 transition-all shadow-2xs flex items-center justify-between gap-3"
              >
                {/* Left: Code, Batch/Date, and Title/Invigilators */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#990000]">
                      {exam.courseCode}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 uppercase font-mono">
                      Batch {exam.batch} {exam.section ? `(${exam.section})` : ''}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 bg-slate-50 px-1.5 py-0.2 rounded border border-slate-200 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#990000]" />
                      <span>{displayDate}</span>
                      {exam.dayOfWeek && <span>({exam.dayOfWeek.slice(0, 3)})</span>}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {exam.courseTitle || exam.courseCode}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                      {exam.invigilator ? `Chief: ${exam.invigilator}` : 'Invigilator TBA'}
                      {exam.coInvigilators ? ` • Co: ${exam.coInvigilators}` : ''}
                    </p>
                  </div>
                </div>

                {/* Right: Time + Room */}
                <div className="text-right shrink-0 space-y-0.5">
                  <p className="text-xs sm:text-sm font-bold text-slate-800 font-mono">
                    {exam.timeSlot || '10:00 AM - 11:30 AM'}
                  </p>
                  <p className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 inline-block font-mono">
                    Room {exam.roomCode || 'TBA'}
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

export default StudentExamRoutine;