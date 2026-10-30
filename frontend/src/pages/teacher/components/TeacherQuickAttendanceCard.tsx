import React from 'react';
import { Clock } from 'lucide-react';

interface TeacherQuickAttendanceCardProps {
  onLaunchAttendance: () => void;
  courseTitle?: string;
  courseCode?: string;
  batch?: string;
  timeSlot?: string;
  room?: string;
  studentCount?: number;
}

export const TeacherQuickAttendanceCard: React.FC<TeacherQuickAttendanceCardProps> = ({
  onLaunchAttendance,
  courseTitle = 'Structured Programming',
  courseCode = 'CSE101',
  batch = 'Batch 56 - Sec A',
  timeSlot = 'Today at 08:30 AM',
  room = 'Room-402',
  studentCount = 45,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="space-y-1">
        <span className="text-[11px] font-mono font-bold text-[#990000] uppercase tracking-wider px-2 py-0.5 rounded bg-red-50 border border-red-200 inline-block">
          Fast Offline-Ready Attendance Sheet
        </span>
        <h3 className="text-sm md:text-base font-bold text-slate-900">
          {courseCode}: {courseTitle} ({batch})
        </h3>
        <p className="text-xs text-slate-500">
          {timeSlot} • {room} • {studentCount} Students enrolled
        </p>
      </div>

      <button
        onClick={onLaunchAttendance}
        className="px-4 py-2 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors self-start sm:self-center"
      >
        <Clock className="w-4 h-4" />
        <span>Launch Attendance Sheet</span>
      </button>
    </div>
  );
};
