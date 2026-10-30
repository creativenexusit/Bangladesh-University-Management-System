import React from 'react';
import { StatMetricCard } from '../../../components/reusable/StatMetricCard';
import { BookOpen, Zap, Users, CheckCircle } from 'lucide-react';

interface TeacherStatsGridProps {
  assignedClasses?: string;
  syncQueueCount?: number;
  totalStudents?: number;
  attendanceStatus?: string;
}

export const TeacherStatsGrid: React.FC<TeacherStatsGridProps> = ({
  assignedClasses = '4 Slots/Wk',
  syncQueueCount = 0,
  totalStudents = 148,
  attendanceStatus = 'Up to Date',
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <StatMetricCard
        label="Assigned Classes"
        value={assignedClasses}
        variant="red"
        icon={<BookOpen className="w-5 h-5 text-red-600" />}
      />
      <StatMetricCard
        label="Offline Sync Queue"
        value={syncQueueCount === 0 ? 'Synced (0)' : `Pending (${syncQueueCount})`}
        variant="emerald"
        icon={<Zap className="w-5 h-5 text-emerald-600" />}
      />
      <StatMetricCard
        label="Total Students"
        value={`${totalStudents} Active`}
        variant="blue"
        icon={<Users className="w-5 h-5 text-slate-700" />}
      />
      <StatMetricCard
        label="Attendance Status"
        value={attendanceStatus}
        variant="emerald"
        icon={<CheckCircle className="w-5 h-5 text-emerald-600" />}
      />
    </div>
  );
};
