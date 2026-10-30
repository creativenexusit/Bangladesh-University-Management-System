import React from 'react';
import { BrandLogo } from '../../../components/common/BrandLogo';
import { DepartmentInfo } from './DepartmentSwitcher';

interface DepartmentHeaderProps {
  dept: DepartmentInfo;
}

export const DepartmentHeader: React.FC<DepartmentHeaderProps> = ({ dept }) => {
  return (
    <div className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-4 rounded">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold text-[#990000] tracking-wider uppercase font-mono mb-0.5">
            ACADEMIC DEPARTMENT HEAD & COORDINATOR • {dept.shortName}
          </div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
              {dept.headName}
            </h1>
            <span className="text-xs text-slate-500 font-medium">
              • {dept.headDesignation}
            </span>
          </div>
        </div>

        <div className="w-10 h-10 rounded bg-white border border-slate-200 p-1 flex items-center justify-center flex-shrink-0">
          <BrandLogo className="w-full h-full object-contain" />
        </div>
      </div>
    </div>
  );
};

export default DepartmentHeader;
