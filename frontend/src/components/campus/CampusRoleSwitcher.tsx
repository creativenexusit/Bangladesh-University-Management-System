import React from 'react';
import { Check, X, ShieldCheck, GraduationCap, Users, UserCheck, Shield } from 'lucide-react';
import { CampusRole, ROLE_THEMES } from './CampusTypes';

interface CampusRoleSwitcherProps {
  isOpen: boolean;
  activeRole: CampusRole;
  onSelectRole: (role: CampusRole) => void;
  onClose: () => void;
}

export const CampusRoleSwitcher: React.FC<CampusRoleSwitcherProps> = ({
  isOpen,
  activeRole,
  onSelectRole,
  onClose,
}) => {
  if (!isOpen) return null;

  const rolesList: {
    id: CampusRole;
    frame: string;
    name: string;
    layoutType: string;
    colorName: string;
    icon: React.ComponentType<{ className?: string }>;
    description: string;
  }[] = [
    {
      id: 'student',
      frame: 'Frame 1',
      name: 'Student',
      layoutType: 'Phone View',
      colorName: 'Blue Branding',
      icon: GraduationCap,
      description: 'Phone-optimized class routine, exam routine, bus schedule, attendance %, admit card',
    },
    {
      id: 'teacher',
      frame: 'Frame 2',
      name: 'Teacher',
      layoutType: 'Dashboard & App Mode',
      colorName: 'Purple Branding',
      icon: Users,
      description: 'Desktop Dashboard (Sidebar + Header) or Mobile View: Routine, attendance sheet, marks entry',
    },
    {
      id: 'coordinator',
      frame: 'Frame 3',
      name: 'Dept Head',
      layoutType: 'Sidebar + Header',
      colorName: 'Green Dashboard',
      icon: UserCheck,
      description: 'Desktop/Web Dashboard with Sidebar & Header: Routine matrix, student roster, syllabus, clearance',
    },
    {
      id: 'admin',
      frame: 'Frame 4',
      name: 'Central Admin',
      layoutType: 'Sidebar + Header',
      colorName: 'Red Dashboard',
      icon: Shield,
      description: 'Desktop/Web Dashboard with Sidebar & Header: All departments, room allocations, system health, roles',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded max-w-md w-full p-5 border-t-4 border-t-[#990000]">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded bg-[#990000] text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Switch Role Dashboard</h3>
              <p className="text-[11px] text-slate-500">
                Live preview for all 4 role frames with university branding
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-3 space-y-2">
          {rolesList.map(item => {
            const isSelected = activeRole === item.id;
            const theme = ROLE_THEMES[item.id];
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectRole(item.id);
                  onClose();
                }}
                className={`w-full p-2.5 rounded border text-left flex items-start gap-3 transition-colors ${
                  isSelected
                    ? 'bg-red-50/50 border-[#990000]'
                    : 'bg-white hover:bg-slate-50 border-slate-200'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded flex items-center justify-center text-white flex-shrink-0 ${
                    item.id === 'student' || item.id === 'teacher' || item.id === 'coordinator' || item.id === 'admin'
                      ? 'bg-[#990000]'
                      : theme.bgPrimary
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span>{item.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">({item.frame})</span>
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${theme.badgeBg} ${theme.badgeText}`}
                      >
                        {item.layoutType}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                    {item.description}
                  </p>
                </div>

                {isSelected && (
                  <div
                    className="w-5 h-5 rounded bg-[#990000] text-white flex items-center justify-center flex-shrink-0 mt-0.5"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="pt-2 text-center">
          <p className="text-[11px] text-slate-400">
            Selected branding applies instantly to the mobile bottom bar, header & desktop navbar.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CampusRoleSwitcher;
