import React, { useState } from 'react';
import { AppShell, SubTabItem } from '../../components/layout/AppShell';
import { RoutineViewerPage, EmptyRoomsPage } from '../operations';
import { CampusHeroBanner } from './components/CampusHeroBanner';
import { LiveNoticeTicker } from './components/LiveNoticeTicker';
import { PortalCardsGrid } from './components/PortalCardsGrid';
import { CampusShiftSummary } from './components/CampusShiftSummary';
import { CampusNoticesList } from './components/CampusNoticesList';
import { AdaptiveMobileAppView } from '../../components/mobile/AdaptiveMobileAppView';
import {
  Globe,
  Calendar,
  DoorOpen,
  Radio,
  Smartphone,
  Sparkles,
  FileSpreadsheet,
} from 'lucide-react';
import { ExamRoutinePageView } from '../../components/campus/views/ExamRoutinePageView';

export const CommonPortalPage: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'app' | 'overview' | 'routine' | 'exam' | 'rooms' | 'notices'>('app');

  const subTabs: SubTabItem[] = [
    { id: 'app', label: '📱 Mobile App View', icon: Smartphone },
    { id: 'overview', label: 'Campus Overview', icon: Globe },
    { id: 'routine', label: 'Public Routine', icon: Calendar },
    { id: 'exam', label: 'Exam Routine (Fall 2026)', icon: FileSpreadsheet },
    { id: 'rooms', label: 'Vacant Rooms', icon: DoorOpen },
    { id: 'notices', label: 'Notices', icon: Radio },
  ];

  return (
    <AppShell
      title="Common Campus Hub"
      activeSection="common"
      activeTab={activeSubTab === 'overview' ? 'home' : activeSubTab}
      onTabChange={tabId => setActiveSubTab(tabId === 'home' ? 'overview' : (tabId as any))}
      subTabs={subTabs}
    >
      <div className="space-y-5">
        {/* Sub-tab Navigation (Light, Clean) */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 flex-wrap gap-2">
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 border border-slate-200 rounded">
            <button
              onClick={() => setActiveSubTab('app')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeSubTab === 'app'
                  ? 'bg-[#990000] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              App Interface
            </button>
            <button
              onClick={() => setActiveSubTab('overview')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                activeSubTab === 'overview'
                  ? 'bg-[#990000] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveSubTab('routine')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeSubTab === 'routine'
                  ? 'bg-[#990000] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Public Routine
            </button>
            <button
              onClick={() => setActiveSubTab('rooms')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeSubTab === 'rooms'
                  ? 'bg-[#990000] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <DoorOpen className="w-3.5 h-3.5" />
              Free Rooms
            </button>
            <button
              onClick={() => setActiveSubTab('notices')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeSubTab === 'notices'
                  ? 'bg-[#990000] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-red-500" />
              Notices
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-600 bg-white px-2.5 py-1 rounded border border-slate-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Spring 2026 Academic Session</span>
          </div>
        </div>

        {activeSubTab === 'app' && (
          <div className="py-2 flex justify-center">
            <AdaptiveMobileAppView />
          </div>
        )}

        {activeSubTab === 'routine' && (
          <div className="bg-white border border-slate-200 rounded p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#990000]" />
              Public Campus Routine Explorer
            </h3>
            <RoutineViewerPage />
          </div>
        )}

        {activeSubTab === 'exam' && (
          <div className="bg-white border border-slate-200 rounded p-2 sm:p-4 space-y-3">
            <ExamRoutinePageView />
          </div>
        )}

        {activeSubTab === 'rooms' && (
          <div className="bg-white border border-slate-200 rounded p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <DoorOpen className="w-4 h-4 text-[#990000]" />
              Vacant Room & Lab Finder
            </h3>
            <EmptyRoomsPage />
          </div>
        )}

        {activeSubTab === 'notices' && <CampusNoticesList />}

        {activeSubTab === 'overview' && (
          <>
            <CampusHeroBanner
              onOpenRoutine={() => setActiveSubTab('routine')}
              onOpenRooms={() => setActiveSubTab('rooms')}
            />
            <LiveNoticeTicker onViewAllNotices={() => setActiveSubTab('notices')} />
            <PortalCardsGrid />
            <CampusShiftSummary />
          </>
        )}
      </div>
    </AppShell>
  );
};

export default CommonPortalPage;
