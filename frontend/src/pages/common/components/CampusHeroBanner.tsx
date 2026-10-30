import React from 'react';
import { Sparkles, Calendar, DoorOpen } from 'lucide-react';
import { BrandLogo } from '../../../components/common/BrandLogo';

interface CampusHeroBannerProps {
  onOpenRoutine: () => void;
  onOpenRooms: () => void;
}

export const CampusHeroBanner: React.FC<CampusHeroBannerProps> = ({
  onOpenRoutine,
  onOpenRooms,
}) => {
  return (
    <div className="relative overflow-hidden rounded bg-white border border-slate-200 p-6 md:p-8 border-l-4 border-l-[#990000]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-red-50 border border-red-200 text-[#990000] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#990000]" />
            <span>Official University Academic Information Portal</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
            Welcome to <span className="text-[#990000]">DailyCampus</span>
          </h1>
          <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
            Unified smart academic operating system for Bangladesh University. Seamlessly connect students, faculty, department coordinators, and university administration with real-time class routines and offline-first classroom tools.
          </p>

          <div className="pt-2 flex items-center gap-2.5 flex-wrap">
            <button
              onClick={onOpenRoutine}
              className="px-4 py-2 bg-[#990000] hover:bg-[#7a0000] text-white font-semibold rounded text-xs flex items-center gap-2 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span>Check Public Routine</span>
            </button>
            <button
              onClick={onOpenRooms}
              className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold rounded text-xs flex items-center gap-2 transition-colors"
            >
              <DoorOpen className="w-4 h-4 text-slate-600" />
              <span>Find Free Rooms</span>
            </button>
          </div>
        </div>

        {/* Logo Display */}
        <div className="flex-shrink-0 self-center md:self-auto">
          <div className="w-24 h-24 md:w-32 md:h-32 rounded bg-white border border-slate-200 p-2 flex items-center justify-center">
            <BrandLogo className="w-full h-full object-contain" alt="Bangladesh University Official Crest" />
          </div>
        </div>
      </div>
    </div>
  );
};
