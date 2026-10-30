import React from 'react';
import { BrandLogo } from '../../../components/common/BrandLogo';
import { RefreshCw } from 'lucide-react';

interface StudentHeaderProps {
  studentName?: string;
  studentId?: string;
  currentBatch?: string;
  currentSection?: string;
  admissionBatch?: string;
  departmentName?: string;
}

export const StudentHeader: React.FC<StudentHeaderProps> = ({
  studentName = 'Student',
  studentId = '20230104056',
  currentBatch = '56',
  currentSection = 'A',
  admissionBatch = '56',
  departmentName = 'Computer Science & Engineering',
}) => {
  const isBatchShifted = currentBatch && admissionBatch && currentBatch !== admissionBatch;

  return (
    <div className="bg-white border border-slate-200 p-5 rounded-md border-l-4 border-l-[#990000]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-[#990000] font-bold tracking-wider px-2 py-0.5 rounded bg-red-50 border border-red-200">
              BATCH {currentBatch} • SECTION {currentSection}
            </span>
            <span className="text-xs font-mono text-slate-500">
              ID: {studentId}
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 mt-1.5">
            Welcome back, {studentName}!
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Department of {departmentName} • Spring 2026 Semester
          </p>
        </div>

        <div className="w-12 h-12 rounded bg-white border border-slate-200 p-2 flex items-center justify-center flex-shrink-0">
          <BrandLogo className="w-full h-full object-contain" />
        </div>
      </div>

      {isBatchShifted && (
        <div className="mt-3 p-2.5 bg-red-50 rounded border border-red-200 text-xs text-[#990000] flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-[#990000]" />
          <span>
            Credit Repeat / Re-admitted: Current Active Batch <strong>{currentBatch}</strong> (Original Admission: Batch {admissionBatch})
          </span>
        </div>
      )}
    </div>
  );
};
