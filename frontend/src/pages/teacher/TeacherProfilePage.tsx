import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { logout, updateUser, updateProfile } from '../../features/identity/authSlice';
import {
  useUpdateTeacherMutation,
  useChangePasswordMutation,
  useGetMyTeacherProfileQuery,
  useGetTeachersQuery,
} from '../../features/identity/identityApi';
import { useToast } from '../../components/common/Toast';
import { TeacherLayout } from './TeacherLayout';
import { QRCodeCanvas } from 'qrcode.react';
import { getTeacherSeoUrl } from './teacherUrlHelper';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Clock,
  Lock,
  Key,
  CheckCircle2,
  Eye,
  EyeOff,
  Save,
  LogOut,
  RefreshCw,
  Building2,
  Award,
  Sparkles,
  ShieldCheck,
  Check,
  Hash,
  Download,
  Share2,
  ExternalLink,
  QrCode,
  Briefcase,
} from 'lucide-react';
import { ProfileJobsHostelManager } from '../../components/campus/ProfileJobsHostelManager';

export const TeacherProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const { user, profile: authProfile } = useAppSelector(state => state.auth);

  // Fetch real-time teacher profile
  const { data: serverData, isLoading: isFetchingProfile, refetch } = useGetMyTeacherProfileQuery();
  const { data: allTeachersData } = useGetTeachersQuery();
  const [updateTeacherApi, { isLoading: isSavingProfile }] = useUpdateTeacherMutation();
  const [changePasswordApi, { isLoading: isUpdatingPassword }] = useChangePasswordMutation();

  const currentProfile = serverData?.profile || authProfile;
  const currentUser = serverData?.user || user;
  const allTeachers = allTeachersData?.teachers || [];

  // Active navigation tab (mobile & desktop parity)
  const [activeTab, setActiveTab] = useState<'personal' | 'office' | 'security' | 'posts'>('personal');

  // Teacher Form State
  const [name, setName] = useState('');
  const [initials, setInitials] = useState('');
  const [facultyCode, setFacultyCode] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [designation, setDesignation] = useState('Assistant Professor');
  const [category, setCategory] = useState('Permanent');
  const [roomNumber, setRoomNumber] = useState('');
  const [officeHours, setOfficeHours] = useState('');
  const [bio, setBio] = useState('');
  const [researchInterests, setResearchInterests] = useState('');

  // Password State (Current password is NOT required)
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState<string | null>(null);

  const [copiedLink, setCopiedLink] = useState(false);
  const qrRefDesktop = useRef<HTMLDivElement>(null);
  const qrRefMobile = useRef<HTMLDivElement>(null);

  // Department code
  const deptCode = (
    currentProfile?.departmentId?.shortCode ||
    currentUser?.departmentCode ||
    'CSE'
  ).toUpperCase();

  const deptName =
    currentProfile?.departmentId?.name ||
    (deptCode === 'CSE' ? 'Computer Science & Engineering' : `${deptCode} Department`);

  // Compute SEO-friendly teacher URL with duplicate handling (-01, -02)
  const teacherSeo = useMemo(() => {
    return getTeacherSeoUrl(
      name || currentUser?.name || 'faculty',
      designation || currentProfile?.designation || 'faculty',
      deptCode,
      allTeachers,
      currentProfile?._id || currentUser?._id
    );
  }, [name, currentUser, designation, currentProfile, deptCode, allTeachers]);

  // Synchronize form when data loads
  useEffect(() => {
    if (currentUser?.name) setName(currentUser.name);
    if (currentUser?.email) setEmail(currentUser.email);
    if (currentProfile) {
      if (currentProfile.initials) setInitials(currentProfile.initials);
      if (currentProfile.facultyCode) setFacultyCode(currentProfile.facultyCode);
      if (currentProfile.phone) setPhone(currentProfile.phone);
      if (currentProfile.designation) setDesignation(currentProfile.designation);
      if (currentProfile.category) setCategory(currentProfile.category);
      if (currentProfile.roomNumber) setRoomNumber(currentProfile.roomNumber);
      if (currentProfile.officeHours) setOfficeHours(currentProfile.officeHours);
      if (currentProfile.bio) setBio(currentProfile.bio);
      if (currentProfile.researchInterests) setResearchInterests(currentProfile.researchInterests);
    }
  }, [currentUser, currentProfile]);

  const handleAppendOfficeHour = (preset: string) => {
    if (!officeHours.trim()) {
      setOfficeHours(preset);
    } else if (!officeHours.includes(preset)) {
      setOfficeHours(prev => `${prev.trim()} | ${preset}`);
    }
  };

  const handleProfileSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      showToast('Enter full name', 'error');
      return;
    }

    try {
      const res = await updateTeacherApi({
        id: 'me',
        name: name.trim(),
        initials: initials.trim().toUpperCase(),
        facultyCode: facultyCode.trim(),
        phone: phone.trim(),
        designation: designation.trim(),
        category,
        roomNumber: roomNumber.trim(),
        officeHours: officeHours.trim(),
        bio: bio.trim(),
        researchInterests: researchInterests.trim(),
      }).unwrap();

      if (res.user) {
        dispatch(
          updateUser({
            name: res.user.name,
            email: res.user.email,
          })
        );
      }
      if (res.profile) {
        dispatch(updateProfile(res.profile));
      }

      showToast('Saved', 'success');
      refetch();
    } catch (err: any) {
      const errMsg = err?.data?.message || err?.message || 'Save failed';
      showToast(errMsg, 'error');
    }
  };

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
      // Current password is not passed
      await changePasswordApi({
        newPassword: newPassword.trim(),
        userId: currentUser?._id,
      }).unwrap();

      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccessMsg('Password updated');
      showToast('Password updated', 'success');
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
    navigator.clipboard.writeText(teacherSeo.fullUrl);
    setCopiedLink(true);
    showToast('Copied URL', 'info');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: name || 'Faculty Profile',
          text: `${name}, ${designation}`,
          url: teacherSeo.fullUrl,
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
    a.download = `${teacherSeo.slug}-qr.png`;
    a.click();
    showToast('QR code downloaded', 'success');
  };

  const avatarInitial = (name || currentUser?.name || 'T').charAt(0).toUpperCase();

  const officeHourPresets = [
    'Sun & Tue: 2:00 PM - 4:00 PM',
    'Mon & Wed: 11:30 AM - 1:00 PM',
    'Thu: 10:00 AM - 12:00 PM',
    'By Appointment',
  ];

  const designationOptions = [
    'Professor & Head',
    'Professor',
    'Associate Professor',
    'Assistant Professor',
    'Senior Lecturer',
    'Lecturer',
    'Adjunct Faculty',
    'Visiting Faculty',
  ];

  // =========================================================================
  // REUSABLE TAB FORM CONTENTS (MOBILE-FIRST PARITY)
  // =========================================================================
  const renderTabContent = (isMobile = false) => {
    return (
      <div className="space-y-3">
        {/* TAB 1: PERSONAL */}
        {activeTab === 'personal' && (
          <div className="bg-white border border-slate-200 rounded p-3.5 space-y-3 shadow-2xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                  name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Prof. Dr. Rafiqul Islam"
                    className="w-full pl-7 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                  />
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1 flex items-center justify-between">
                  <span>email</span>
                  <span className="text-[9px] text-slate-400 font-normal">fixed</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    disabled
                    readOnly
                    value={email}
                    className="w-full pl-7 pr-7 py-1.5 bg-slate-100 border border-slate-200 rounded text-xs text-slate-500 font-mono cursor-not-allowed select-none"
                  />
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                  <Lock className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                  initials
                </label>
                <div className="relative">
                  <input
                    type="text"
                    maxLength={4}
                    value={initials}
                    onChange={e => setInitials(e.target.value.toUpperCase())}
                    placeholder="MRI"
                    className="w-full pl-7 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs font-mono font-bold text-slate-900 uppercase focus:outline-none focus:border-[#990000]"
                  />
                  <Hash className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                  code
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={facultyCode}
                    onChange={e => setFacultyCode(e.target.value)}
                    placeholder="CSE-FAC-012"
                    className="w-full pl-7 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs font-mono text-slate-900 focus:outline-none focus:border-[#990000]"
                  />
                  <Award className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                  phone
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+880 1712-345678"
                    className="w-full pl-7 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                  />
                  <Phone className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                  designation
                </label>
                <select
                  value={designation}
                  onChange={e => setDesignation(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                >
                  {designationOptions.map(opt => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                  category
                </label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                >
                  <option value="Permanent">Permanent</option>
                  <option value="Contractual">Contractual</option>
                  <option value="Adjunct">Adjunct</option>
                  <option value="Visiting">Visiting</option>
                </select>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => handleProfileSubmit()}
                disabled={isSavingProfile}
                className="px-4 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white font-semibold rounded text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSavingProfile ? 'saving...' : 'save'}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: OFFICE */}
        {activeTab === 'office' && (
          <div className="bg-white border border-slate-200 rounded p-3.5 space-y-3 shadow-2xs">
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                chamber
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={roomNumber}
                  onChange={e => setRoomNumber(e.target.value)}
                  placeholder="Room-402, Academic Building 2"
                  className="w-full pl-7 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                />
                <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                hours
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={officeHours}
                  onChange={e => setOfficeHours(e.target.value)}
                  placeholder="Sun & Tue: 2:00 PM - 4:00 PM"
                  className="w-full pl-7 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                />
                <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
              </div>

              <div className="flex flex-wrap items-center gap-1 mt-1.5">
                {officeHourPresets.map(preset => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleAppendOfficeHour(preset)}
                    className="text-[10px] px-2 py-0.5 rounded bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-[#990000] border border-slate-200 transition-colors cursor-pointer"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                research
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={researchInterests}
                  onChange={e => setResearchInterests(e.target.value)}
                  placeholder="Distributed Systems, Machine Learning"
                  className="w-full pl-7 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                />
                <Sparkles className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="Academic statement..."
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => handleProfileSubmit()}
                disabled={isSavingProfile}
                className="px-4 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white font-semibold rounded text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSavingProfile ? 'saving...' : 'save'}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: SECURITY (NO CURRENT PASSWORD NEEDED) */}
        {activeTab === 'security' && (
          <div className="bg-white border border-slate-200 rounded p-3.5 space-y-3 shadow-2xs">
            {passwordSuccessMsg && (
              <div className="p-2 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{passwordSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3 max-w-md">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 mb-1">
                    new password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="Min 6 chars"
                      className="w-full pl-7 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                    />
                    <Key className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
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
                    confirm password
                  </label>
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                  />
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="px-4 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white font-semibold rounded text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{isUpdatingPassword ? 'updating...' : 'update password'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'posts' && <ProfileJobsHostelManager />}
      </div>
    );
  };

  // =========================================================================
  // REUSABLE QR CODE COMPONENT (REPLACING THE RED BOX AS REQUESTED)
  // =========================================================================
  const renderQrCard = (isMobile = false) => {
    const targetRef = isMobile ? qrRefMobile : qrRefDesktop;

    return (
      <div className="p-3 rounded bg-slate-50 border border-slate-200 space-y-2.5 text-center">
        <div className="flex items-center justify-between text-xs pb-1.5 border-b border-slate-200">
          <span className="font-mono font-bold uppercase text-[10px] text-slate-600 flex items-center gap-1">
            <QrCode className="w-3 h-3 text-[#990000]" />
            <span>profile qr</span>
          </span>
          <a
            href={teacherSeo.path}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-[#990000] hover:underline flex items-center gap-0.5 font-semibold"
          >
            <span>view</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>

        {/* QR Canvas */}
        <div
          ref={targetRef}
          className="p-2 bg-white rounded border border-slate-200 shadow-2xs inline-block mx-auto cursor-pointer"
          onClick={() => handleDownloadQr(isMobile)}
          title="Click to download QR"
        >
          <QRCodeCanvas
            value={teacherSeo.fullUrl}
            size={110}
            level="M"
            marginSize={1}
          />
        </div>

        {/* Action Buttons: Download & Share */}
        <div className="flex items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => handleDownloadQr(isMobile)}
            className="px-2.5 py-1 text-[11px] font-semibold bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded transition-colors flex items-center gap-1 cursor-pointer"
            title="Download QR Image"
          >
            <Download className="w-3 h-3" />
            <span>download</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="px-2.5 py-1 text-[11px] font-semibold bg-[#990000] hover:bg-[#7a0000] text-white rounded transition-colors flex items-center gap-1 cursor-pointer"
            title="Share Profile Link"
          >
            {copiedLink ? <Check className="w-3 h-3 text-white" /> : <Share2 className="w-3 h-3" />}
            <span>{copiedLink ? 'copied' : 'share'}</span>
          </button>
        </div>

        {/* URL Display */}
        <div className="pt-1">
          <p
            onClick={handleCopyLink}
            className="text-[10px] font-mono text-slate-400 hover:text-[#990000] truncate cursor-pointer select-all"
            title={teacherSeo.fullUrl}
          >
            {teacherSeo.fullUrl}
          </p>
        </div>
      </div>
    );
  };

  return (
    <TeacherLayout>
      <div className="space-y-3">
        {/* Mobile Header: Simple text only */}
        <div className="block md:hidden">
          <h1 className="text-sm font-bold text-slate-900 tracking-tight">
            Teacher Profile
          </h1>
        </div>

        {/* Desktop Header: Card with sync & save (hidden on mobile) */}
        <div className="hidden md:flex bg-white border border-slate-200 rounded p-3 items-center justify-between gap-3 shadow-2xs border-t-2 border-t-[#990000]">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight">
              profile
            </h1>
            <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded bg-red-50 text-[#990000] border border-red-200 uppercase">
              {deptCode}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetchingProfile}
              className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium rounded transition-colors flex items-center gap-1 cursor-pointer"
              title="Sync"
            >
              <RefreshCw className={`w-3 h-3 ${isFetchingProfile ? 'animate-spin' : ''}`} />
              <span>sync</span>
            </button>

            <button
              type="button"
              onClick={() => handleProfileSubmit()}
              disabled={isSavingProfile}
              className="px-3.5 py-1 bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-semibold rounded transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3 h-3" />
              <span>{isSavingProfile ? 'saving...' : 'save'}</span>
            </button>
          </div>
        </div>

        {/* ================================================================= */}
        {/* MOBILE VIEW (< md) — MOBILE FIRST PARITY                          */}
        {/* ================================================================= */}
        <div className="block md:hidden space-y-3">
          {/* Header Card */}
          <div className="bg-white rounded border border-slate-200 p-3 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-red-50 border border-[#990000]/20 flex items-center justify-center text-sm font-bold text-[#990000] shrink-0">
                {avatarInitial}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xs font-bold text-slate-900 truncate">
                  {name || 'Faculty Member'}
                </h2>
                <p className="text-[11px] text-[#990000] font-medium truncate">
                  {designation}
                </p>
              </div>
            </div>
          </div>

          {/* Tab Selector */}
          <div className="flex rounded bg-slate-100 p-0.5 border border-slate-200 select-none text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('personal')}
              className={`flex-1 py-1 text-xs font-medium rounded transition-all ${
                activeTab === 'personal'
                  ? 'bg-white text-[#990000] font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              personal
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('office')}
              className={`flex-1 py-1 text-xs font-medium rounded transition-all ${
                activeTab === 'office'
                  ? 'bg-white text-[#990000] font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              office
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`flex-1 py-1 text-xs font-medium rounded transition-all ${
                activeTab === 'security'
                  ? 'bg-white text-[#990000] font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              security
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('posts')}
              className={`flex-1 py-1 text-xs font-medium rounded transition-all ${
                activeTab === 'posts'
                  ? 'bg-white text-[#990000] font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              jobs/hostel
            </button>
          </div>

          {/* Form Content */}
          {renderTabContent(true)}

          {/* QR Card at the bottom on Mobile */}
          <div className="bg-white rounded border border-slate-200 shadow-2xs overflow-hidden">
            {renderQrCard(true)}
          </div>

          {/* Mobile Sign Out */}
          <div className="pt-1">
            <button
              onClick={handleLogout}
              className="w-full py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-red-700 font-medium rounded text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>sign out</span>
            </button>
          </div>
        </div>

        {/* ================================================================= */}
        {/* DESKTOP VIEW (>= md) — 2-COLUMN BIG SCREEN                        */}
        {/* ================================================================= */}
        <div className="hidden md:grid md:grid-cols-12 gap-3 items-start">
          {/* Left Column (Sticky Sidebar ~ 4 of 12) */}
          <div className="md:col-span-4 space-y-3 md:sticky md:top-20">
            <div className="bg-white border border-slate-200 rounded p-3.5 shadow-2xs space-y-3">
              <div className="text-center pb-2.5 border-b border-slate-100">
                <div className="w-12 h-12 rounded-full bg-red-50 border border-[#990000]/20 mx-auto flex items-center justify-center text-base font-bold text-[#990000] mb-1.5">
                  {avatarInitial}
                </div>
                <h2 className="text-xs sm:text-sm font-bold text-slate-900 truncate" title={name}>
                  {name || 'Faculty Member'}
                </h2>
                <p className="text-[11px] text-[#990000] font-semibold mt-0.5">{designation}</p>
                <p className="text-[10px] text-slate-500">{deptName}</p>
              </div>

              {/* Direct Info */}
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between p-1 rounded hover:bg-slate-50">
                  <span className="text-slate-400 text-[10px] uppercase font-mono">chamber</span>
                  <span className="font-semibold text-slate-800 text-[11px] truncate max-w-[150px]">
                    {roomNumber || '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-1 rounded hover:bg-slate-50">
                  <span className="text-slate-400 text-[10px] uppercase font-mono">email</span>
                  <span className="font-semibold text-slate-800 text-[11px] truncate max-w-[150px] font-mono">
                    {email}
                  </span>
                </div>

                <div className="flex items-center justify-between p-1 rounded hover:bg-slate-50">
                  <span className="text-slate-400 text-[10px] uppercase font-mono">phone</span>
                  <span className="font-semibold text-slate-800 text-[11px]">{phone || '—'}</span>
                </div>
              </div>

              {/* QR Code Section (Replaces the red consultation box) */}
              {renderQrCard(false)}

              {/* Sign Out Button */}
              <button
                onClick={handleLogout}
                className="w-full py-1.5 bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-200 text-slate-600 hover:text-red-700 font-medium rounded text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>sign out</span>
              </button>
            </div>
          </div>

          {/* Right Column (Tabs & Form ~ 8 of 12) */}
          <div className="md:col-span-8 space-y-2.5">
            {/* Tab Header with small words */}
            <div className="bg-white border border-slate-200 rounded p-1 flex gap-1 shadow-2xs select-none">
              <button
                type="button"
                onClick={() => setActiveTab('personal')}
                className={`flex-1 py-1.5 text-xs font-medium rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'personal'
                    ? 'bg-[#990000] text-white font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>personal</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('office')}
                className={`flex-1 py-1.5 text-xs font-medium rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'office'
                    ? 'bg-[#990000] text-white font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>office</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('security')}
                className={`flex-1 py-1.5 text-xs font-medium rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'security'
                    ? 'bg-[#990000] text-white font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>security</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('posts')}
                className={`flex-1 py-1.5 text-xs font-medium rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'posts'
                    ? 'bg-[#990000] text-white font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>jobs & hostel</span>
              </button>
            </div>

            {/* Form Panels */}
            {renderTabContent(false)}
          </div>
        </div>
      </div>
    </TeacherLayout>
  );
};

export default TeacherProfilePage;
