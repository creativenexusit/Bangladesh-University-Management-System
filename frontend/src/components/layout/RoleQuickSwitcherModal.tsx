import React from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { setCredentials } from '../../features/identity/authSlice';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../common/BrandLogo';
import {
  GraduationCap,
  Users,
  ShieldCheck,
  BookOpen,
  X,
  Check,
  Sparkles,
} from 'lucide-react';

interface RoleQuickSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoleQuickSwitcherModal: React.FC<RoleQuickSwitcherModalProps> = ({
  isOpen,
  onClose,
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector(state => state.auth);

  if (!isOpen) return null;

  const roles = [
    {
      id: 'STUDENT',
      name: 'Rahim Ahmed',
      roleTitle: 'Undergraduate Student',
      sectionPath: '/student',
      badge: 'Batch 56 (Sec A)',
      icon: GraduationCap,
      color: 'bg-red-50 text-red-700 border-red-200',
      mockData: {
        user: {
          _id: 'demo_student',
          name: 'Rahim Ahmed',
          email: 'student@dailycampus.edu',
          role: 'STUDENT' as const,
          departmentRole: 'NONE' as const,
          departmentId: 'cse_dept',
          isFirstLogin: false,
        },
        profile: {
          studentId: '20230104056',
          admissionBatch: '56',
          currentBatch: '56',
          currentSection: 'A',
          passingYear: 2027,
        },
      },
    },
    {
      id: 'TEACHER',
      name: 'Prof. Rafiqul Islam',
      roleTitle: 'Faculty Member',
      sectionPath: '/teacher',
      badge: 'Assigned: 4 Classes',
      icon: Users,
      color: 'bg-slate-100 text-slate-800 border-slate-200',
      mockData: {
        user: {
          _id: 'demo_teacher',
          name: 'Prof. Rafiqul Islam',
          email: 'teacher@dailycampus.edu',
          role: 'TEACHER' as const,
          departmentRole: 'NONE' as const,
          departmentId: 'cse_dept',
          isFirstLogin: false,
        },
        profile: {
          designation: 'Associate Professor',
          facultyId: 'FAC-CSE-012',
        },
      },
    },
    {
      id: 'DEPT_ADMIN',
      name: 'Dr. Mahmudul Hasan',
      roleTitle: 'Department Head & Coordinator',
      sectionPath: '/deptment/cse',
      badge: 'Dept: CSE',
      icon: BookOpen,
      color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      mockData: {
        user: {
          _id: 'demo_coordinator',
          name: 'Dr. Mahmudul Hasan',
          email: 'coordinator@dailycampus.edu',
          role: 'DEPT_ADMIN' as const,
          departmentRole: 'COORDINATOR' as const,
          departmentId: 'cse_dept',
          isFirstLogin: false,
        },
        profile: {
          designation: 'Department Head & Coordinator',
        },
      },
    },
    {
      id: 'CENTRAL_ADMIN',
      name: 'Central Super Admin',
      roleTitle: 'Central University Administrator',
      sectionPath: '/admin',
      badge: 'Full Root Access',
      icon: ShieldCheck,
      color: 'bg-red-50 text-red-800 border-red-200',
      mockData: {
        user: {
          _id: 'demo_central_admin',
          name: 'Central Super Admin',
          email: 'admin@dailycampus.edu',
          role: 'CENTRAL_ADMIN' as const,
          departmentRole: 'NONE' as const,
          departmentId: null,
          isFirstLogin: false,
        },
        profile: {
          designation: 'University System Administrator',
        },
      },
    },
  ];

  const handleSelectRole = (r: (typeof roles)[0]) => {
    dispatch(
      setCredentials({
        user: r.mockData.user,
        profile: r.mockData.profile,
        tokens: {
          accessToken: 'mock_jwt_token',
          refreshToken: 'mock_refresh_token',
        },
      })
    );
    navigate(r.sectionPath);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white border border-slate-200 rounded w-full max-w-lg p-5 relative border-t-4 border-t-[#990000]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded bg-white border border-slate-200 p-1 flex items-center justify-center">
            <BrandLogo className="w-full h-full object-contain" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Switch Role / Preview Section</h3>
        </div>
        <p className="text-xs text-slate-500 mb-3.5">
          Select a role to test student features, teacher attendance, routine matrix, or administrative controls.
        </p>

        <div className="space-y-2">
          {roles.map(r => {
            const Icon = r.icon;
            const isCurrent = user?.role === r.id;

            return (
              <div
                key={r.id}
                onClick={() => handleSelectRole(r)}
                className={`cursor-pointer p-3 rounded border transition-colors flex items-center justify-between ${
                  isCurrent
                    ? 'bg-red-50 border-[#990000]'
                    : 'bg-white border-slate-200 hover:border-[#990000] hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded border flex items-center justify-center ${r.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{r.name}</span>
                      {isCurrent && (
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-red-100 text-[#990000] border border-red-200">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500">{r.roleTitle}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-slate-500 hidden sm:inline">
                    {r.badge}
                  </span>
                  {isCurrent ? (
                    <div className="w-5 h-5 rounded bg-[#990000] text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  ) : (
                    <span className="text-xs font-semibold text-[#990000] hover:underline">
                      Switch &rarr;
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3.5 pt-2.5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Public access without role:</span>
          <button
            onClick={() => {
              navigate('/');
              onClose();
            }}
            className="text-[#990000] font-semibold hover:underline"
          >
            Go to Common Portal &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};
