import React from 'react';
import { StatMetricCard } from '../../../components/reusable/StatMetricCard';
import { Users, UserCheck, Building, CheckCircle } from 'lucide-react';

interface CentralStatsGridProps {
  studentsCount?: string;
  facultyCount?: string;
  departmentsCount?: string;
  conflictsCount?: string;
}

export const CentralStatsGrid: React.FC<CentralStatsGridProps> = ({
  studentsCount = '1,430',
  facultyCount = '55',
  departmentsCount = '5',
  conflictsCount = '0',
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <StatMetricCard
        label="Registered Students"
        value={studentsCount}
        variant="blue"
        icon={<Users className="w-5 h-5 text-slate-700" />}
      />
      <StatMetricCard
        label="Faculty Staff"
        value={facultyCount}
        variant="emerald"
        icon={<UserCheck className="w-5 h-5 text-emerald-600" />}
      />
      <StatMetricCard
        label="Active Departments"
        value={departmentsCount}
        variant="red"
        icon={<Building className="w-5 h-5 text-red-600" />}
      />
      <StatMetricCard
        label="Routine Conflicts"
        value={conflictsCount}
        variant="emerald"
        icon={<CheckCircle className="w-5 h-5 text-emerald-600" />}
      />
    </div>
  );
};
