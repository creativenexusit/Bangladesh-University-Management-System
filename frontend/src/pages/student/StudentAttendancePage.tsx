import React from 'react';
import { ClassroomAttendancePage } from '../operations';
import { Clock } from 'lucide-react';

export const StudentAttendancePage: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#990000]" />
          Attendance & Course Assessment
        </h2>
      </div>
      <div className="bg-white border border-slate-200 rounded p-4">
        <ClassroomAttendancePage />
      </div>
    </div>
  );
};

export default StudentAttendancePage;
