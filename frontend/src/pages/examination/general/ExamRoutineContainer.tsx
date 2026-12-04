import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Calendar,
  Building2,
  GraduationCap,
  UserCheck,
  Search,
} from 'lucide-react';
import { useAppSelector } from '../../../app/hooks';
import { useGetExamRoutinesQuery, ExamRoutineSlotItem } from '../../../features/examination/examRoutineApi';
import { cacheOfflineData, getOfflineData } from '../../../services/offlineSyncManager';
import { GeneralExamRoutine } from './GeneralExamRoutine';
import { StudentExamRoutine } from './StudentExamRoutine';
import { TeacherExamRoutine } from './TeacherExamRoutine';
import excelExamData from '../../../features/admin/excelExamData.json';

const CAMPUS_DEPARTMENTS = [
  { code: 'CSE', name: 'Computer Science & Engineering' },
  { code: 'EEE', name: 'Electrical & Electronic Engineering' },
  { code: 'BBA', name: 'Business Administration' },
  { code: 'CE', name: 'Civil Engineering' },
  { code: 'LAW', name: 'Department of Law' },
  { code: 'ENG', name: 'Department of English' },
  { code: 'ARCH', name: 'Department of Architecture' },
  { code: 'PHARM', name: 'Department of Pharmacy' },
  { code: 'MATH', name: 'Department of Mathematics' },
  { code: 'TE', name: 'Textile Engineering' },
];

