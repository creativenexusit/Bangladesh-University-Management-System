import React from 'react';
import { StatMetricCard } from '../../../components/reusable/StatMetricCard';
import { CheckCircle2, Clock, Award, BookOpen } from 'lucide-react';

interface StudentStatsGridProps {
  attendancePercentage?: string;
  classesToday?: number;
  currentSemester?: string;
  enrolledCourses?: number;
}

export const StudentStatsGrid: React.FC<StudentStatsGridProps> = ({
  attendancePercentage = '88.2%',
  classesToday = 3,
  currentSemester = '4th Semester',
  enrolledCourses = 5,
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <StatMetricCard
        label="Overall Attendance"
        value={attendancePercentage}
        variant="emerald"
        icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
      />
      <StatMetricCard
        label="Classes Today"
        value={`${classesToday} Classes`}
        variant="red"
        icon={<Clock className="w-5 h-5 text-red-600" />}
      />
      <StatMetricCard
        label="Academic Standing"
        value={currentSemester}
        variant="rose"
        icon={<Award className="w-5 h-5 text-red-700" />}
      />
      <StatMetricCard
        label="Enrolled Courses"
        value={`${enrolledCourses} Courses`}
        variant="blue"
        icon={<BookOpen className="w-5 h-5 text-slate-700" />}
      />
    </div>
  );
};
