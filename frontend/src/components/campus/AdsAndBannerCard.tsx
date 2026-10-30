import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CampusRole, ROLE_THEMES } from './CampusTypes';
import buChampionBanner from '../../assets/bu_champion_banner.jpg';

interface AdsAndBannerCardProps {
  role: CampusRole;
  onClickAction: () => void;
}

export const AdsAndBannerCard: React.FC<AdsAndBannerCardProps> = ({ role, onClickAction }) => {
  const theme = ROLE_THEMES[role];

  return (
    <div
      onClick={onClickAction}
      className="w-full h-40 sm:h-44 md:h-48 rounded overflow-hidden relative border border-slate-200 transition-colors cursor-pointer group select-none"
    >
      {/* 1. Real Campus Cricket Champion Image */}
      <img
        src={buChampionBanner}
        alt="Clemon Uni Campus Cricket Champions"
        className="absolute inset-0 w-full h-full object-cover object-[center_35%] transition-transform duration-700 ease-out"
        loading="eager"
      />

      {/* 2. Soft Gradient Overlay to highlight image while keeping text clear */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

      {/* 3. Title & Visit Button Layer */}
      <div className="absolute inset-0 p-4 sm:p-5 flex items-end justify-between gap-3 z-10">
        <div className="flex-1">
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight leading-snug">
            ক্যাম্পাস লাইফ — ক্রিকেট চ্যাম্পিয়ন ২০২৪
          </h3>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-white bg-white/20 hover:bg-white/30 backdrop-blur-md px-3 py-1 rounded border border-white/30 transition-colors shrink-0">
          <span>Visit</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
};

export default AdsAndBannerCard;
