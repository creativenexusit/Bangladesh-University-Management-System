import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HeartPulse,
  Users,
  Briefcase,
  Home,
  GraduationCap,
  UserCheck,
} from 'lucide-react';
import { CampusRole } from './CampusTypes';

interface CoCurricularSectionProps {
  role: CampusRole;
  onSelectActivity?: (activityId: string) => void;
}

interface FacilityCardItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  route: string;
}

export const CoCurricularSection: React.FC<CoCurricularSectionProps> = ({ onSelectActivity }) => {
  const navigate = useNavigate();

  // 6 Essential Campus Facilities (3 per row on both mobile & desktop)
  const facilities: FacilityCardItem[] = [
    {
      id: 'blood',
      title: 'Blood',
      icon: HeartPulse,
      route: '/blood',
    },
    {
      id: 'clubs',
      title: 'Club',
      icon: Users,
      route: '/clubs',
    },
    {
      id: 'jobs',
      title: 'Jobs',
      icon: Briefcase,
      route: '/jobs',
    },
    {
      id: 'hostel',
      title: 'Hostel',
      icon: Home,
      route: '/hostel',
    },
    {
      id: 'alumni',
      title: 'Alumni',
      icon: GraduationCap,
      route: '/alumni',
    },
    {
      id: 'faculty',
      title: 'Faculty',
      icon: UserCheck,
      route: '/faculty',
    },
  ];

  const handleCardClick = (item: FacilityCardItem) => {
    if (onSelectActivity) {
      onSelectActivity(item.id);
    } else {
      navigate(item.route);
    }
  };

  return (
    <div className="w-full space-y-2.5">
      {/* Section Header */}
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
          Campus Facilities
        </h2>
        <span className="text-[11px] font-medium text-slate-500">University Resources</span>
      </div>

      {/* Grid of 6 Cards (2 Rows of 3) */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
        {facilities.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => handleCardClick(item)}
              className="group flex flex-col items-center justify-center p-3.5 sm:p-5 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-[#990000] hover:shadow-sm transition-all duration-200 text-center aspect-[1/1] cursor-pointer"
            >
              <div className="flex flex-col items-center justify-center transition-transform duration-200 group-hover:scale-105">
                <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-[#990000] stroke-[1.35] mb-1.5" />
                <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#990000] transition-colors leading-tight line-clamp-1">
                  {item.title}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CoCurricularSection;
