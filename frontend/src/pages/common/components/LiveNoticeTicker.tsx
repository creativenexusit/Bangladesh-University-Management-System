import React from 'react';
import { Radio } from 'lucide-react';

interface LiveNoticeTickerProps {
  onViewAllNotices: () => void;
}

export const LiveNoticeTicker: React.FC<LiveNoticeTickerProps> = ({ onViewAllNotices }) => {
  return (
    <div className="bg-white border border-slate-200 rounded p-3 flex items-center gap-3">
      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#990000] text-xs font-bold whitespace-nowrap">
        <Radio className="w-3.5 h-3.5 text-[#990000]" />
        <span>LIVE NOTICE</span>
      </div>
      <p className="text-xs text-slate-700 truncate font-medium">
        Spring 2026 Final Semester Examination schedule published. All students are advised to verify Admit Card clearance.
      </p>
      <button
        onClick={onViewAllNotices}
        className="text-xs text-[#990000] font-semibold hover:underline whitespace-nowrap ml-auto"
      >
        All Notices &rarr;
      </button>
    </div>
  );
};
