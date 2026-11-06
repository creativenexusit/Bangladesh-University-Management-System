import React, { useState, useMemo } from 'react';
import { Calendar, Clock, DoorOpen, UserCheck, GraduationCap, Printer } from 'lucide-react';
import { ExamRoutineSlotItem } from '../../../features/examination/examRoutineApi';

interface StudentExamRoutineProps {
  exams: ExamRoutineSlotItem[];
  selectedDept: string;
  defaultBatch?: string;
  defaultSection?: string;
}

export const StudentExamRoutine: React.FC<StudentExamRoutineProps> = ({
  exams,
  selectedDept,
  defaultBatch = '70',
  defaultSection = 'ALL',
}) => {
  const [selectedBatch, setSelectedBatch] = useState<string>(defaultBatch);
  const [selectedSection, setSelectedSection] = useState<string>(defaultSection);

  // Available batches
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

  // Filtered exams for this student batch & section
  const studentExams = useMemo(() => {
    return exams
      .filter((e) => {
        const matchBatch = !selectedBatch || e.batch === selectedBatch;
        const matchSec = selectedSection === 'ALL' || !e.section || e.section.toUpperCase() === selectedSection.toUpperCase();
        return matchBatch && matchSec;
      })
      .sort((a, b) => (a.examDate || '').localeCompare(b.examDate || '') || (a.timeSlot || '').localeCompare(b.timeSlot || ''));
  }, [exams, selectedBatch, selectedSection]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Batch & Section Filter Bar */}
      <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-bold text-slate-500 uppercase mr-1">Select Batch:</span>
          {availableBatches.map((b) => {
            const active = selectedBatch === b;
            return (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBatch(b)}
                className={`px-3 py-1 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer ${
                  active ? 'bg-[#8E040D] text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                B{b}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold text-slate-500 uppercase mr-1">Sec:</span>
            {['ALL', 'A', 'B'].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedSection(sec)}
                className={`px-2 py-0.5 rounded text-xs font-bold transition-all cursor-pointer ${
                  selectedSection === sec ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>

          <button
            onClick={handlePrint}
            className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Printable Header */}
      <div className="hidden print:block text-center border-b pb-3 mb-3">
        <h2 className="text-base font-bold uppercase">Bangladesh University</h2>
        <h3 className="text-xs font-semibold text-slate-700">Department of {selectedDept} • Examination Routine</h3>
        <p className="text-[11px] text-slate-500">
          Batch: {selectedBatch} {selectedSection !== 'ALL' ? `(Section ${selectedSection})` : ''}
        </p>
      </div>

      {/* Routine Cards Grid */}
      {studentExams.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-2">
          <GraduationCap className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700">No examination scheduled for Batch {selectedBatch}</h3>
          <p className="text-xs text-slate-500">Please choose another batch or check the official schedule.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {studentExams.map((exam, idx) => (
            <div
              key={exam.id || exam._id || idx}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-all space-y-3 relative overflow-hidden"
            >
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#00c000]" />

              <div className="flex items-start justify-between gap-2 pl-1">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 uppercase font-mono">
                    {exam.dayNumber || `Day ${idx + 1}`} • {exam.programType}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 mt-1">{exam.courseCode}</h4>
                  <p className="text-xs text-slate-600 font-medium">{exam.courseTitle}</p>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-1 rounded bg-[#8E040D]/10 text-[#8E040D] shrink-0">
                  B{exam.batch}
                </span>
              </div>

              <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100 space-y-1.5 pl-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Date:
                  </span>
                  <strong className="text-slate-800 font-mono">
                    {exam.examDateStr || exam.examDate} ({exam.dayOfWeek})
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Time:
                  </span>
                  <strong className="text-slate-800 font-mono">{exam.timeSlot}</strong>
                </div>
              </div>

              <div className="space-y-1 text-xs pl-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1">
                    <DoorOpen className="w-3.5 h-3.5 text-emerald-600" />
                    Room:
                  </span>
                  <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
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
          ))}
        </div>
      )}
    </div>
  );
};

