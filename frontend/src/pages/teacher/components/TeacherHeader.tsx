import React from 'react';
import { BrandLogo } from '../../../components/common/BrandLogo';

interface TeacherHeaderProps {
  teacherName?: string;
  designation?: string;
  facultyId?: string;
  departmentName?: string;
}

export const TeacherHeader: React.FC<TeacherHeaderProps> = ({
  teacherName = 'Prof. Rafiqul Islam',
  designation = 'Associate Professor',
  facultyId = 'FAC-CSE-012',
  departmentName = 'Computer Science & Engineering',
}) => {
  return (
    <div className="bg-white border border-slate-200 p-5 rounded-md border-l-4 border-l-[#990000]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-[#990000] font-bold tracking-wider px-2 py-0.5 rounded bg-red-50 border border-red-200">
              FACULTY PORTAL • {departmentName}
            </span>
            <span className="text-xs font-mono text-slate-500">
              ID: {facultyId}
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 mt-1.5">
            {teacherName}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {designation} • Department of {departmentName}
          </p>
        </div>

        <div className="w-12 h-12 rounded bg-white border border-slate-200 p-2 flex items-center justify-center flex-shrink-0">
          <BrandLogo className="w-full h-full object-contain" />
        </div>
      </div>
    </div>
  );
};
