import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, CheckCircle, ExternalLink } from 'lucide-react';
import campusAdsBanner from '../../../assets/campus_ads_banner.jpg';

interface CampusLifePageViewProps {
  role?: string;
  onBack?: () => void;
}

export const CampusLifePageView: React.FC<CampusLifePageViewProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const handleBack = onBack || (() => navigate('/'));

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col select-none pb-28">
      {/* Sticky Top Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleBack}
              className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000]">
                CAMPUS
              </span>
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                Campus Life & Admissions
              </h1>
            </div>
          </div>

          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000]">
            LIVE EVENT
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-2xl mx-auto px-4 py-4 space-y-3.5">
        {/* Banner */}
        <div className="w-full h-52 rounded overflow-hidden relative border border-slate-200">
          <img
            src={campusAdsBanner}
            alt="Campus Courtyard and Students"
            className="w-full h-full object-cover object-[center_35%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
          <div className="absolute bottom-3.5 left-4 right-4 text-white">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#990000] text-white inline-block">
              Waiver Fair
            </span>
            <h2 className="text-base sm:text-lg font-bold mt-1 text-white leading-tight">
              ক্যাম্পাস লাইফ ও অ্যাডমিশন ফেয়ার ২০২৬
            </h2>
          </div>
        </div>

        {/* Event Highlights Card */}
        <div className="bg-white rounded p-4 border border-slate-200 space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            ইভেন্টের প্রধান আকর্ষণসমূহ:
          </h3>

          <div className="space-y-2.5 text-xs text-slate-700">
            <div className="flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900">
                  মেধার ভিত্তিতে ২০% - ১০০% পর্যন্ত বিশেষ ওয়েভার।
                </span>
                <p className="text-slate-500 mt-0.5 font-medium">
                  এসএসসি ও এইচএসসি জিপিএ-এর ওপর ভিত্তি করে সরাসরি স্পট স্কলারশিপ।
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900">
                  ক্লাব অ্যাক্টিভিটিস ও কালচারাল ফেস্ট।
                </span>
                <p className="text-slate-500 mt-0.5 font-medium">
                  ডিবেট ক্লাব, রোবটিক্স ক্লাব ও স্পোর্টস ক্লাবের মেম্বারশিপ ড্রাইভ।
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900">
                  ক্যারিয়ার কাউন্সেলিং ও শিক্ষক মেন্টরশিপ।
                </span>
                <p className="text-slate-500 mt-0.5 font-medium">
                  ডিপার্টমেন্টাল ফ্যাকাল্টিদের সাথে সরাসরি ক্যারিয়ার প্ল্যানিং সেশন।
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#990000]" />
              <span>Main Campus Courtyard</span>
            </div>

            <button
              onClick={() => alert('ভর্তি ও ক্যাম্পাস ফেয়ার রেজিস্ট্রেশন সফল!')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-bold text-white bg-[#990000] hover:bg-[#7a0000] transition-colors cursor-pointer"
            >
              <span>রেজিস্ট্রেশন করুন</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampusLifePageView;
