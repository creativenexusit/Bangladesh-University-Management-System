import React, { useState, useRef, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { logout } from '../../features/identity/authSlice';
import {
  useChangePasswordMutation,
  useGetStudentsQuery,
} from '../../features/identity/identityApi';
import { useToast } from '../../components/common/Toast';
import { QRCodeCanvas } from 'qrcode.react';
import {
  cleanStudentSlug,
  cleanBatchSlug,
  cleanSectionSlug,
  cleanDeptSlug,
  getStudentSeoUrl,
} from './studentUrlHelper';
import {
  User,
  Mail,
  Building2,
  Key,
  Lock,
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  Download,
  Share2,
  Check,
  Hash,
  Droplet,
  QrCode,
  ShieldCheck,
  GraduationCap,
  Calendar,
  Info,
  Briefcase,
} from 'lucide-react';
import { ProfileJobsHostelManager } from '../../components/campus/ProfileJobsHostelManager';

export const StudentProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const { user, profile } = useAppSelector((state) => state.auth);

  const [changePasswordApi, { isLoading: isUpdatingPassword }] = useChangePasswordMutation();

  const [activeTab, setActiveTab] = useState<'personal' | 'security' | 'posts'>('personal');

  // Password State (Only field student can change)
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState<string | null>(null);

  const [copiedLink, setCopiedLink] = useState(false);
  const qrRefDesktop = useRef<HTMLDivElement>(null);
  const qrRefMobile = useRef<HTMLDivElement>(null);

  // Query live student profile by studentId or email in case auth profile in localStorage is null/unpopulated
  const studentSearchParam = profile?.studentId || user?.email || user?._id || '';
  const { data: currentStudentData } = useGetStudentsQuery(
    studentSearchParam ? { search: studentSearchParam } : undefined,
    { skip: !studentSearchParam }
  );

  const activeProfile = useMemo(() => {
    if (!currentStudentData?.students?.length) return profile;
    return (
      currentStudentData.students.find(
        (s) =>
          (s.studentId && (profile?.studentId || user?.email) && (s.studentId === profile?.studentId || s.studentId === user?.email?.split('@')[0])) ||
          (s.userId?._id && user?._id && s.userId._id === user._id) ||
          (s.userId?.email && user?.email && s.userId.email.toLowerCase() === user.email.toLowerCase())
      ) ||
      currentStudentData.students[0] ||
      profile
    );
  }, [currentStudentData, profile, user]);

  const deptCode = cleanDeptSlug(
    activeProfile?.departmentId?.shortCode ||
    activeProfile?.deptCode ||
    profile?.departmentId?.shortCode ||
    profile?.deptCode ||
    user?.departmentCode ||
    (typeof user?.departmentId === 'string' ? user.departmentId : '') ||
    'CSE'
  ).toUpperCase();

  const deptName =
    activeProfile?.departmentId?.name ||
    profile?.departmentId?.name ||
    (deptCode === 'CSE' ? 'Computer Science & Engineering' : `${deptCode} Department`);

  const studentName = user?.name || activeProfile?.userId?.name || 'Student';
  const studentEmail = user?.email || activeProfile?.userId?.email || '';
  const studentId = activeProfile?.studentId || profile?.studentId || user?.email?.split('@')[0] || '202411068001';

  // Extract batch properly from populated currentBatchId object or fallback strings
  const currentBatch = useMemo(() => {
    // 1. From live loaded activeProfile
    const fromActive = cleanBatchSlug(
      activeProfile?.currentBatchId?.batchCode ||
      activeProfile?.currentBatchId?.batchName ||
      activeProfile?.currentBatch ||
      activeProfile?.batch ||
      activeProfile?.batchCode ||
      activeProfile?.admissionBatchId?.batchCode ||
      activeProfile?.admissionBatchId?.batchName ||
      activeProfile?.admissionBatch
    );
    if (fromActive) return fromActive;

    // 2. From stored profile
    const fromProfile = cleanBatchSlug(
      profile?.currentBatchId?.batchCode ||
      profile?.currentBatchId?.batchName ||
      profile?.currentBatch ||
      profile?.batch ||
      profile?.batchCode ||
      profile?.admissionBatchId?.batchCode ||
      profile?.admissionBatchId?.batchName ||
      profile?.admissionBatch
    );
    if (fromProfile) return fromProfile;

    // 3. From user
    const fromUser = cleanBatchSlug((user as any)?.currentBatch || (user as any)?.batch);
    if (fromUser) return fromUser;

    return '68';
  }, [activeProfile, profile, user]);

  const admissionBatch = useMemo(() => {
    const fromActive = cleanBatchSlug(
      activeProfile?.admissionBatchId?.batchCode ||
      activeProfile?.admissionBatchId?.batchName ||
      activeProfile?.admissionBatch
    );
    if (fromActive) return fromActive;

    const fromProfile = cleanBatchSlug(
      profile?.admissionBatchId?.batchCode ||
      profile?.admissionBatchId?.batchName ||
      profile?.admissionBatch
    );
    if (fromProfile) return fromProfile;

    return currentBatch;
  }, [activeProfile, profile, currentBatch]);

  const currentSection = useMemo(() => {
    return cleanSectionSlug(
      activeProfile?.currentSection ||
      activeProfile?.section ||
      profile?.currentSection ||
      profile?.section ||
      (user as any)?.currentSection ||
      (user as any)?.section ||
      'A'
    ).toUpperCase();
  }, [activeProfile, profile, user]);

  const bloodGroup = activeProfile?.bloodGroup || profile?.bloodGroup || 'A+';
  const admissionYear = activeProfile?.admissionYear || profile?.admissionYear || 2025;
  const passingYear = activeProfile?.passingYear || profile?.passingYear || (admissionYear + 4);

  // Fetch all students in this dept, batch & section to resolve duplicate names (-01, -02)
  const { data: batchStudentsData } = useGetStudentsQuery({
    deptCode: deptCode.toLowerCase(),
    batch: currentBatch,
    section: currentSection,
  });

  const batchStudents = batchStudentsData?.students || [];

  // SEO URL Generator (e.g. http://localhost:5173/cse/68/a/alamin, with -01, -02 if duplicate)
  const studentSeo = useMemo(() => {
    return getStudentSeoUrl(
      studentName,
      deptCode,
      currentBatch,
      currentSection,
      batchStudents,
      activeProfile?.studentId || profile?.studentId || user?._id
    );
  }, [studentName, deptCode, currentBatch, currentSection, batchStudents, activeProfile, profile, user]);

  const profileUrl = studentSeo.fullUrl;

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    try {
      await changePasswordApi({
        newPassword: newPassword.trim(),
        userId: user?._id,
      }).unwrap();

      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccessMsg('Password updated successfully');
      showToast('Password updated successfully', 'success');
      setTimeout(() => setPasswordSuccessMsg(null), 4000);
    } catch (err: any) {
      const errMsg = err?.data?.message || err?.message || 'Password update failed';
      showToast(errMsg, 'error');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    showToast('Signed out', 'info');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopiedLink(true);
    showToast('Copied profile link', 'info');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${studentName} | Student Profile`,
          text: `DailyCampus Student Profile - ${studentName} (${studentId})`,
          url: profileUrl,
        });
      } catch {
        handleCopyLink();
      }
    } else {
      handleCopyLink();
    }
  };

  const handleDownloadQr = (isMobile = false) => {
    const targetRef = isMobile ? qrRefMobile : qrRefDesktop;
    const canvas = targetRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `student-${studentId}-${studentSeo.slug}-qr.png`;
    a.click();
    showToast('QR code downloaded', 'success');
  };

  const avatarInitial = studentName.charAt(0).toUpperCase();

  // QR Card Component
  const renderQrCard = (isMobile = false) => {
    return (
      <div
        ref={isMobile ? qrRefMobile : qrRefDesktop}
        className="p-4 bg-white border border-slate-200 rounded-lg text-center space-y-3 shadow-2xs border-t-2 border-t-[#990000]"
      >
        <div className="flex items-center justify-center gap-1.5 text-slate-800">
          <QrCode className="w-4 h-4 text-[#990000]" />
          <span className="text-xs font-bold uppercase tracking-wider font-mono">
            Student ID QR
          </span>
        </div>

        <div className="p-3 bg-white border border-slate-100 rounded-lg inline-block shadow-2xs">
          <QRCodeCanvas
            value={profileUrl}
            size={isMobile ? 140 : 150}
            level="M"
            marginSize={1}
          />
        </div>

        <div className="space-y-0.5">
          <p className="text-xs font-bold text-slate-900 font-mono">{studentId}</p>
          <p className="text-[11px] text-slate-500 font-medium">
            {deptCode} • Batch {currentBatch} ({currentSection})
          </p>
        </div>

        {/* Action Buttons: Download & Share */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleDownloadQr(isMobile)}
            className="px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Download QR Image"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="px-3 py-1.5 text-xs font-semibold bg-[#990000] hover:bg-[#7a0000] text-white rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Share Profile Link"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-white" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Copied' : 'Share'}</span>
          </button>
        </div>

        <div className="pt-1">
          <p
            onClick={handleCopyLink}
            className="text-[10px] font-mono text-slate-400 hover:text-[#990000] truncate cursor-pointer select-all"
            title={profileUrl}
          >
            {profileUrl}
          </p>
        </div>
      </div>
    );
  };

  // Tab Content Component
  const renderTabContent = () => {
    return (
      <>
        {/* TAB 1: PERSONAL INFORMATION (ALL FIXED & READ-ONLY) */}
        {activeTab === 'personal' && (
          <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4 shadow-2xs">
            {/* Header info note */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-[#990000]" />
                Institutional Identity
              </span>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1">
                <Lock className="w-2.5 h-2.5 text-slate-500" />
                Read-Only
              </span>
            </div>

            {/* Basic Info: Name & ID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 mb-1 flex items-center justify-between">
                  <span>Full Name</span>
                  <span className="text-[9px] text-slate-400 font-normal">Official</span>
                </label>
                <div className="relative">
                  <div className="w-full pl-7 pr-7 py-2 bg-slate-100 border border-slate-200 rounded text-xs font-semibold text-slate-800 flex items-center select-none">
                    {studentName}
                  </div>
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <Lock className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 mb-1 flex items-center justify-between">
                  <span>Student ID</span>
                  <span className="text-[9px] text-slate-400 font-normal">Fixed</span>
                </label>
                <div className="relative">
                  <div className="w-full pl-7 pr-7 py-2 bg-slate-100 border border-slate-200 rounded text-xs font-mono font-bold text-slate-800 flex items-center select-none">
                    {studentId}
                  </div>
                  <Hash className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <Lock className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Email & Department */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 mb-1 flex items-center justify-between">
                  <span>Official Email</span>
                  <span className="text-[9px] text-slate-400 font-normal">Fixed</span>
                </label>
                <div className="relative">
                  <div className="w-full pl-7 pr-7 py-2 bg-slate-100 border border-slate-200 rounded text-xs font-mono text-slate-600 truncate flex items-center select-none">
                    {studentEmail}
                  </div>
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <Lock className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 mb-1 flex items-center justify-between">
                  <span>Department</span>
                  <span className="text-[9px] text-slate-400 font-normal">Fixed</span>
                </label>
                <div className="relative">
                  <div className="w-full pl-7 pr-7 py-2 bg-slate-100 border border-slate-200 rounded text-xs text-slate-800 font-medium truncate flex items-center select-none">
                    {deptName} ({deptCode})
                  </div>
                  <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <Lock className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Batch & Blood Group (Fixed & Read-only) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 mb-1 flex items-center justify-between">
                  <span>Active Routine Batch</span>
                  <span className="text-[9px] text-slate-400 font-normal">Fixed</span>
                </label>
                <div className="relative">
                  <div className="w-full pl-7 pr-7 py-2 bg-slate-100 border border-slate-200 rounded text-xs font-semibold text-slate-800 flex items-center select-none">
                    Batch {currentBatch}
                  </div>
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <Lock className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Permanent Admission Batch: <span className="font-bold text-slate-700">Batch {admissionBatch}</span>
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 mb-1 flex items-center justify-between">
                  <span>Blood Group</span>
                  <span className="text-[9px] text-slate-400 font-normal">Fixed</span>
                </label>
                <div className="relative">
                  <div className="w-full pl-7 pr-7 py-2 bg-slate-100 border border-slate-200 rounded text-xs font-semibold text-slate-800 flex items-center select-none">
                    {bloodGroup}
                  </div>
                  <Droplet className="w-3.5 h-3.5 text-red-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <Lock className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Student emergency medical record
                </p>
              </div>
            </div>

            {/* Academic Session Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-2.5 bg-slate-50 rounded border border-slate-200 text-xs text-slate-600">
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">
                  Section
                </span>
                <span className="font-semibold text-slate-800">Section {currentSection}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">
                  Session
                </span>
                <span className="font-semibold text-slate-800">{admissionYear} - {passingYear}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">
                  Academic Status
                </span>
                <span className="font-semibold text-emerald-700 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Active Regular
                </span>
              </div>
            </div>

            {/* Security note */}
            <div className="p-2.5 bg-amber-50/70 border border-amber-200/80 rounded flex items-start gap-2 text-xs text-amber-900">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                Official personal and academic records are managed by the university registry. To change your password, please switch to the <strong>Security</strong> tab.
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: SECURITY (PASSWORD CHANGE ALLOWED) */}
        {activeTab === 'security' && (
          <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3.5 shadow-2xs">
            <div className="border-b border-slate-100 pb-2.5">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#990000]" />
                Change Account Password
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Set a strong new password to protect your student portal account.
              </p>
            </div>

            {passwordSuccessMsg && (
              <div className="p-2.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{passwordSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3.5 max-w-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full pl-7 pr-8 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000] focus:bg-white"
                    />
                    <Key className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showNewPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000] focus:bg-white"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="px-4 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white font-semibold rounded text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-2xs"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isUpdatingPassword ? 'Updating...' : 'Update Password'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'posts' && <ProfileJobsHostelManager />}
      </>
    );
  };

  if (!user) {
    return (
      <div className="p-8 text-center bg-white border border-slate-200 rounded text-slate-500 max-w-md mx-auto my-6">
        Please sign in to view your academic profile.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* ========================================================================= */}
      {/* 1. DESKTOP VIEW (md:block) — Auto Responsive Screen                      */}
      {/* ========================================================================= */}
      <div className="hidden md:block space-y-3">
        {/* Top Header Bar */}
        <div className="bg-white border border-slate-200 rounded-lg p-3 px-4 flex items-center justify-between shadow-2xs border-t-2 border-t-[#990000]">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight">
              Student Profile
            </h1>
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200 uppercase">
              {deptCode}
            </span>
            <span className="text-xs font-mono text-slate-500">
              ID: {studentId}
            </span>
            <span className="text-xs font-mono font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
              Batch {currentBatch} ({currentSection})
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-mono text-[11px] font-medium text-slate-600">Verified Student</span>
          </div>
        </div>

        {/* Desktop 2-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-start">
          {/* Left Column: Tabs & Form */}
          <div className="md:col-span-8 space-y-3">
            {/* Tab Selector */}
            <div className="flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 select-none text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('personal')}
                className={`flex-1 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  activeTab === 'personal'
                    ? 'bg-white text-[#990000] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Personal Information
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('security')}
                className={`flex-1 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  activeTab === 'security'
                    ? 'bg-white text-[#990000] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Security & Password
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('posts')}
                className={`flex-1 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  activeTab === 'posts'
                    ? 'bg-white text-[#990000] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Jobs & Hostel</span>
              </button>
            </div>

            {/* Form Content */}
            {renderTabContent()}
          </div>

          {/* Right Column: QR Card & Sign Out */}
          <div className="md:col-span-4 space-y-3">
            {renderQrCard(false)}

            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-[#990000] font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. MOBILE VIEW (block md:hidden) — Auto Responsive Screen                 */}
      {/* ========================================================================= */}
      <div className="block md:hidden space-y-3">
        {/* Header Card */}
        <div className="bg-white rounded-lg border border-slate-200 p-3 shadow-2xs border-t-2 border-t-[#990000]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-sm font-bold text-[#990000] shrink-0">
              {avatarInitial}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xs font-bold text-slate-900 truncate">
                {studentName}
              </h2>
              <p className="text-[11px] text-[#990000] font-medium font-mono truncate">
                ID: {studentId}
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                {deptName} • Batch {currentBatch} ({currentSection})
              </p>
            </div>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 select-none text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('personal')}
            className={`flex-1 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'personal'
                ? 'bg-white text-[#990000] shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Personal
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`flex-1 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'security'
                ? 'bg-white text-[#990000] shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Security
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('posts')}
            className={`flex-1 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'posts'
                ? 'bg-white text-[#990000] shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Jobs & Hostel
          </button>
        </div>

        {/* Form Content */}
        {renderTabContent()}

        {/* QR Card */}
        {renderQrCard(true)}

        {/* Mobile Sign Out */}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#990000] font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default StudentProfilePage;
