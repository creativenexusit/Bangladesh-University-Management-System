import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  GraduationCap,
  Building2,
  Hash,
  Layers,
  Mail,
  Phone,
  Heart,
  Edit3,
  Save,
  X,
  QrCode,
  Copy,
  Check,
  Printer,
  RotateCcw,
  Camera,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../../common/BrandLogo';
import { CampusRole, ROLE_THEMES, getActiveCampusRole, setActiveCampusRole } from '../CampusTypes';
import { CampusRoleSwitcher } from '../CampusRoleSwitcher';
import { useToast } from '../../common/Toast';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { setCredentials } from '../../../features/identity/authSlice';

interface ProfilePageViewProps {
  role?: CampusRole;
  onBack?: () => void;
  onOpenRoleSwitch?: () => void;
}

export interface StudentProfileData {
  name: string;
  id: string;
  dept: string;
  batch: string;
  section: string;
  email: string;
  phone: string;
  bloodGroup: string;
  avatarUrl?: string;
  designation?: string;
}

const DEFAULT_PROFILE: StudentProfileData = {
  name: 'Md. Nazmul Hasan',
  id: '20230104056',
  dept: 'Computer Science & Engineering',
  batch: '56',
  section: 'A',
  email: 'nazmul.hasan@students.bu.edu.bd',
  phone: '+880 1712-345678',
  bloodGroup: 'B+',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
  designation: 'Undergraduate Student',
};

