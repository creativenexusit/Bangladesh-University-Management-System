import React from 'react';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';

interface SyncFailureBannerProps {
  message: string;
  onRetry: () => void;
  onDismiss: () => void;
  isRetrying?: boolean;
}

export const SyncFailureBanner: React.FC<SyncFailureBannerProps> = ({
  message,
  onRetry,
  onDismiss,
  isRetrying = false,
}) => {
  return (
    <div className="bg-gradient-to-r from-rose-950 to-amber-950 border-b border-rose-500/40 px-4 py-2.5 text-xs text-rose-200 flex items-center justify-between sticky top-[53px] z-30">
      <div className="flex items-center gap-2 flex-1">
        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 animate-bounce" />
        <span className="font-medium truncate">{message}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0 ml-2">
        <button
          onClick={onRetry}
          disabled={isRetrying}
          className="flex items-center gap-1 px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-md font-semibold text-[11px] transition-colors border border-rose-500/30"
        >
          <RefreshCw className={`w-3 h-3 ${isRetrying ? 'animate-spin' : ''}`} />
          <span>{isRetrying ? 'Retrying...' : 'Click to retry'}</span>
        </button>
        <button
          onClick={onDismiss}
          className="p-1 hover:text-white text-rose-300 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
