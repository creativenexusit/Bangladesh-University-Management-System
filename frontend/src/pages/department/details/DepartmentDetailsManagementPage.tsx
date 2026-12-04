import React, { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Building2, Briefcase, Award, ExternalLink } from 'lucide-react';
import { DeptInfoTab } from './components/DeptInfoTab';
import { OfficesTab } from './components/OfficesTab';
import { ClubsTab } from './components/ClubsTab';

export type DetailsAdminTab = 'dept-info' | 'offices' | 'clubs';

export const DepartmentDetailsManagementPage: React.FC = () => {
  const { deptmentshort, deptCode, tab } = useParams<{
    deptmentshort?: string;
    deptCode?: string;
    tab?: string;
  }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawCode = (deptmentshort || deptCode || 'cse').toLowerCase().trim();

  // Active tab can come from route params (:tab), search params (?tab=), or state
  const initialTab: DetailsAdminTab =
    tab === 'offices' || searchParams.get('tab') === 'offices'
      ? 'offices'
      : tab === 'clubs' || tab === 'club' || searchParams.get('tab') === 'clubs' || searchParams.get('tab') === 'club'
      ? 'clubs'
      : 'dept-info';

  const [activeTab, setActiveTab] = useState<DetailsAdminTab>(initialTab);

  const handleTabChange = (t: DetailsAdminTab) => {
    setActiveTab(t);
    setSearchParams({ tab: t }, { replace: true });
  };

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Top Header Card */}
      <div className="flex items-center justify-between gap-3 bg-white px-4 py-3 sm:px-5 sm:py-3.5 rounded-xl border border-slate-200 shadow-sm">
        <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#990000]" />
          Department Details
        </h1>

        {/* View Public Department Page */}
        <button
          onClick={() => window.open(`/dept/${rawCode}`, '_blank')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer shrink-0"
          title="Open Public Department Hub in new tab"
        >
          <span>View Public Page</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 bg-white rounded-t-xl px-3 pt-2">
        <button
          onClick={() => handleTabChange('dept-info')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'dept-info'
              ? 'border-[#990000] text-[#990000]'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Info</span>
        </button>

        <button
          onClick={() => handleTabChange('offices')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'offices'
              ? 'border-[#990000] text-[#990000]'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Offices</span>
        </button>

        <button
          onClick={() => handleTabChange('clubs')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'clubs'
              ? 'border-[#990000] text-[#990000]'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Club</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'dept-info' && <DeptInfoTab deptCode={rawCode} />}
        {activeTab === 'offices' && <OfficesTab deptCode={rawCode} />}
        {activeTab === 'clubs' && <ClubsTab deptCode={rawCode} />}
      </div>
    </div>
  );
};

export default DepartmentDetailsManagementPage;
