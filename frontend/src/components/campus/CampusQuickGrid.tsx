import React from 'react';
import {
  Calendar,
  BookOpen,
  Bus,
  Globe,
  Building2,
  Shield,
  GraduationCap,
} from 'lucide-react';
import { CampusRole } from './CampusTypes';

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

interface AcademicCardItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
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
  const isTeacher = role === 'teacher';

  const items: AcademicCardItem[] = [
    {
      id: 'routine',
      label: 'Routine',
      icon: Calendar,
      onClick: onOpenRoutine,
    },
    {
      id: 'exam',
      label: 'Exam',
      icon: BookOpen,
      onClick: onOpenExamRoutine,
    },
    {
      id: 'bus',
      label: 'Bus',
      icon: Bus,
      onClick: onOpenBusSchedule,
    },
    isTeacher
      ? {
          id: 'my-course',
          label: 'My Course',
          icon: GraduationCap,
          onClick: onOpenCourses || onOpenOnlinePortal,
        }
      : {
          id: 'portal',
          label: 'Portal',
          icon: Globe,
          onClick: onOpenOnlinePortal,
        },
    {
      id: 'department',
      label: 'Department',
      icon: Building2,
      onClick: onOpenDepartment,
    },
    {
      id: 'administration',
      label: 'Administration',
      icon: Shield,
      onClick: onOpenAdmin,
    },
  ];

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
          Academic
        </h2>
        <span className="text-[11px] font-medium text-slate-500">
          {isTeacher ? 'Faculty Quick Access' : 'Student Quick Access'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={item.onClick}
              className="group flex flex-col items-center justify-center p-3.5 sm:p-5 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-[#990000] hover:shadow-sm transition-all duration-200 text-center aspect-[1/1] cursor-pointer"
            >
              <div className="flex flex-col items-center justify-center transition-transform duration-200 group-hover:scale-105">
                <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-[#990000] stroke-[1.35] mb-1.5" />
                <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#990000] transition-colors leading-tight line-clamp-1">
                  {item.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CampusQuickGrid;
