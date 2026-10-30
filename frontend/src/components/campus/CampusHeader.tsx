import React, { useState } from 'react';
import { Search, User, ShieldCheck, ChevronRight, Award, Bell } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { CampusRole, ROLE_THEMES } from './CampusTypes';

interface CampusHeaderProps {
  role: CampusRole;
  onOpenSearch: () => void;
  onOpenProfile: () => void;
  onOpenRoleSwitch?: () => void;
}

export const CampusHeader: React.FC<CampusHeaderProps> = ({
  role,
  onOpenSearch,
  onOpenProfile,
  onOpenRoleSwitch,
}) => {
  const theme = ROLE_THEMES[role];
  const [isPillRevealed, setIsPillRevealed] = useState(false);
  const [studentInfo, setStudentInfo] = useState(() => {
    try {
      const saved = localStorage.getItem('dailycampus_user_profile');
      if (saved) return JSON.parse(saved);
    } catch {}
    return { name: 'Nazmul Hasan', id: '20230104056' };
  });

  React.useEffect(() => {
    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem('dailycampus_user_profile');
        if (saved) setStudentInfo(JSON.parse(saved));
      } catch {}
    };
    window.addEventListener('campus_profile_updated', handleUpdate);
    return () => window.removeEventListener('campus_profile_updated', handleUpdate);
  }, []);

  // Role personalized labels
  const roleUserData = {
    student: {
      name: studentInfo.name || 'Nazmul Hasan',
      pillDefault: 'ডিজিটাল আইডি ও উপস্থিতি দেখুন',
      pillRevealed: `ID: ${studentInfo.id || '20230104056'} • উপস্থিতি: ৮৮%`,
    },
    teacher: {
      name: 'Prof. Rafiqul Islam',
      pillDefault: 'টিচিং শিডিউল ও স্ট্যাটাস দেখুন',
      pillRevealed: 'FAC-CSE-012 • ৪টি স্লট/সপ্তাহ',
    },
    coordinator: {
      name: 'Dr. Shahinur Rahman',
      pillDefault: 'সেমিস্টার ক্লিয়ারেন্স ও রুটিন দেখুন',
      pillRevealed: 'CSE Dept • Bi-Semester Active',
    },
    admin: {
      name: 'Central Campus Controller',
      pillDefault: 'সেন্ট্রাল ক্যাম্পাস স্ট্যাটাস দেখুন',
      pillRevealed: '৬টি ডিপার্টমেন্ট • ৮টি রানিং বাস',
    },
  };

  const curr = roleUserData[role];

  return (
    <div className="w-full bg-white border-l-4 border-l-[#990000] border border-slate-200 text-slate-900 rounded p-4 transition-colors relative overflow-hidden">
      <div className="flex items-center justify-between gap-3 relative z-10">
        {/* Left: User Avatar & Info */}
        <div className="flex items-center gap-3">
          <div
            onClick={onOpenProfile}
            className="relative w-11 h-11 rounded bg-red-50 border border-red-200 p-0.5 flex items-center justify-center cursor-pointer hover:border-[#990000] transition-colors"
          >
            <div className="w-full h-full rounded bg-white text-[#990000] flex items-center justify-center font-bold text-sm">
              {curr.name.charAt(0)}
            </div>
            {/* Role indicator mini badge */}
            <span
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded bg-[#990000] text-white flex items-center justify-center text-[9px]"
              title={theme.roleTitle}
            >
              <ShieldCheck className="w-2.5 h-2.5" />
            </span>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight leading-tight">
                {curr.name}
              </h1>
            </div>

            {/* Tap to reveal status */}
            <button
              onClick={() => setIsPillRevealed(!isPillRevealed)}
              className="mt-1 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-800 rounded text-[11px] font-bold flex items-center gap-1.5 transition-colors border border-slate-200 group"
            >
              <span className={`w-2 h-2 rounded-full ${isPillRevealed ? 'bg-emerald-500' : 'bg-[#990000]'}`} />
              <span className="font-sans text-[11px]">
                {isPillRevealed ? curr.pillRevealed : curr.pillDefault}
              </span>
              <ChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Right: Search & Role Switcher */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenSearch}
            className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200"
            aria-label="Search"
            title="Search campus"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenRoleSwitch}
            className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200"
            aria-label="Switch Role Preview"
            title="Switch Role Preview (4 Frames)"
          >
            <Award className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CampusHeader;
