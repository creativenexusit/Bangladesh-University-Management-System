import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ShieldCheck,
  Utensils,
  HeartPulse,
  Trophy,
  MessageSquareQuote,
} from 'lucide-react';
import { CampusRole, ROLE_THEMES } from './CampusTypes';

interface CoCurricularSectionProps {
  role: CampusRole;
  onSelectActivity?: (activityId: string) => void;
}

interface FacilityCardItem {
  id: string;
  title: string;
  category: string;
  icon: React.ComponentType<{ className?: string }>;
  route: string;
}

export const CoCurricularSection: React.FC<CoCurricularSectionProps> = ({ role, onSelectActivity }) => {
  const navigate = useNavigate();
  const theme = ROLE_THEMES[role];

  // 6 Essential Campus Facilities (Common for everyone: Library, Security, Canteen, Blood, Sports, Debate)
  const facilities: FacilityCardItem[] = [
    {
      id: 'library',
      title: 'Library',
      category: 'Central Hub',
      icon: BookOpen,
      route: '/library',
    },
    {
      id: 'security',
      title: 'Security',
      category: 'Campus Safety',
      icon: ShieldCheck,
      route: '/security',
    },
    {
      id: 'canteen',
      title: 'Canteen',
      category: 'Cafeteria',
      icon: Utensils,
      route: '/canteen',
    },
    {
      id: 'blood',
      title: 'Blood Club',
      category: 'Emergency',
      icon: HeartPulse,
      route: '/blood',
    },
    {
      id: 'sports',
      title: 'Sports Club',
      category: 'Athletics',
      icon: Trophy,
      route: '/sports',
    },
    {
      id: 'debate',
      title: 'Debate Club',
      category: 'Public Speaking',
      icon: MessageSquareQuote,
      route: '/debate',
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
          Campus Facilities & Clubs
        </h2>
        <span className="text-[11px] font-medium text-slate-500">University Resources</span>
      </div>

      {/* Grid of 6 Cards (2 Rows of 3) with clean border and #990000 accents */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {facilities.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => handleCardClick(item)}
              className="group flex flex-col items-center justify-center p-3 sm:p-4 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-[#990000] hover:shadow-sm transition-all duration-200 text-center aspect-[1/1] cursor-pointer"
            >
              <div className="flex flex-col items-center justify-center transition-transform duration-200 group-hover:scale-105">
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#990000] stroke-[1.35] mb-1.5" />
                <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#990000] transition-colors leading-tight line-clamp-1">
                  {item.title}
                </span>
                <span className="text-[10px] sm:text-xs font-semibold text-slate-500 mt-0.5 line-clamp-1">
                  {item.category}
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
