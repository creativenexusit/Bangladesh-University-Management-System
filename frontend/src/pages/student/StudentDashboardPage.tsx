import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { setCredentials } from '../../features/identity/authSlice';
import { BrandLogo } from '../../components/common/BrandLogo';
import { StudentHeader } from './components/StudentHeader';
import { StudentStatsGrid } from './components/StudentStatsGrid';
import { StudentUpcomingClassCard } from './components/StudentUpcomingClassCard';
import { StudentQuickActions } from './components/StudentQuickActions';
import { StudentEnrolledCoursesCard } from './components/StudentEnrolledCoursesCard';
import { AdaptiveMobileAppView } from '../../components/mobile/AdaptiveMobileAppView';
import { LogIn, Sparkles, Smartphone, LayoutDashboard } from 'lucide-react';

export const StudentDashboardPage: React.FC = () => {
  const { user, profile } = useAppSelector(state => state.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleDemoStudentLogin = () => {
    dispatch(
      setCredentials({
        user: {
          _id: 'demo_student',
          name: 'Rahim Ahmed',
          email: 'student@dailycampus.edu',
          role: 'STUDENT',
          departmentRole: 'NONE',
          departmentId: 'cse_dept',
          isFirstLogin: false,
        },
        tokens: {
          accessToken: 'mock_jwt_token',
          refreshToken: 'mock_refresh_token',
        },
        profile: {
          studentId: '20230104056',
          admissionBatch: '56',
          currentBatch: '56',
          currentSection: 'A',
          passingYear: 2027,
        },
      })
    );
  };

  if (!user) {
    return (
      <div className="bg-white border border-slate-200 rounded-md p-6 md:p-8 text-center max-w-lg mx-auto my-6 space-y-4 border-t-4 border-t-[#990000]">
        <div className="w-14 h-14 rounded bg-white border border-slate-200 p-2 mx-auto flex items-center justify-center">
          <BrandLogo className="w-full h-full object-contain" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900">Student Portal Authentication</h3>
          <p className="text-xs text-slate-500 mt-1">
            Please sign in with your student credentials or use the instant demo student account.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={handleDemoStudentLogin}
            className="w-full sm:w-auto px-4 py-2 bg-[#990000] hover:bg-[#7a0000] text-white font-semibold rounded text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>1-Click Demo Student (Rahim Ahmed)</span>
          </button>
          <button
            onClick={() => navigate('/login')}
            className="w-full sm:w-auto px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In Page</span>
          </button>
        </div>
      </div>
    );
  }

  const [viewMode, setViewMode] = useState<'app' | 'classic'>('app');

  return (
    <div className="space-y-4">
      {/* View Mode Toggle Header */}
      <div className="flex items-center justify-between bg-white border border-slate-200 rounded p-2.5 px-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700">Display Layout:</span>
        </div>
        <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded border border-slate-200">
          <button
            onClick={() => setViewMode('app')}
            className={`px-3 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              viewMode === 'app'
                ? 'bg-[#990000] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile App View</span>
          </button>
          <button
            onClick={() => setViewMode('classic')}
            className={`px-3 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              viewMode === 'classic'
                ? 'bg-white text-slate-900 border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Classic Portal</span>
          </button>
        </div>
      </div>

      {viewMode === 'app' ? (
        <div className="py-2 flex justify-center">
          <AdaptiveMobileAppView />
        </div>
      ) : (
        <div className="space-y-5">
          <StudentHeader
            studentName={user?.name || 'Student'}
            studentId={profile?.studentId || '20230104056'}
            currentBatch={profile?.currentBatch || '56'}
            currentSection={profile?.currentSection || 'A'}
            admissionBatch={profile?.admissionBatch || '56'}
          />
          <StudentStatsGrid />
          <StudentUpcomingClassCard onViewRoutine={() => navigate('/student/routine')} />
          <StudentEnrolledCoursesCard onSelectCourse={(code) => navigate(`/student/courses/${encodeURIComponent(code)}`)} />
          <StudentQuickActions onNavigateTab={tab => navigate(`/student/${tab}`)} />
        </div>
      )}
    </div>
  );
};

export default StudentDashboardPage;
