import React from 'react';
import { BrandLogo } from '../../../components/common/BrandLogo';

interface CentralAdminHeaderProps {
  adminName?: string;
  designation?: string;
}

export const CentralAdminHeader: React.FC<CentralAdminHeaderProps> = ({
  adminName = 'Central Super Admin',
  designation = 'University System Administrator',
}) => {
  return (
    <div className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-4 rounded">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold text-[#990000] tracking-wider uppercase font-mono mb-0.5">
            CENTRAL ADMINISTRATION & GOVERNANCE
          </div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
              {adminName}
            </h1>
            <span className="text-xs text-slate-500 font-medium">
              • {designation}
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

export default CentralAdminHeader;
