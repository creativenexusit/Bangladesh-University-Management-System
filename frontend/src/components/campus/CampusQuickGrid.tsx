import React from 'react';
import {
  Calendar,
  Bus,
  Globe,
  Building2,
  Shield,
  FileCheck,
  BookOpen,
} from 'lucide-react';
import { CampusRole, ROLE_THEMES } from './CampusTypes';

interface CampusQuickGridProps {
  role: CampusRole;
  onOpenRoutine: () => void;
  onOpenExamRoutine: () => void;
  onOpenCourses?: () => void;
  onOpenBusSchedule: () => void;
  onOpenOnlinePortal: () => void;
  onOpenDepartment: () => void;
  onOpenAdmin: () => void;
}

export const CampusQuickGrid: React.FC<CampusQuickGridProps> = ({
  role,
  onOpenRoutine,
  onOpenExamRoutine,
  onOpenCourses,
  onOpenBusSchedule,
  onOpenOnlinePortal,
  onOpenDepartment,
  onOpenAdmin,
}) => {
  const theme = ROLE_THEMES[role];
  const isTeacher = role === 'teacher';

  // Card 1: My Routine for teacher, Class Routine for others
  const routineLabel = isTeacher ? 'My Routine' : 'Class Routine';

  // Card 2: My Courses for teacher, Exam Clearance for coordinator, Exam Routine for students
  const card2Label = isTeacher
    ? 'My Courses'
    : role === 'coordinator'
      ? 'Exam Clearance'
      : 'Exam Routine';

  const handleCard2Click = isTeacher && onOpenCourses ? onOpenCourses : onOpenExamRoutine;

  return (
    <div className="w-full">
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
        {/* Card 1: Class Routine / My Routine */}
        <button
          onClick={onOpenRoutine}
          className="group flex flex-col items-center justify-center p-3.5 sm:p-5 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-[#990000] hover:shadow-sm transition-all duration-200 text-center aspect-[1/1] cursor-pointer"
        >
          <div className="flex flex-col items-center justify-center transition-transform duration-200 group-hover:scale-105">
            <Calendar className="w-6 h-6 sm:w-7 sm:h-7 text-[#990000] stroke-[1.35] mb-1.5" />
            <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#990000] transition-colors leading-tight">
              {routineLabel}
            </span>
          </div>
        </button>

        {/* Card 2: My Courses (for teacher) / Exam Routine / Clearance */}
        <button
          onClick={handleCard2Click}
          className="group flex flex-col items-center justify-center p-3.5 sm:p-5 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-[#990000] hover:shadow-sm transition-all duration-200 text-center aspect-[1/1] cursor-pointer"
        >
          <div className="flex flex-col items-center justify-center transition-transform duration-200 group-hover:scale-105">
            {role === 'coordinator' ? (
              <FileCheck className="w-6 h-6 sm:w-7 sm:h-7 text-[#990000] stroke-[1.35] mb-1.5" />
            ) : (
              <BookOpen className="w-6 h-6 sm:w-7 sm:h-7 text-[#990000] stroke-[1.35] mb-1.5" />
            )}
            <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#990000] transition-colors leading-tight">
              {card2Label}
            </span>
          </div>
        </button>

        {/* Card 3: Bus */}
        <button
          onClick={onOpenBusSchedule}
          className="group flex flex-col items-center justify-center p-3.5 sm:p-5 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-[#990000] hover:shadow-sm transition-all duration-200 text-center aspect-[1/1] cursor-pointer"
        >
          <div className="flex flex-col items-center justify-center transition-transform duration-200 group-hover:scale-105">
            <Bus className="w-6 h-6 sm:w-7 sm:h-7 text-[#990000] stroke-[1.35] mb-1.5" />
            <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#990000] transition-colors leading-tight">
              Bus
            </span>
          </div>
        </button>

        {/* Card 4: Online Portal */}
        <button
          onClick={onOpenOnlinePortal}
          className="group flex flex-col items-center justify-center p-3.5 sm:p-5 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-[#990000] hover:shadow-sm transition-all duration-200 text-center aspect-[1/1] cursor-pointer"
        >
          <div className="flex flex-col items-center justify-center transition-transform duration-200 group-hover:scale-105">
            <Globe className="w-6 h-6 sm:w-7 sm:h-7 text-[#990000] stroke-[1.35] mb-1.5" />
            <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#990000] transition-colors leading-tight">
              Online Portal
            </span>
          </div>
        </button>

        {/* Card 5: Department */}
        <button
          onClick={onOpenDepartment}
          className="group flex flex-col items-center justify-center p-3.5 sm:p-5 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-[#990000] hover:shadow-sm transition-all duration-200 text-center aspect-[1/1] cursor-pointer"
        >
          <div className="flex flex-col items-center justify-center transition-transform duration-200 group-hover:scale-105">
            <Building2 className="w-6 h-6 sm:w-7 sm:h-7 text-[#990000] stroke-[1.35] mb-1.5" />
            <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#990000] transition-colors leading-tight">
              Department
            </span>
          </div>
        </button>

        {/* Card 6: Administration */}
        <button
          onClick={onOpenAdmin}
          className="group flex flex-col items-center justify-center p-3.5 sm:p-5 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-[#990000] hover:shadow-sm transition-all duration-200 text-center aspect-[1/1] cursor-pointer"
        >
          <div className="flex flex-col items-center justify-center transition-transform duration-200 group-hover:scale-105">
            <Shield className="w-6 h-6 sm:w-7 sm:h-7 text-[#990000] stroke-[1.35] mb-1.5" />
            <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#990000] transition-colors leading-tight">
              Administration
            </span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default CampusQuickGrid;