const DEPARTMENTS_LIST = [
  'Computer Science & Engineering',
  'Electrical & Electronic Engineering',
  'Bachelor of Business Administration',
  'Civil Engineering',
  'English Language & Literature',
  'Pharmacy',
  'Law & Human Rights',
  'Economics',
  'Sociology',
  'Mathematics',
];

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export const ProfilePageView: React.FC<ProfilePageViewProps> = ({
  role,
  onBack,
  onOpenRoleSwitch,
}) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const { user } = useAppSelector(state => state.auth);

  // Active role state
  const [currentRole, setCurrentRole] = useState<CampusRole>(role || getActiveCampusRole());
  const [isRoleSwitcherOpen, setIsRoleSwitcherOpen] = useState(false);
  const theme = ROLE_THEMES[currentRole];
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Listen for role changes
  useEffect(() => {
    const handleRoleChange = () => {
      setCurrentRole(getActiveCampusRole());
    };
    window.addEventListener('campus_role_change', handleRoleChange);
    return () => window.removeEventListener('campus_role_change', handleRoleChange);
  }, []);

  const handleBack = onBack || (() => navigate('/'));

  // Load saved profile or fallback to defaults
  const [profile, setProfile] = useState<StudentProfileData>(() => {
    try {
      const saved = localStorage.getItem('dailycampus_user_profile');
      if (saved) {
        return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback
    }
    return DEFAULT_PROFILE;
  });

  // Edit Mode state & buffer
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<StudentProfileData>(profile);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  const copyToClipboard = (text: string, keyName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyName);
    showToast(`Copied ${keyName} to clipboard`, 'success');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleInputChange = (field: keyof StudentProfileData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showToast('Image size must be less than 2MB', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onload = event => {
      const result = event.target?.result as string;
      if (result) {
        setFormData(prev => ({ ...prev, avatarUrl: result }));
        showToast('Photo uploaded successfully', 'info');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.id.trim()) {
      showToast('Name and ID cannot be empty', 'error');
      return;
    }

    const updated: StudentProfileData = {
      ...formData,
      name: formData.name.trim(),
      id: formData.id.trim(),
      batch: formData.batch.trim(),
      section: formData.section.trim().toUpperCase(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      bloodGroup: formData.bloodGroup.trim(),
    };

    setProfile(updated);
    try {
      localStorage.setItem('dailycampus_user_profile', JSON.stringify(updated));
      window.dispatchEvent(new Event('campus_profile_updated'));

      if (user) {
        dispatch(
          setCredentials({
            user: { ...user, name: updated.name, departmentId: updated.dept },
            tokens: { accessToken: 'token', refreshToken: '' },
            profile: updated,
          })
        );
      }
    } catch {}

    setIsEditing(false);
    showToast('Profile updated successfully!', 'success');
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };

  const handleResetToDefault = () => {
    if (window.confirm('Reset profile to default student values?')) {
      setProfile(DEFAULT_PROFILE);
      setFormData(DEFAULT_PROFILE);
      localStorage.setItem('dailycampus_user_profile', JSON.stringify(DEFAULT_PROFILE));
      window.dispatchEvent(new Event('campus_profile_updated'));
      setIsEditing(false);
      showToast('Profile reset to default', 'info');
    }
  };

  const getInitials = (fullName: string) => {
    const parts = fullName.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return fullName.slice(0, 2).toUpperCase() || 'BU';
  };

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] flex flex-col font-sans select-none pb-24 md:pb-12">
      {/* 1. Header Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-2.5">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleBack}
              className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 shrink-0 transition-colors cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                {currentRole === 'teacher' ? 'Faculty Profile' : 'Student Profile'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing ? (
              <>
                <button
                  onClick={() => window.print()}
                  className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
                  title="Print ID Card"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold text-white bg-[#990000] hover:bg-[#7a0000] transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              </>
            ) : (
              <button
                onClick={handleCancel}
                className="flex items-center gap-1 px-3 py-1.5 rounded text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. Main Content Container */}
      <main className="w-full max-w-xl mx-auto px-4 py-4 space-y-3.5">
        {/* ========================================================================= */}
        {/* 3D FLIPPABLE DIGITAL ID CARD (Click anywhere on card to flip)             */}
        {/* ========================================================================= */}
        <div className="space-y-2">
          <div
            className="relative w-full aspect-[1.62] sm:aspect-[1.66] cursor-pointer select-none group"
            style={{ perspective: '1200px' }}
            onClick={() => setIsFlipped(prev => !prev)}
            title="Click card to flip"
          >
            <div
              className={`w-full h-full relative transition-transform duration-700 rounded-lg [transform-style:preserve-3d] ${
                isFlipped ? '[transform:rotateY(180deg)]' : ''
              }`}
            >
              {/* ================= CARD FRONT ================= */}
              <div
                className="absolute inset-0 w-full h-full rounded-lg p-5 bg-[#990000] text-white flex flex-col justify-between overflow-hidden [backface-visibility:hidden] border border-[#7a0000]"
              >
                {/* Top Row: Institution + Role */}
                <div className="relative z-10 flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded bg-white p-1 flex items-center justify-center shrink-0">
                      <BrandLogo className="w-full h-full object-contain" />
                    </div>
                    <div>
                      <span className="text-[9px] font-mono tracking-widest text-white/80 uppercase block font-semibold leading-tight">
                        Bangladesh University
                      </span>
                      <h2 className="text-xs font-black tracking-tight leading-tight block text-white">
                        DIGITAL SMART ID
                      </h2>
                    </div>
                  </div>

                  <span className="text-[9px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded border border-white/25 uppercase tracking-wider">
                    {currentRole}
                  </span>
                </div>

                {/* Middle Row: Photo + Primary Info + Mini QR */}
                <div className="relative z-10 my-auto flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative shrink-0">
                      {profile.avatarUrl ? (
                        <img
                          src={profile.avatarUrl}
                          alt={profile.name}
                          className="w-14 h-14 rounded object-cover border border-white/40"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded bg-white text-slate-900 flex items-center justify-center font-bold text-lg border border-white/40">
                          {getInitials(profile.name)}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-white leading-tight truncate">
                        {profile.name}
                      </h3>
                      <p className="text-xs font-mono font-bold text-white/90 mt-0.5">
                        ID: {profile.id}
                      </p>
                      <p className="text-[11px] text-white/80 truncate mt-0.5 font-medium">
                        {profile.dept}
                      </p>
                    </div>
                  </div>

                  {/* Clickable Mini QR for instant scanning */}
                  <div
                    onClick={e => {
                      e.stopPropagation();
                      setIsQrModalOpen(true);
                    }}
                    className="p-1.5 bg-white rounded shrink-0 cursor-pointer hover:bg-slate-50 transition-colors"
                    title="Click to zoom QR pass"
                  >
                    <QrCode className="w-9 h-9 text-slate-900" />
                  </div>
                </div>

                {/* Bottom Row: 3 Quick Metrics (Batch, Section, Blood Group) */}
                <div className="relative z-10 pt-2.5 border-t border-white/20 grid grid-cols-3 gap-2 text-center text-xs">
                  <div>
                    <span className="text-[9px] text-white/70 block uppercase tracking-wider font-semibold">
                      Batch
                    </span>
                    <span className="font-bold text-white">{profile.batch || '—'}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-white/70 block uppercase tracking-wider font-semibold">
                      Section
                    </span>
                    <span className="font-bold text-white">{profile.section || '—'}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-white/70 block uppercase tracking-wider font-semibold">
                      Blood Group
                    </span>
                    <span className="font-bold text-white">{profile.bloodGroup || '—'}</span>
                  </div>
                </div>
              </div>

              {/* ================= CARD BACK ================= */}
              <div
                className="absolute inset-0 w-full h-full rounded-lg p-5 text-slate-800 bg-slate-50 flex flex-col justify-between overflow-hidden [transform:rotateY(180deg)] [backface-visibility:hidden] border border-slate-300"
              >
                {/* Magnetic Stripe across top */}
                <div className="absolute top-4 inset-x-0 h-8 bg-slate-900 flex items-center px-4">
                  <div className="w-full h-[1px] bg-white/20" />
                </div>

                <div className="pt-9 flex items-start justify-between gap-3">
                  {/* Terms & Hotlines */}
                  <div className="space-y-1 flex-1 text-[9px] text-slate-600 leading-snug">
                    <p className="font-bold text-slate-900">
                      Property of Bangladesh University
                    </p>
                    <p className="text-[8px] text-slate-500">
                      This smart card is non-transferable. If found, please return to the Office of the Registrar.
                    </p>
                    <div className="pt-0.5 font-mono text-[8px] text-slate-700">
                      <span>Helpline: +880 1755-559300 • Ext. 104</span>
                      <br />
                      <span className="font-bold text-[#990000]">Emergency Blood: {profile.bloodGroup}</span>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div
                    onClick={e => {
                      e.stopPropagation();
                      setIsQrModalOpen(true);
                    }}
                    className="p-1 bg-white rounded border border-slate-300 flex flex-col items-center shrink-0 hover:bg-slate-100 transition-colors"
                    title="Click to zoom QR pass"
                  >
                    <QrCode className="w-10 h-10 text-slate-900" />
                    <span className="text-[7px] font-mono font-bold text-slate-600">
                      SCAN
                    </span>
                  </div>
                </div>

                {/* Bottom Bar: Registrar Signature + Barcode */}
                <div className="pt-2 border-t border-slate-300 flex items-end justify-between">
                  <div>
                    <span className="text-[8px] font-mono text-slate-400 block">
                      UID: BU-RFID-99482104
                    </span>
                    <span className="text-[9px] font-mono font-bold text-slate-800">
                      VALID THRU: 12/2027
                    </span>
                  </div>

                  <div className="text-right">
                    <div className="italic font-serif text-slate-800 font-bold text-[11px] leading-none mb-0.5 border-b border-slate-400 pb-0.5">
                      Jahangir Alam
                    </div>
                    <span className="text-[7px] uppercase font-bold text-slate-500 block">
                      Registrar Signature
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Flip Button Helper */}
          <div className="flex items-center justify-center">
            <button
              onClick={() => setIsFlipped(prev => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 text-slate-500" />
              <span>{isFlipped ? 'Show Card Front' : 'Click to flip Card'}</span>
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* EDIT FORM OR VIEW DETAILS                                                 */}
        {/* ========================================================================= */}
        {isEditing ? (
          /* EDIT FORM: ONLY THE ESSENTIAL FIELDS */
          <form
            onSubmit={handleSave}
            className="bg-white rounded p-4 border border-slate-200 space-y-3.5"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-slate-700" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Edit Profile Details
                </h3>
              </div>
              <span className="text-[10px] text-slate-400 font-medium">Essential fields only</span>
            </div>

            {/* Photo Upload Row */}
            <div className="flex items-center gap-3.5 p-3 rounded bg-slate-50 border border-slate-200">
              <div className="w-12 h-12 rounded overflow-hidden bg-white border border-slate-200 shrink-0 flex items-center justify-center font-bold text-slate-700">
                {formData.avatarUrl ? (
                  <img
                    src={formData.avatarUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getInitials(formData.name)
                )}
              </div>
              <div className="flex-1">
                <span className="text-xs font-bold text-slate-900 block">ID Photo</span>
                <span className="text-[10px] text-slate-400 block mb-1">
                  Upload a clear passport-style picture
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[11px] font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Camera className="w-3 h-3 text-slate-600" />
                  <span>Upload Image</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </div>
            </div>

            {/* Field 1: Full Name */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Full Name (নাম)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => handleInputChange('name', e.target.value)}
                  required
                  placeholder="e.g. Md. Nazmul Hasan"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors"
                />
              </div>
            </div>

            {/* Field 2: Student ID */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Student ID (আইডি)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={formData.id}
                  onChange={e => handleInputChange('id', e.target.value)}
                  required
                  placeholder="e.g. 20230104056"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded text-xs sm:text-sm font-mono font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors"
                />
              </div>
            </div>

            {/* Field 3: Department */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Department (বিভাগ)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Building2 className="w-4 h-4" />
                </div>
                <select
                  value={formData.dept}
                  onChange={e => handleInputChange('dept', e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors cursor-pointer"
                >
                  {DEPARTMENTS_LIST.map(deptName => (
                    <option key={deptName} value={deptName}>
                      {deptName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Field 4 & 5: Batch and Section */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Batch (ব্যাচ)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Hash className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={formData.batch}
                    onChange={e => handleInputChange('batch', e.target.value)}
                    placeholder="e.g. 56"
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Section (সেকশন)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Layers className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={formData.section}
                    onChange={e => handleInputChange('section', e.target.value)}
                    placeholder="e.g. A"
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors uppercase"
                  />
                </div>
              </div>
            </div>

            {/* Field 6: Email */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Institutional Email (ইমেইল)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => handleInputChange('email', e.target.value)}
                  placeholder="e.g. student@students.bu.edu.bd"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded text-xs sm:text-sm font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors"
                />
              </div>
            </div>

            {/* Field 7: Phone */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Phone Number (ফোন নম্বর)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={e => handleInputChange('phone', e.target.value)}
                  placeholder="e.g. +880 1712-345678"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded text-xs sm:text-sm font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors"
                />
              </div>
            </div>

            {/* Field 8: Blood Group */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Blood Group (রক্তের গ্রুপ)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Heart className="w-4 h-4" />
                </div>
                <select
                  value={formData.bloodGroup}
                  onChange={e => handleInputChange('bloodGroup', e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors cursor-pointer"
                >
                  {BLOOD_GROUPS.map(bg => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Form Actions */}
            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2 rounded text-white text-xs font-bold bg-[#990000] hover:bg-[#7a0000] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Profile</span>
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="py-2 px-4 rounded text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          /* ========================================================================= */
          /* VIEW MODE: MINIMAL, CLEAN, PROFESSIONAL DETAILS CARD                      */
          /* ========================================================================= */
          <div className="bg-white rounded p-4 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Academic & Contact Records
              </h3>
              <button
                onClick={() => setIsEditing(true)}
                className="text-[11px] font-bold text-[#990000] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>

            {/* Detail Rows */}
            <div className="space-y-2 text-xs">
              {/* Name */}
              <div className="flex items-center justify-between py-2 border-b border-slate-50">
                <div className="flex items-center gap-2 text-slate-500">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="font-medium">Full Name</span>
                </div>
                <span className="font-bold text-slate-900 text-right">{profile.name}</span>
              </div>

              {/* ID with Copy */}
              <div className="flex items-center justify-between py-2 border-b border-slate-50">
                <div className="flex items-center gap-2 text-slate-500">
                  <GraduationCap className="w-4 h-4 text-slate-400" />
                  <span className="font-medium">Student ID</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-bold text-slate-900">{profile.id}</span>
                  <button
                    onClick={() => copyToClipboard(profile.id, 'ID')}
                    className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                    title="Copy ID"
                  >
                    {copiedKey === 'ID' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Department */}
              <div className="flex items-center justify-between py-2 border-b border-slate-50">
                <div className="flex items-center gap-2 text-slate-500">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <span className="font-medium">Department</span>
                </div>
                <span className="font-bold text-slate-900 text-right max-w-[240px] truncate">
                  {profile.dept}
                </span>
              </div>

              {/* Batch & Section 2-Column Pill */}
              <div className="grid grid-cols-2 gap-2.5 py-1">
                <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
                    <Hash className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold uppercase font-mono">Batch</span>
                  </div>
                  <span className="font-bold text-slate-900 text-sm">
                    {profile.batch ? `${profile.batch}th Batch` : '—'}
                  </span>
                </div>

                <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold uppercase font-mono">Section</span>
                  </div>
                  <span className="font-bold text-slate-900 text-sm">
                    {profile.section ? `Section ${profile.section}` : '—'}
                  </span>
                </div>
              </div>

              {/* Email with Copy */}
              <div className="flex items-center justify-between py-2 border-b border-slate-50">
                <div className="flex items-center gap-2 text-slate-500">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span className="font-medium">Email</span>
                </div>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono text-slate-800 text-right truncate max-w-[210px]">
                    {profile.email}
                  </span>
                  <button
                    onClick={() => copyToClipboard(profile.email, 'Email')}
                    className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                    title="Copy Email"
                  >
                    {copiedKey === 'Email' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-center justify-between py-2 border-b border-slate-50">
                <div className="flex items-center gap-2 text-slate-500">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span className="font-medium">Phone</span>
                </div>
                <span className="font-mono font-semibold text-slate-800 text-right">
                  {profile.phone}
                </span>
              </div>

              {/* Blood Group */}
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2 text-slate-500">
                  <Heart className="w-4 h-4 text-red-500" />
                  <span className="font-medium">Blood Group</span>
                </div>
                <span className="font-bold text-[#990000] bg-red-50 px-2 py-0.5 rounded border border-red-200">
                  {profile.bloodGroup}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 3. Footer Options: Reset & Switch Role */}
        <div className="flex items-center justify-between px-2 pt-1 text-xs">
          <button
            onClick={handleResetToDefault}
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Default</span>
          </button>

          <button
            onClick={onOpenRoleSwitch || (() => setIsRoleSwitcherOpen(true))}
            className="inline-flex items-center gap-1.5 text-[#990000] hover:text-[#7a0000] font-bold transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Switch Role</span>
          </button>
        </div>
      </main>

      {/* QR Code Pass Zoom Modal */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded w-full max-w-xs p-5 border border-slate-200 text-center space-y-3 relative">
            <button
              onClick={() => setIsQrModalOpen(false)}
              className="absolute top-3.5 right-3.5 w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center border border-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-3 bg-slate-50 rounded border border-slate-200 inline-block">
              <QrCode className="w-36 h-36 text-slate-900 mx-auto" />
            </div>

            <div>
              <span className="text-xs font-mono font-bold text-slate-900 block">
                {profile.id}
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Scan for instant gate and library verification
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Role Switcher Modal */}
      <CampusRoleSwitcher
        isOpen={isRoleSwitcherOpen}
        activeRole={currentRole}
        onSelectRole={newRole => {
          setActiveCampusRole(newRole);
          setCurrentRole(newRole);
          setIsRoleSwitcherOpen(false);
          showToast(`Role switched to ${newRole.toUpperCase()}`, 'info');
        }}
        onClose={() => setIsRoleSwitcherOpen(false)}
      />
    </div>
  );
};

export default ProfilePageView;