export const ExamRoutineContainer: React.FC = () => {
  const navigate = useNavigate();
  const params = useParams<{ deptCode?: string; batch?: string; section?: string }>();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  // URL parameters
  const routeDept = (params.deptCode || '').replace(/^dept[=-]/i, '').toUpperCase();

  const [selectedDept, setSelectedDept] = useState<string>(routeDept || 'CSE');
  const [selectedSessionType, setSelectedSessionType] = useState<'Midterm' | 'Final' | 'ALL'>('Midterm');
  const [searchQuery, setSearchQuery] = useState('');

  // Authentication & Role detection
  const isStudent = user?.role === 'STUDENT' || (user as any)?.roles?.includes('STUDENT');
  const isTeacher = user?.role === 'TEACHER' || (user as any)?.roles?.includes('TEACHER');
  const isLoggedIn = Boolean(isAuthenticated && user);

  // If not logged in -> always 'general'
  // If logged in -> can switch between 'general' and 'my-exam'
  const [activeTab, setActiveTab] = useState<'general' | 'my-exam'>('general');

  // Sync selectedDept when URL parameter changes
  useEffect(() => {
    if (routeDept && routeDept !== selectedDept) {
      setSelectedDept(routeDept);
    }
  }, [routeDept, selectedDept]);

  // Real backend query + offline Dexie cache
  const { data: apiData } = useGetExamRoutinesQuery();
  const [offlineExams, setOfflineExams] = useState<ExamRoutineSlotItem[]>([]);

  useEffect(() => {
    if (apiData?.exams && apiData.exams.length > 0) {
      cacheOfflineData('cachedExamRoutines', 'all_exams', apiData.exams);
    } else {
      getOfflineData<ExamRoutineSlotItem[]>('cachedExamRoutines', 'all_exams').then((cached) => {
        if (cached && cached.length > 0) setOfflineExams(cached);
      });
    }
  }, [apiData]);

  // Unified routine items (from DB -> offline Dexie cache -> fallback Excel parsed data)
  const allExams: ExamRoutineSlotItem[] = useMemo(() => {
    const source =
      apiData?.exams && apiData.exams.length > 0
        ? apiData.exams
        : offlineExams.length > 0
          ? offlineExams
          : (excelExamData as any[]);

    return source.map((item) => ({
      ...item,
      departmentCode: item.departmentCode || item.deptCode || 'CSE',
    })) as unknown as ExamRoutineSlotItem[];
  }, [apiData, offlineExams]);

  // Filtered by department and session type
  const deptExams = useMemo(() => {
    return allExams.filter((e) => {
      const dept = (e.departmentCode || (e as any).deptCode || 'CSE').toUpperCase();
      const targetDept = (selectedDept || 'CSE').toUpperCase();
      const matchDept = selectedDept === 'ALL' || dept === targetDept;
      const matchSession =
        selectedSessionType === 'ALL' ||
        (e.sessionType || 'Midterm').toLowerCase() === (selectedSessionType || 'Midterm').toLowerCase();
      return matchDept && matchSession;
    });
  }, [allExams, selectedDept, selectedSessionType]);

  return (
    <div className="w-full min-h-[calc(100vh-64px)] bg-[#f8fafc] flex flex-col font-sans select-none pb-24">
      <div className="w-full max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-6 flex-1 space-y-4">
        {/* ── 1. CLEAN TOP ACTION BAR (No Admin Button) ────────────────────────── */}
        <div className="flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-50 text-[#990000] border border-red-100 flex items-center justify-center font-bold shadow-2xs shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
                Exam Routine
                <span className="text-[10px] sm:text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                  Fall 2026
                </span>
              </h1>
            </div>
          </div>

          {/* Midterm vs Final Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs font-bold shrink-0">
            <button
              type="button"
              onClick={() => setSelectedSessionType('Midterm')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                selectedSessionType === 'Midterm'
                  ? 'bg-white text-[#990000] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mid Term
            </button>
            <button
              type="button"
              onClick={() => setSelectedSessionType('Final')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                selectedSessionType === 'Final'
                  ? 'bg-white text-[#990000] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Final Term
            </button>
          </div>
        </div>

        {/* ── 2. CONDITIONAL TAB SWITCHER (Only rendered when user is logged in) ── */}
        {isLoggedIn && (
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto no-scrollbar print:hidden">
            {/* General Routine Tab */}
            <button
              type="button"
              onClick={() => setActiveTab('general')}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'general'
                  ? 'bg-white text-[#990000] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>General Routine</span>
            </button>

            {/* My Exam Tab (Personalized for Student or Teacher) */}
            <button
              type="button"
              onClick={() => setActiveTab('my-exam')}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'my-exam'
                  ? 'bg-white text-[#990000] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isTeacher ? (
                <UserCheck className="w-3.5 h-3.5" />
              ) : (
                <GraduationCap className="w-3.5 h-3.5" />
              )}
              <span>My Exam</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </button>
          </div>
        )}

        {/* ── 3. SAME-LINE DEPARTMENT DROPDOWN + SEARCH BOX (When in General) ─── */}
        {activeTab === 'general' && (
          <div className="flex items-center gap-2 print:hidden">
            {/* Department Dropdown (Code Only) */}
            <div className="w-24 sm:w-28 shrink-0">
              <select
                value={selectedDept}
                onChange={(e) => {
                  setSelectedDept(e.target.value);
                  navigate(`/exam/${e.target.value.toLowerCase()}`);
                }}
                className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:border-[#990000] shadow-2xs cursor-pointer"
              >
                {CAMPUS_DEPARTMENTS.map((dept) => (
                  <option key={dept.code} value={dept.code}>
                    {dept.code}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Box */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search course code, title, batch, room..."
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#990000] shadow-2xs transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2 text-xs text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── 4. CONTENT RENDERING ────────────────────────────────────────────── */}
        <div>
          {activeTab === 'general' && (
            <GeneralExamRoutine
              exams={deptExams}
              selectedDept={selectedDept}
              searchQuery={searchQuery}
            />
          )}

          {activeTab === 'my-exam' && (
            isTeacher ? (
              <TeacherExamRoutine
                exams={allExams}
                selectedDept={selectedDept}
              />
            ) : (
              <StudentExamRoutine
                exams={deptExams}
                selectedDept={selectedDept}
              />
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default ExamRoutineContainer;