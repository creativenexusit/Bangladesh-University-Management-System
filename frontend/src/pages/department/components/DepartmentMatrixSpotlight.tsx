import React from 'react';
import { FileSpreadsheet } from 'lucide-react';

interface DepartmentMatrixSpotlightProps {
  onOpenMatrix: () => void;
  deptShortName: string;
}

export const DepartmentMatrixSpotlight: React.FC<DepartmentMatrixSpotlightProps> = ({
  onOpenMatrix,
  deptShortName,
}) => {
  return (
    <div className="bg-white border border-slate-200 border-l-4 border-l-[#990000] rounded p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-mono font-bold text-[#990000] uppercase tracking-wider px-1.5 py-0.2 rounded bg-red-50 border border-red-200">
            Routine Matrix ({deptShortName})
          </span>
        </div>
        <h3 className="text-sm font-bold text-slate-900">
          Routine Matrix & Batch Schedule Planner
        </h3>
      </div>

      <button
        onClick={onOpenMatrix}
        className="px-3.5 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors self-start sm:self-center"
      >
        <FileSpreadsheet className="w-4 h-4" />
        <span>Open Routine Matrix</span>
      </button>
    </div>
  );
};
