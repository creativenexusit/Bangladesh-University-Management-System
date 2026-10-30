import React from 'react';
import { Clock, Info, School } from 'lucide-react';

export const CampusShiftSummary: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
      <div className="bg-white border border-slate-200 p-4 rounded space-y-1.5">
        <div className="flex items-center gap-2 text-[#990000] font-bold text-xs uppercase tracking-wider">
          <Clock className="w-4 h-4 text-[#990000]" />
          <span>Today's Shift Hours</span>
        </div>
        <p className="text-xs font-bold text-slate-900">Morning Shift: 08:30 AM - 01:00 PM</p>
        <p className="text-xs font-medium text-slate-600">Evening Shift: 01:30 PM - 06:00 PM</p>
        <div className="text-[11px] text-slate-500 pt-0.5">Academic Block A, Engineering Labs & Complex</div>
      </div>

      <div className="bg-white border border-slate-200 p-4 rounded space-y-1.5">
        <div className="flex items-center gap-2 text-slate-800 font-bold text-xs uppercase tracking-wider">
          <Info className="w-4 h-4 text-slate-700" />
          <span>Offline-Ready Synchronization</span>
        </div>
        <p className="text-xs font-bold text-slate-900">Local Browser Cache Active</p>
        <p className="text-[11px] text-slate-500">
          Attendance marks and routine updates stay saved locally and auto-sync immediately when connected.
        </p>
      </div>

      <div className="bg-white border border-slate-200 p-4 rounded space-y-1.5">
        <div className="flex items-center gap-2 text-[#990000] font-bold text-xs uppercase tracking-wider">
          <School className="w-4 h-4 text-[#990000]" />
          <span>Campus Helpline & Support</span>
        </div>
        <p className="text-xs font-bold text-slate-900">support@dailycampus.edu</p>
        <p className="text-[11px] text-slate-500">
          IT Support Desk: Ext 402 • Ground Floor Academic Block A
        </p>
      </div>
    </div>
  );
};
