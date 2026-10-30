import React from 'react';
import { StatMetricCard } from '../../../components/reusable/StatMetricCard';
import { Users, CheckCircle, Calendar, RefreshCw } from 'lucide-react';
import { DepartmentInfo } from './DepartmentSwitcher';

interface DepartmentStatsGridProps {
  dept: DepartmentInfo;
}

export const DepartmentStatsGrid: React.FC<DepartmentStatsGridProps> = ({ dept }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <StatMetricCard
        label="Active Batches"
        value={`${dept.batches} Batches`}
        variant="red"
        icon={<Users className="w-5 h-5 text-red-600" />}
      />
      <StatMetricCard
        label="Faculty Members"
        value={`${dept.facultyCount} Teachers`}
        variant="blue"
        icon={<Users className="w-5 h-5 text-slate-700" />}
      />
      <StatMetricCard
        label="Routine Matrix"
        value="Published"
        variant="emerald"
        icon={<Calendar className="w-5 h-5 text-emerald-600" />}
      />
      <StatMetricCard
        label="Room Conflicts"
        value="0 Conflicts"
        variant="emerald"
        icon={<CheckCircle className="w-5 h-5 text-emerald-600" />}
      />
    </div>
  );
};
