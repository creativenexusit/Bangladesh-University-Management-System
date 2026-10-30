import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Users,
  ShieldCheck,
  BookOpen,
  ArrowRight,
  School,
} from 'lucide-react';

export const PortalCardsGrid: React.FC = () => {
  const navigate = useNavigate();

  const quickPortals = [
    {
      title: 'Student Portal',
      desc: 'View personal class routine, attendance record, digital admit card, and semester syllabus.',
      icon: GraduationCap,
      path: '/student',
      badge: 'Students & CRs',
      color: 'bg-red-50 text-red-600 border-red-100',
      borderHover: 'hover:border-red-300',
      accent: 'text-red-700',
    },
    {
      title: 'Teacher / Faculty',
      desc: 'Manage assigned lectures, record classroom attendance offline, and check course plans.',
      icon: Users,
      path: '/teacher',
      badge: 'Faculty Members',
      color: 'bg-slate-100 text-slate-800 border-slate-200',
      borderHover: 'hover:border-slate-400',
      accent: 'text-slate-800',
    },
    {
      title: 'Dept Head & Coordinator',
      desc: 'Spreadsheet routine planner, student rosters, batch promotion & department-wise management.',
      icon: BookOpen,
      path: '/deptment/cse',
      badge: 'Dept Heads & Staff',
      color: 'bg-red-50 text-red-800 border-red-200',
      borderHover: 'hover:border-red-400',
      accent: 'text-red-800',
    },
    {
      title: 'Central Administration',
      desc: 'University-wide management, campus room inventory, system audit logs, and global services.',
      icon: ShieldCheck,
      path: '/admin',
      badge: 'Super Admin',
      color: 'bg-slate-100 text-slate-900 border-slate-200',
      borderHover: 'hover:border-slate-400',
      accent: 'text-slate-900',
    },
  ];

  return (
    <div>
      <div className="mb-3.5">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <School className="w-5 h-5 text-[#990000]" />
          Dedicated Campus Portals
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {quickPortals.map(portal => {
          const Icon = portal.icon;
          return (
            <div
              key={portal.title}
              onClick={() => navigate(portal.path)}
              className="cursor-pointer group relative bg-white border border-slate-200 hover:border-[#990000] rounded p-4 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <div className={`w-9 h-9 rounded border flex items-center justify-center ${portal.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    {portal.badge}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors">
                  {portal.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {portal.desc}
                </p>
              </div>

              <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#990000]">
                <span>Access Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
