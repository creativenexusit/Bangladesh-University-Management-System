import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './app/store';
import { App } from './App';
import { ToastProvider } from './components/common/Toast';
import { initOfflineSyncManager } from './services/offlineSyncManager';
import './index.css';

// Initialize offline queue & online auto-sync manager
initOfflineSyncManager();

// Register network-first Service Worker for offline Routine, Exam & Attendance access
if (typeof window !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <Provider store={store}>
      <ToastProvider>
        <App />
      </ToastProvider>
    </Provider>
  </React.StrictMode>
);
