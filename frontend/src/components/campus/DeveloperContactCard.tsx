import React from 'react';
import { ArrowUp, ExternalLink, Facebook, Globe, Linkedin } from 'lucide-react';
import nazmulPortrait from '../../assets/nazmul_hasan.jpg';

interface DeveloperContactCardProps {
  showBackToTop?: boolean;
  onBackToTop?: () => void;
}

export const DeveloperContactCard: React.FC<DeveloperContactCardProps> = ({
  showBackToTop = false,
  onBackToTop,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 shadow-xs hover:border-slate-300 transition-colors">
      {/* Left: Portrait + Name + BU Student + Bangla Message */}
      <div className="flex items-start sm:items-center gap-4 min-w-0">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-[#8E040D]/20 shadow-xs shrink-0 bg-slate-100">
          <img
            src={nazmulPortrait}
            alt="Nazmul Hasan — Founder, Creative Nexus IT"
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="space-y-1.5 min-w-0">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight leading-tight">
              Nazmul Hasan
            </h3>
            <p className="text-xs font-semibold text-[#8E040D] mt-0.5">
              Student, Dept. of CSE • BU
            </p>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
            আপনার নিজস্ব ওয়েবসাইট, মোবাইল অ্যাপ অথবা যেকোনো ডিজিটাল ও সোশ্যাল মিডিয়া সল্যুশন তৈরি করতে চাইলে যোগাযোগ করুন —{' '}
            <span className="font-bold text-slate-800">নাজমুল হাসান</span>।
          </p>
        </div>
      </div>

      {/* Right: Founder / Co-Founder + Social Icon Buttons */}
      <div className="w-full lg:w-auto flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 border-slate-100 pt-3 lg:pt-0">
        {/* Founder & Co-Founder Side-by-Side */}
        <div className="flex items-center gap-4 sm:gap-5">
          <a
            href="https://creativenexusit.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="group block text-left"
          >
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Founder
            </div>
            <div className="text-xs font-bold text-slate-900 group-hover:text-[#8E040D] inline-flex items-center gap-1 transition-colors">
              <span>Creative Nexus IT</span>
              <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#8E040D]" />
            </div>
          </a>

          <div className="w-px h-7 bg-slate-200" />

          <a
            href="https://bdeducatorbd.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="group block text-left"
          >
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Co-Founder
            </div>
            <div className="text-xs font-bold text-slate-900 group-hover:text-[#8E040D] inline-flex items-center gap-1 transition-colors">
              <span>BD Educators</span>
              <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#8E040D]" />
            </div>
          </a>
        </div>

        {/* Social Icon Buttons + Back to Top */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <a
            href="https://web.facebook.com/nazmulhasan680/"
            target="_blank"
            rel="noopener noreferrer"
            title="Facebook — Nazmul Hasan"
            aria-label="Facebook"
            className="w-9 h-9 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-200 flex items-center justify-center transition-colors"
          >
            <Facebook className="w-4 h-4" />
          </a>
          <a
            href="https://www.linkedin.com/in/nazmulhasan68/"
            target="_blank"
            rel="noopener noreferrer"
            title="LinkedIn — Nazmul Hasan"
            aria-label="LinkedIn"
            className="w-9 h-9 rounded-xl bg-slate-50 hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200 hover:border-sky-200 flex items-center justify-center transition-colors"
          >
            <Linkedin className="w-4 h-4" />
          </a>
          <a
            href="https://nazmulhasan68.cloud/"
            target="_blank"
            rel="noopener noreferrer"
            title="Website — nazmulhasan68.cloud"
            aria-label="Website"
            className="w-9 h-9 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-700 hover:text-[#8E040D] border border-slate-200 hover:border-red-200 flex items-center justify-center transition-colors"
          >
            <Globe className="w-4 h-4" />
          </a>
          {showBackToTop && onBackToTop && (
            <button
              onClick={onBackToTop}
              title="Back to Top"
              className="h-9 px-3.5 rounded-xl bg-[#8E040D] hover:bg-[#720209] text-white text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Top</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeveloperContactCard;
