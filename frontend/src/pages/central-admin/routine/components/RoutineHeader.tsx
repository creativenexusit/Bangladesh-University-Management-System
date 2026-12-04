import React from 'react';
import {
  Calendar,
  Edit3,
  ChevronLeft,
  GraduationCap,
  Users,
  Plus,
  Printer,
  Download,
  Trash2,
} from 'lucide-react';
import { RoutineViewMode } from '../types';

interface RoutineHeaderProps {
  activeView: RoutineViewMode;
  setActiveView: (view: RoutineViewMode) => void;
  activeSemester: string;
  onOpenSemesterModal: () => void;
  selectedBatch: string;
  selectedTeacherId: string;
  allBatches: string[];
  allTeachersCount: number;
  onOpenAddClass: () => void;
  onExportCSV: () => void;
  onPrint: () => void;
  onClearAll: () => void;
  totalClassesCount: number;
}

export const RoutineHeader: React.FC<RoutineHeaderProps> = ({
  activeView,
  setActiveView,
  activeSemester,
  onOpenSemesterModal,
  selectedBatch,
  selectedTeacherId,
  allBatches,
  onOpenAddClass,
  onExportCSV,
  onPrint,
  onClearAll,
  totalClassesCount,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg p-3 sm:p-4 shadow-2xs print:hidden">
      <div className="flex items-center gap-2.5 flex-wrap">
        <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-[#990000]" />
          <span>
            {activeView === 'master' && 'Class Routine'}
            {activeView === 'batch' && `Batch ${selectedBatch} Routine`}
            {activeView === 'teacher' && `Teacher Routine • ${selectedTeacherId || 'Faculty'}`}
          </span>
        </h1>

        {/* Interactive Semester Pill & Quick Editor */}
        <button
          type="button"
          onClick={onOpenSemesterModal}
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-50 text-[#990000] border border-red-200 hover:bg-red-100 transition-all cursor-pointer shadow-2xs"
          title="Click to edit or switch Semester (Fall, Summer, Spring, Winter)"
        >
          <span>{activeSemester}</span>
          <Edit3 className="w-3 h-3 text-[#990000]" />
        </button>
      </div>

      {/* Action Controls - Short & Compact */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {activeView !== 'master' ? (
          <button
            onClick={() => setActiveView('master')}
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold shadow-2xs transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Master Sheet</span>
          </button>
        ) : (
          <>
            {/* Batch Routine */}
            <button
              onClick={() => {
                setActiveView('batch');
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 rounded text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              title="View Batch Routine"
            >
              <GraduationCap className="w-3.5 h-3.5 text-[#990000]" />
              <span>Batch</span>
            </button>

            {/* Teacher Routine */}
            <button
              onClick={() => {
                setActiveView('teacher');
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 rounded text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              title="View Teacher Routine"
            >
              <Users className="w-3.5 h-3.5 text-[#990000]" />
              <span>Teacher</span>
            </button>

            {/* Add Class */}
            <button
              onClick={onOpenAddClass}
              className="flex items-center gap-1 px-3 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Class</span>
            </button>

            {/* Print */}
            <button
              onClick={onPrint}
              className="flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              title="Print Routine"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            {/* Export CSV */}
            <button
              onClick={onExportCSV}
              className="flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              title="Export CSV"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span>CSV</span>
            </button>

            {/* Clear All Routines button (only if there are classes) */}
            {totalClassesCount > 0 && (
              <button
                onClick={onClearAll}
                className="flex items-center gap-1 px-2 py-1.5 border border-slate-300 hover:bg-red-50 hover:text-red-600 text-slate-500 rounded text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                title="Clear all routine items"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

