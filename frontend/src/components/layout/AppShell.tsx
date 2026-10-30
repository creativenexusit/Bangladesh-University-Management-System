import React from 'react';
import { AppNavbar } from './AppNavbar';
import { WebFooter } from './WebFooter';
import { SyncFailureBanner } from './SyncFailureBanner';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../app/store';
import { clearSyncFailure } from '../../features/operations';

export interface SubTabItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface AppShellProps {
  title?: string;
  activeSection: 'common' | 'student' | 'teacher' | 'coordinator' | 'admin';
  activeTab: string;
  onTabChange: (tabId: string) => void;
  subTabs?: SubTabItem[];
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  title,
  activeSection,
  activeTab,
  onTabChange,
  subTabs = [],
  children,
}) => {
  const dispatch = useDispatch();
  const { hasFailure, failureMessage, pendingCount } = useSelector(
    (state: RootState) => state.offlineSync
  );

  const handleRetrySync = () => {
    dispatch(clearSyncFailure());
    window.dispatchEvent(new Event('online'));
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col selection:bg-red-100 selection:text-red-900">
      {/* Universal Website Navbar */}
      <AppNavbar pendingSyncCount={pendingCount} />

      {/* Sync Failure Banner */}
      {hasFailure && (
        <SyncFailureBanner
          message={failureMessage || '1 item failed to sync. Click to retry'}
          onRetry={handleRetrySync}
          onDismiss={() => dispatch(clearSyncFailure())}
        />
      )}

      {/* Website Sub-Nav Bar (Responsive secondary bar for tabs) */}
      {subTabs.length > 0 && (
        <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {subTabs.map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-red-50 text-[#990000] border border-red-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {Icon && (
                      <Icon
                        className={`w-3.5 h-3.5 ${
                          isActive ? 'text-[#990000]' : 'text-slate-500'
                        }`}
                      />
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {title && (
              <div className="hidden sm:inline-flex text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 border border-slate-200 whitespace-nowrap">
                {title}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Website Content Canvas */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Standard Website Footer */}
      <WebFooter />
    </div>
  );
};

export default AppShell;
