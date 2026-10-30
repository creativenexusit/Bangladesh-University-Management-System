import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Globe, ShieldCheck, Lock, CheckCircle2 } from 'lucide-react';

interface OnlinePortalPageViewProps {
  role?: string;
  onBack?: () => void;
}

export const OnlinePortalPageView: React.FC<OnlinePortalPageViewProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const portalUrl = 'https://busmsportal.azurewebsites.net/LoginPage.aspx';

  const handleOpenExternal = () => {
    window.open(portalUrl, '_blank', 'noopener,noreferrer');
  };

  const handleBack = onBack || (() => navigate('/'));

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans select-none pb-28">
      {/* Top Header */}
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
                PORTAL
              </span>
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                Online Portal
              </h1>
            </div>
          </div>

          <button
            onClick={handleOpenExternal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#990000] hover:bg-[#7a0000] text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open in Tab</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-lg mx-auto px-4 py-6 space-y-4">
        {/* Portal Hero Card */}
        <div className="bg-white rounded p-5 border border-slate-200 text-center space-y-3.5">
          <div className="w-12 h-12 rounded bg-red-50 border border-red-200 flex items-center justify-center mx-auto text-[#990000]">
            <Globe className="w-6 h-6" />
          </div>

          <div>
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
              Bangladesh University Official
            </span>
            <h2 className="text-lg font-bold text-slate-900 mt-1 leading-snug">
              Student Management System (SMS)
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
              Course registration, grade sheets, semester fee clearance, digital admit card, and academic profile.
            </p>
          </div>

          <div className="bg-slate-50 rounded p-3 border border-slate-200 text-left space-y-2 text-xs">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Official Azure Secure Portal</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Encrypted Student & Faculty Login</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Real-time Financial & Academic Sync</span>
            </div>
          </div>

          {/* Direct Launch Button */}
          <button
            onClick={handleOpenExternal}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded bg-[#990000] hover:bg-[#7a0000] text-white font-bold text-xs transition-colors cursor-pointer"
          >
            <span>Launch BU Online Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <p className="text-[11px] font-mono text-slate-400 break-all">
            busmsportal.azurewebsites.net
          </p>
        </div>
      </div>
    </div>
  );
};

export default OnlinePortalPageView;
