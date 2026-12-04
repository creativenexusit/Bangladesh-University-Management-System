import React, { useEffect, useState } from 'react';
import {
  X,
  Smartphone,
  Download,
  Bell,
  Share,
  MoreVertical,
  CheckCircle2,
  Apple,
  Copy,
  Check,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { useAppSelector } from '../../app/hooks';

interface AppDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AppDownloadModal: React.FC<AppDownloadModalProps> = ({ isOpen, onClose }) => {
  const { user, profile } = useAppSelector((state) => state.auth);
  const [platform, setPlatform] = useState<'android' | 'ios'>('android');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [notifStatus, setNotifStatus] = useState<'default' | 'granted' | 'denied'>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [notifMessage, setNotifMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      setPlatform(isIOS ? 'ios' : 'android');
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  if (!isOpen) return null;

  const handleAndroidInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    } else {
      setNotifMessage('নিচের Android গাইড অনুসরণ করে ব্রাউজার মেনু থেকে "Install App" চাপুন।');
    }
  };

  const handleEnableNotifications = async () => {
    if (typeof Notification === 'undefined') {
      setNotifMessage('এই ব্রাউজারে পুশ নোটিফিকেশন সমর্থিত নয়।');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotifStatus(permission);

      if (permission !== 'granted') {
        setNotifMessage('নোটিফিকেশন অনুমতি দেওয়া হয়নি। ব্রাউজার সেটিংস থেকে Allow করুন।');
        return;
      }

      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (sub) {
          const json = sub.toJSON();
          await fetch('/api/routine/push/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: user?._id || 'guest',
              role: user?.role || 'STUDENT',
              batchId: profile?.batch || undefined,
              section: profile?.section || undefined,
              endpoint: sub.endpoint,
              keys: json.keys,
            }),
          }).catch(() => {});
        }
      }

      setNotifMessage('নোটিফিকেশন চালু হয়েছে! এখন থেকে সব নতুন নোটিশ ফোনে সরাসরি পাবেন।');
    } catch {
      setNotifMessage('নোটিফিকেশন চালু করতে সমস্যা হয়েছে।');
    }
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#8E040D] to-[#680209] p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold leading-tight">
                Install DailyCampus App
              </h3>
              <p className="text-[11px] text-white/80">
                Android &amp; iPhone (iOS) ইনস্টলেশন গাইড ও নোটিশ অ্যালার্ট
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Platform Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setPlatform('android')}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                platform === 'android'
                  ? 'bg-white text-[#8E040D] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Android (Chrome)</span>
            </button>
            <button
              type="button"
              onClick={() => setPlatform('ios')}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                platform === 'ios'
                  ? 'bg-white text-[#8E040D] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Apple className="w-3.5 h-3.5" />
              <span>iPhone / iPad (Safari)</span>
            </button>
          </div>

          {/* Step-by-Step Guide */}
          {platform === 'android' ? (
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="text-xs font-bold text-slate-900">
                Android ফোনে ইনস্টল করার নিয়ম:
              </div>
              <ol className="space-y-2 text-xs text-slate-700 list-decimal list-inside">
                <li>
                  ফোনের <span className="font-bold">Google Chrome</span> ব্রাউজারে{' '}
                  <span className="font-mono text-[#8E040D]">{window.location.host}</span> ওপেন করুন।
                </li>
                <li>
                  নিচের <span className="font-bold">Install DailyCampus App</span> বাটনে ক্লিক করুন অথবা উপরের ডানদিকে{' '}
                  <MoreVertical className="w-3.5 h-3.5 inline text-slate-800" /> মেনু থেকে{' '}
                  <span className="font-bold">“Install App” / “Add to Home screen”</span> সিলেক্ট করুন।
                </li>
                <li>
                  <span className="font-bold">Install</span> কনফার্ম করলেই হোম স্ক্রিনে অফিশিয়াল অ্যাপ আইকন চলে আসবে।
                </li>
              </ol>

              <button
                type="button"
                onClick={handleAndroidInstall}
                className="w-full py-2.5 px-4 rounded-xl bg-[#8E040D] hover:bg-[#720209] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>
                  {deferredPrompt ? 'Install DailyCampus App Now' : 'Install via Chrome Menu'}
                </span>
              </button>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="text-xs font-bold text-slate-900">
                iPhone / iPad (iOS)-এ ইনস্টল করার নিয়ম:
              </div>
              <ol className="space-y-2 text-xs text-slate-700 list-decimal list-inside">
                <li>
                  iPhone-এর <span className="font-bold">Safari</span> ব্রাউজারে এই লিংকটি ওপেন করুন।
                </li>
                <li>
                  নিচের বারে থাকা <Share className="w-3.5 h-3.5 inline text-blue-600 mx-0.5" />{' '}
                  <span className="font-bold">Share</span> আইকনে ট্যাপ করুন।
                </li>
                <li>
                  নিচে স্ক্রল করে <span className="font-bold">“Add to Home Screen”</span> সিলেক্ট করে উপরে ডানদিকে{' '}
                  <span className="font-bold">Add</span> চাপুন।
                </li>
              </ol>
              <p className="text-[11px] text-slate-500">
                নোট: iOS-এ পুশ নোটিফিকেশন পেতে হোম স্ক্রিন থেকে অ্যাপটি ওপেন করে নিচের নোটিফিকেশন বাটনে ট্যাপ করুন।
              </p>
            </div>
          )}

          {/* Notice Push Notification Section */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-emerald-700" />
                <span>নোটিশ পুশ নোটিফিকেশন</span>
              </div>
              <p className="text-[11px] text-emerald-800">
                নতুন নোটিশ প্রকাশ হলেই সরাসরি ফোনে অ্যালার্ট পান।
              </p>
            </div>

            <button
              type="button"
              onClick={handleEnableNotifications}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 cursor-pointer transition-colors flex items-center gap-1 ${
                notifStatus === 'granted'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
              }`}
            >
              {notifStatus === 'granted' ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Enabled</span>
                </>
              ) : (
                <span>Enable</span>
              )}
            </button>
          </div>

          {notifMessage && (
            <p className="text-[11px] font-medium text-[#8E040D] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {notifMessage}
            </p>
          )}

          {/* QR + Copy Link Row (for Desktop users scanning on Mobile) */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-white border border-slate-200 rounded-lg shrink-0">
                <QRCodeCanvas
                  value={typeof window !== 'undefined' ? window.location.origin : 'https://bu.edu.bd'}
                  size={44}
                  level="M"
                />
              </div>
              <div className="text-[11px] text-slate-600">
                <div className="font-bold text-slate-800">ফোন থেকে স্ক্যান করুন</div>
                <div>ক্যামেরা দিয়ে QR স্ক্যান করে সরাসরি খুলুন</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyUrl}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Link'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppDownloadModal;
