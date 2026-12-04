import React from 'react';
import { ArrowUp, Facebook, Globe, Linkedin } from 'lucide-react';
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
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs hover:border-slate-300 transition-colors">
      <div className="flex items-start sm:items-center gap-3.5 sm:gap-4">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border-2 border-[#8E040D]/20 shadow-xs shrink-0 bg-slate-100">
          <img
            src={nazmulPortrait}
            alt="Nazmul Hasan — Creative Nexus IT"
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
              Nazmul Hasan
            </h3>
            <span className="text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-50 text-[#8E040D] border border-red-200">
              Dept. of CSE • Batch 68
            </span>
            <span className="text-[11px] font-bold text-slate-700">
              • Creative Nexus IT
            </span>
            <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              v2.4.0 Live
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
            আপনার নিজস্ব ওয়েবসাইট, মোবাইল অ্যাপ অথবা যেকোনো ডিজিটাল ও সোশ্যাল মিডিয়া সল্যুশন তৈরি করতে চাইলে যোগাযোগ করুন —{' '}
            <span className="font-bold text-slate-800">নাজমুল হাসান</span>।
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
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
  );
};

export default DeveloperContactCard;
