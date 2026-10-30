import React from 'react';
import { CentralAdminExamRoutinePage } from '../central-admin/CentralAdminExamRoutinePage';
import { Calendar } from 'lucide-react';

export const StudentExamRoutinePage: React.FC = () => {
  return (
    <div className="space-y-3">
      <div className="bg-white border border-slate-200 rounded p-4 shadow-2xs border-t-2 border-t-[#990000]">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#990000]" />
          <h1 className="text-base font-bold text-slate-900 tracking-tight">
            My Exam Routine & Schedule
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Official Midterm & Final Examination schedule, room allocations, and exam timetable.
        </p>
      </div>

      <CentralAdminExamRoutinePage />
    </div>
  );
};

export default StudentExamRoutinePage;
