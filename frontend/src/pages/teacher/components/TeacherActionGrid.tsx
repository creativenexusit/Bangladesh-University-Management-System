import React from 'react';
import { Calendar, Clock, BookOpen } from 'lucide-react';

interface TeacherActionGridProps {
  onNavigateTab: (tabId: string) => void;
}

export const TeacherActionGrid: React.FC<TeacherActionGridProps> = ({ onNavigateTab }) => {
  return (
    <div>
      <h3 className="text-xs font-bold text-slate-700 uppercase font-mono tracking-wider mb-2.5">
        Faculty Tools & Actions
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={() => onNavigateTab('schedule')}
          className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#990000] rounded flex items-center gap-3 transition-colors text-left group"
        >
          <div className="w-9 h-9 rounded bg-red-50 border border-red-200 flex items-center justify-center text-[#990000] flex-shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-900 group-hover:text-[#990000] transition-colors block">
              Lecture Routine
            </span>
            <span className="text-[11px] text-slate-500">Weekly class slots</span>
          </div>
        </button>

        <button
          onClick={() => onNavigateTab('attendance')}
          className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#990000] rounded flex items-center gap-3 transition-colors text-left group"
        >
          <div className="w-9 h-9 rounded bg-red-50 border border-red-200 flex items-center justify-center text-[#990000] flex-shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-900 group-hover:text-[#990000] transition-colors block">
              Classroom Attendance
            </span>
            <span className="text-[11px] text-slate-500">Offline PWA sync</span>
          </div>
        </button>

        <button
          onClick={() => onNavigateTab('curriculum')}
          className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#990000] rounded flex items-center gap-3 transition-colors text-left group"
        >
          <div className="w-9 h-9 rounded bg-red-50 border border-red-200 flex items-center justify-center text-[#990000] flex-shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-900 group-hover:text-[#990000] transition-colors block">
              Course Syllabus
            </span>
            <span className="text-[11px] text-slate-500">Curriculum credits</span>
          </div>
        </button>
      </div>
    </div>
  );
};
