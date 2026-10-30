import React from 'react';
import { ArrowRight } from 'lucide-react';

interface StudentUpcomingClassCardProps {
  onViewRoutine: () => void;
  nextTime?: string;
  room?: string;
  courseCode?: string;
  courseTitle?: string;
  faculty?: string;
  building?: string;
}

export const StudentUpcomingClassCard: React.FC<StudentUpcomingClassCardProps> = ({
  onViewRoutine,
  nextTime = '08:30 AM',
  room = 'Room-402',
  courseCode = 'CSE101',
  courseTitle = 'Structured Programming Language',
  faculty = 'Prof. Rafiqul Islam',
  building = 'Academic Building A',
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold text-[#990000] uppercase tracking-wider px-2 py-0.5 rounded bg-red-50 border border-red-200">
            Next Upcoming Class ({nextTime})
          </span>
          <span className="text-xs text-slate-700 font-mono font-bold px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
            {room}
          </span>
        </div>
        <h3 className="text-sm md:text-base font-bold text-slate-900">
          {courseCode}: {courseTitle}
        </h3>
        <p className="text-xs text-slate-500">
          Faculty: {faculty} • {building}
        </p>
      </div>

      <button
        onClick={onViewRoutine}
        className="px-4 py-2 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors self-start sm:self-center"
      >
        <span>Full Routine</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
