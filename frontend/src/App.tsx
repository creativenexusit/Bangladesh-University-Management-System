import React, { useEffect, useState } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { WifiOff, RefreshCw } from 'lucide-react';
import { AppRoutes } from './routes';
import { useAppSelector } from './app/hooks';

const ScrollToTop: React.FC = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, search]);

  return null;
};

export const App: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const { isSyncing, pendingCount } = useAppSelector((state) => state.offlineSync);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      {(!isOnline || isSyncing) && (
        <div
          className={`fixed bottom-16 sm:bottom-4 right-4 z-50 px-3 py-1.5 rounded-full shadow-lg border text-xs font-bold flex items-center gap-2 ${
            isSyncing
              ? 'bg-emerald-900 text-white border-emerald-700'
              : 'bg-slate-900 text-amber-300 border-slate-700'
          }`}
        >
          {isSyncing ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Syncing offline data...</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5" />
              <span>
                Offline Mode{pendingCount > 0 ? ` • ${pendingCount} pending sync` : ''}
              </span>
            </>
          )}
        </div>
      )}
      <AppRoutes />
    </BrowserRouter>
  );
};

export default App;
