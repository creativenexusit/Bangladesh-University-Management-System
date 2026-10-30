import React from 'react';
import { Calendar, BookOpen, Clock } from 'lucide-react';

interface StudentQuickActionsProps {
  onNavigateTab: (tabId: string) => void;
}

export const StudentQuickActions: React.FC<StudentQuickActionsProps> = ({ onNavigateTab }) => {
  return (
    <div>
      <h3 className="text-xs font-bold text-slate-700 uppercase font-mono tracking-wider mb-2.5">
        Student Quick Services
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={() => onNavigateTab('routine')}
          className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#990000] rounded-lg flex items-center gap-3 transition-colors text-left group cursor-pointer"
        >
          <div className="w-11 h-11 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-[#990000] flex-shrink-0 group-hover:scale-105 transition-transform">
            <Calendar className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-900 block group-hover:text-[#990000] transition-colors">
              Weekly Routine
            </span>
            <span className="text-[11px] text-slate-500">Class & Lab slots</span>
          </div>
        </button>

        <button
          onClick={() => onNavigateTab('attendance')}
          className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#990000] rounded-lg flex items-center gap-3 transition-colors text-left group cursor-pointer"
        >
          <div className="w-11 h-11 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-[#990000] flex-shrink-0 group-hover:scale-105 transition-transform">
            <Clock className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-900 block group-hover:text-[#990000] transition-colors">
              Attendance
            </span>
            <span className="text-[11px] text-slate-500">Record & history</span>
          </div>
        </button>

        <button
          onClick={() => onNavigateTab('curriculum')}
          className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#990000] rounded-lg flex items-center gap-3 transition-colors text-left group cursor-pointer"
        >
          <div className="w-11 h-11 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-[#990000] flex-shrink-0 group-hover:scale-105 transition-transform">
            <BookOpen className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-900 block group-hover:text-[#990000] transition-colors">
              Curriculum
            </span>
            <span className="text-[11px] text-slate-500">Syllabus & credits</span>
          </div>
        </button>
      </div>
    </div>
  );
};
