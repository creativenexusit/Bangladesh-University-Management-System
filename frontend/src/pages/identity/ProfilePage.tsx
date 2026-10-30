import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { logout, setCredentials } from '../../features/identity/authSlice';
import { useUpdateProfileMutation, useChangePasswordMutation } from '../../features/identity/identityApi';
import { useToast } from '../../components/common/Toast';
import { User, LogOut, RefreshCw, GraduationCap, Lock, Key, CheckCircle2, Eye, EyeOff } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const { user, profile } = useAppSelector(state => state.auth);
  const [updateProfileApi, { isLoading }] = useUpdateProfileMutation();
  const [changePasswordApi, { isLoading: isUpdatingPassword }] = useChangePasswordMutation();

  const [currentBatch, setCurrentBatch] = useState(profile?.currentBatch || '56');
  const [currentSection, setCurrentSection] = useState(profile?.currentSection || 'A');

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState<string | null>(null);

  const handleBatchUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (user?._id) {
        await updateProfileApi({
          userId: user._id,
          currentBatch,
          currentSection,
        }).unwrap();
      }
      if (profile && user) {
        dispatch(
          setCredentials({
            user,
            tokens: { accessToken: 'token', refreshToken: '' },
            profile: {
              ...profile,
              currentBatch,
              currentSection,
            },
          })
        );
      }
      showToast(`Active batch updated to Batch ${currentBatch}`, 'success');
    } catch {
      if (profile && user) {
        dispatch(
          setCredentials({
            user,
            tokens: { accessToken: 'token', refreshToken: '' },
            profile: {
              ...profile,
              currentBatch,
              currentSection,
            },
          })
        );
        showToast(`Active batch set to Batch ${currentBatch}`, 'success');
      }
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      showToast('New password must be at least 6 characters long', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }

    try {
      await changePasswordApi({
        currentPassword: currentPassword.trim(),
        newPassword: newPassword.trim(),
        userId: user?._id,
      }).unwrap();

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccessMsg('Password updated successfully! You can now log in with your new password.');
      showToast('Password updated successfully!', 'success');
      setTimeout(() => setPasswordSuccessMsg(null), 5000);
    } catch (err: any) {
      const errMsg = err?.data?.message || err?.message || 'Failed to update password';
      showToast(errMsg, 'error');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    showToast('Signed out', 'info');
  };

  if (!user) {
    return (
      <div className="p-8 text-center bg-white border border-slate-200 rounded text-slate-500 max-w-md mx-auto">
        Please sign in to view your academic profile.
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-md mx-auto">
      {/* Profile Header */}
      <div className="bg-white border border-slate-200 rounded p-5 text-center border-t-4 border-t-[#990000]">
        <div className="w-14 h-14 rounded bg-red-50 border border-red-200 mx-auto flex items-center justify-center text-lg font-bold text-[#990000] mb-2.5">
          {user.name.charAt(0)}
        </div>
        <h2 className="text-base font-bold text-slate-900">{user.name}</h2>
        <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>

        {profile?.studentId && (
          <div className="mt-1">
            <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded">
              Student ID: {profile.studentId}
            </span>
          </div>
        )}

        <div className="mt-2.5 flex items-center justify-center gap-2">
          <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200">
            {user.role}
          </span>
          <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
            {user.departmentId || 'CSE'}
          </span>
        </div>
      </div>

      {/* Student Batch Switching */}
      {user.role === 'STUDENT' && (
        <div className="bg-white border border-slate-200 rounded p-4 space-y-3">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-[#990000]" />
            <h3 className="text-xs font-bold text-slate-900">Active Routine Batch & Section</h3>
          </div>

          <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded border border-slate-200 text-xs">
            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">Admission Batch</span>
              <span className="font-bold text-slate-800">{profile?.admissionBatch || '56'}</span>
            </div>
            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">Active Routine Batch</span>
              <span className="font-bold text-[#990000]">Batch {profile?.currentBatch || '56'}</span>
            </div>
          </div>

          <form onSubmit={handleBatchUpdate} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
                  Change Batch
                </label>
                <select
                  value={currentBatch}
                  onChange={e => setCurrentBatch(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                >
                  <option value="54">Batch 54</option>
                  <option value="55">Batch 55</option>
                  <option value="56">Batch 56</option>
                  <option value="57">Batch 57</option>
                  <option value="58">Batch 58</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
                  Section
                </label>
                <select
                  value={currentSection}
                  onChange={e => setCurrentSection(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 bg-[#990000] hover:bg-[#7a0000] text-white font-semibold rounded text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Apply Active Batch</span>
            </button>
          </form>
        </div>
      )}

      {/* Change Password Form (Student / Teacher / Admin) */}
      <div className="bg-white border border-slate-200 rounded p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Key className="w-4 h-4 text-[#990000]" />
          <h3 className="text-xs font-bold text-slate-900">Change Account Password</h3>
        </div>

        {passwordSuccessMsg && (
          <div className="p-2.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{passwordSuccessMsg}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-3">
          <div>
            <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
              Current / Default Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Current or default (e.g. student123 / password123)"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
              New Password (Min 6 Characters)
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              placeholder="Enter new strong password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
              Confirm New Password
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              placeholder="Re-type new password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
            />
          </div>

          <button
            type="submit"
            disabled={isUpdatingPassword}
            className="w-full py-2 bg-[#990000] hover:bg-[#7a0000] text-white font-semibold rounded text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{isUpdatingPassword ? 'Updating Password...' : 'Update Password'}</span>
          </button>
        </form>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full py-2 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-[#990000] font-semibold rounded text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        <span>Sign Out from DailyCampus</span>
      </button>
    </div>
  );
};

export default ProfilePage;
