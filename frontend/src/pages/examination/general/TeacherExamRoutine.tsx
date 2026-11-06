import React, { useState, useMemo } from 'react';
import { Calendar, Clock, DoorOpen, UserCheck, Search } from 'lucide-react';
import { ExamRoutineSlotItem } from '../../../features/examination/examRoutineApi';

interface TeacherExamRoutineProps {
  exams: ExamRoutineSlotItem[];
  defaultTeacher?: string;
}

export const TeacherExamRoutine: React.FC<TeacherExamRoutineProps> = ({ exams, defaultTeacher = '' }) => {
  const [selectedTeacher, setSelectedTeacher] = useState<string>(defaultTeacher);

  // Distinct teachers with duties
  const availableTeachers = useMemo(() => {
    const set = new Set<string>();
    exams.forEach((e) => {
      if (e.invigilator && e.invigilator.trim()) set.add(e.invigilator.trim());
      if (e.coInvigilators && e.coInvigilators.trim()) {
        e.coInvigilators.split(',').forEach((c) => {
          if (c.trim()) set.add(c.trim());
        });
      }
    });
    return Array.from(set).sort();
  }, [exams]);

  // Teacher specific exams
  const teacherExams = useMemo(() => {
    if (!selectedTeacher) return [];
    const q = selectedTeacher.toLowerCase().trim();
    return exams.filter(
      (e) =>
        (e.invigilator && e.invigilator.toLowerCase().includes(q)) ||
        (e.coInvigilators && e.coInvigilators.toLowerCase().includes(q)) ||
        (e.invigilatorCode && e.invigilatorCode.toLowerCase() === q)
    );
  }, [exams, selectedTeacher]);

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Faculty Invigilation Schedule Lookup
            </h3>
            <p className="text-[11px] text-slate-500">
              Select or type an instructor to see their exam duty assignments and allocated halls
            </p>
          </div>

          <div className="w-full sm:w-80">
            <input
              type="text"
              value={selectedTeacher}
              onChange={(e) => setSelectedTeacher(e.target.value)}
              placeholder="Type faculty name (e.g. Tanveer Hasan)..."
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E040D]/20 focus:border-[#8E040D]"
            />
          </div>
        </div>

        {/* Quick Teacher Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase shrink-0">Quick Picks:</span>
          {availableTeachers.slice(0, 8).map((name) => (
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

      {/* Results */}
      {!selectedTeacher ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-2">
          <UserCheck className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700">Please select or type a faculty name</h3>
          <p className="text-xs text-slate-500">Their assigned invigilation slots and rooms will appear here.</p>
        </div>
      ) : teacherExams.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-2">
          <UserCheck className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700">No invigilation duties found for "{selectedTeacher}"</h3>
          <p className="text-xs text-slate-500">Check the spelling or pick from the list above.</p>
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
            {teacherExams.map((slot, idx) => {
              const isPrimary = slot.invigilator.toLowerCase().includes(selectedTeacher.toLowerCase());
              return (
                <div
                  key={slot.id || slot._id || idx}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {slot.dayNumber} • {slot.examDateStr || slot.examDate}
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
  );
};

