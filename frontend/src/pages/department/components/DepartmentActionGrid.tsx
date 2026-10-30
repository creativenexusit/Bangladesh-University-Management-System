import { FileSpreadsheet, Users, Layers, RefreshCw, DoorOpen } from 'lucide-react';

interface DepartmentActionGridProps {
  onNavigateTab: (tabId: string) => void;
}

export const DepartmentActionGrid: React.FC<DepartmentActionGridProps> = ({ onNavigateTab }) => {
  return (
    <div>
      <h3 className="text-xs font-bold text-slate-800 uppercase font-mono tracking-wider mb-2">
        Coordinator Modules
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <button
          onClick={() => onNavigateTab('spreadsheet')}
          className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded flex flex-col items-center justify-center text-center gap-2 transition-colors cursor-pointer"
        >
          <div className="w-8 h-8 rounded bg-red-50 text-[#990000] flex items-center justify-center">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-slate-900 block">
            Routine Matrix
          </span>
        </button>

        <button
          onClick={() => onNavigateTab('faculty')}
          className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded flex flex-col items-center justify-center text-center gap-2 transition-colors cursor-pointer"
        >
          <div className="w-8 h-8 rounded bg-red-50 text-[#990000] flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-slate-900 block">
            Teachers & Faculty
          </span>
        </button>

        <button
          onClick={() => onNavigateTab('rooms')}
          className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded flex flex-col items-center justify-center text-center gap-2 transition-colors cursor-pointer"
        >
          <div className="w-8 h-8 rounded bg-red-50 text-[#990000] flex items-center justify-center">
            <DoorOpen className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-slate-900 block">
            Allocated Rooms
          </span>
        </button>

        <button
          onClick={() => onNavigateTab('academics')}
          className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded flex flex-col items-center justify-center text-center gap-2 transition-colors cursor-pointer"
        >
          <div className="w-8 h-8 rounded bg-red-50 text-[#990000] flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-slate-900 block">
            Student Roster
          </span>
        </button>

        <button
          onClick={() => onNavigateTab('curriculum')}
          className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded flex flex-col items-center justify-center text-center gap-2 transition-colors cursor-pointer"
        >
          <div className="w-8 h-8 rounded bg-red-50 text-[#990000] flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-slate-900 block">
            Curriculum
          </span>
        </button>

        <button
          onClick={() => onNavigateTab('clearance')}
          className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded flex flex-col items-center justify-center text-center gap-2 transition-colors cursor-pointer"
        >
          <div className="w-8 h-8 rounded bg-slate-100 text-slate-700 flex items-center justify-center">
            <RefreshCw className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-slate-900 block">
            Semester Reset
          </span>
        </button>
      </div>
    </div>
  );
};
