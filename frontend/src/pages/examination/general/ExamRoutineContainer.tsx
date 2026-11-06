import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  Calendar,
  Clock,
  DoorOpen,
  UserCheck,
  GraduationCap,
  FileSpreadsheet,
  Building2,
  Sparkles,
  Settings,
  ChevronRight,
  Search,
} from 'lucide-react';
import { useAppSelector } from '../../../app/hooks';
import { useGetExamRoutinesQuery, ExamRoutineSlotItem } from '../../../features/examination/examRoutineApi';
import { StudentExamRoutine } from './StudentExamRoutine';
import { TeacherExamRoutine } from './TeacherExamRoutine';
import { PublicExamRoutine } from './PublicExamRoutine';
import excelExamData from '../../../features/admin/excelExamData.json';

export const ExamRoutineContainer: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ deptCode?: string; batch?: string; section?: string }>();
  const { user } = useAppSelector((state) => state.auth);

  // URL parameters
  const routeDept = (params.deptCode || '').replace(/^dept[=-]/i, '').toUpperCase();
  const routeBatch = (params.batch || '').replace(/^batch[=-]/i, '');
  const routeSection = (params.section || '').replace(/^section[=-]/i, '').toUpperCase();

  const [selectedDept, setSelectedDept] = useState<string>(routeDept || 'CSE');
  const [selectedSessionType, setSelectedSessionType] = useState<'Midterm' | 'Final' | 'ALL'>('Midterm');
  const [activeTab, setActiveTab] = useState<'student' | 'sheets' | 'teacher'>('student');
  const [searchQuery, setSearchQuery] = useState('');

  // Determine user roles
  const isPrivileged = user?.role === 'CENTRAL_ADMIN' || user?.role === 'DEPT_ADMIN';

  // Real backend query
  const { data: apiData } = useGetExamRoutinesQuery();

  // Unified items (DB or fallback to Excel parsed data, no synthetic random data)
  const allExams: ExamRoutineSlotItem[] = useMemo(() => {
    if (apiData?.exams && apiData.exams.length > 0) {
      return apiData.exams.map((item) => ({
        ...item,
        departmentCode: item.departmentCode || item.deptCode || 'CSE',
      }));
    }
    return (excelExamData as any[]).map((item) => ({
      ...item,
      departmentCode: item.departmentCode || item.deptCode || 'CSE',
    })) as unknown as ExamRoutineSlotItem[];
  }, [apiData]);

  // Filtered by department and session type
  const deptExams = useMemo(() => {
    return allExams.filter((e) => {
      const dept = (e.departmentCode || (e as any).deptCode || 'CSE').toUpperCase();
      const targetDept = (selectedDept || 'CSE').toUpperCase();
      const matchDept = selectedDept === 'ALL' || dept === targetDept;
      const matchSession =
        selectedSessionType === 'ALL' || (e.sessionType || 'Midterm').toLowerCase() === (selectedSessionType || 'Midterm').toLowerCase();
      return matchDept && matchSession;
    });
  }, [allExams, selectedDept, selectedSessionType]);

  // Search matches
  const searchMatches = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return allExams.filter(
      (e) =>
        e.courseCode.toLowerCase().includes(q) ||
        e.courseTitle.toLowerCase().includes(q) ||
        e.batch.toLowerCase().includes(q) ||
        e.invigilator.toLowerCase().includes(q) ||
        (e.coInvigilators && e.coInvigilators.toLowerCase().includes(q)) ||
        e.roomCode.toLowerCase().includes(q) ||
        e.dayNumber.toLowerCase().includes(q)
    );
  }, [allExams, searchQuery]);

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans pb-24">
      {/* ── HEADER BANNER ──────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-[#8E040D] via-[#A30813] to-[#600207] text-white py-5 px-4 sm:px-6 shadow-md border-b border-red-900 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white tracking-wide uppercase flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                BU Examination Portal
              </span>
              <span className="text-xs text-red-200 font-mono">Fall 2026</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <FileSpreadsheet className="w-6 h-6 text-amber-300" />
              <span>{deptExams[0]?.examTitle || 'Mid Term Exam Routine, Fall 2026'}</span>
            </h1>
            <p className="text-xs sm:text-sm text-red-100/90 mt-0.5">
              Official University Examination Timetable & Personalized Seat Plan for Students & Faculty
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Midterm vs Final Switcher */}
            <div className="inline-flex rounded-lg bg-black/30 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setSelectedSessionType('Midterm')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  selectedSessionType === 'Midterm' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'text-white/80'
                }`}
              >
                Mid Term
              </button>
              <button
                type="button"
                onClick={() => setSelectedSessionType('Final')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  selectedSessionType === 'Final' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'text-white/80'
                }`}
              >
                Final Term
              </button>
            </div>

            {/* If Admin / Coordinator: Manage in Admin Sheet */}
            {isPrivileged && (
              <button
                type="button"
                onClick={() => navigate(`/deptment/${selectedDept.toLowerCase()}/exam-routine`)}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Admin Edit Sheet</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── TOP CONTROLS & DEPARTMENT PILLS ────────────────────────────── */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-4 print:hidden space-y-3">
        <div className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Department Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            <span className="text-xs font-bold text-slate-500 uppercase mr-1 flex items-center gap-1 shrink-0">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              Dept:
            </span>
            {['CSE', 'EEE', 'BBA', 'ENG', 'ALL'].map((dept) => {
              const active = selectedDept.toUpperCase() === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => {
                    setSelectedDept(dept);
                    navigate(`/exam-routine/${dept.toLowerCase()}`);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    active ? 'bg-[#8E040D] text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>

          {/* Quick Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search course code, batch, teacher, room..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E040D]/20 focus:border-[#8E040D]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-xs text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Live Search Popup Overlay */}
        {searchQuery.trim() && (
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-md space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 uppercase">
              <span>Matching Exam Slots ({searchMatches.length})</span>
              <button onClick={() => setSearchQuery('')} className="text-[#8E040D] font-bold hover:underline">
                Clear
              </button>
            </div>
            {searchMatches.length === 0 ? (
              <p className="text-xs text-slate-500 py-3 text-center">No exam slots found matching "{searchQuery}"</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-80 overflow-y-auto">
                {searchMatches.map((m, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-slate-900">{m.courseCode}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-slate-200">
                        Batch {m.batch}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 line-clamp-1">{m.courseTitle}</div>
                    <div className="text-[11px] text-slate-500">
                      {m.dayNumber} • {m.examDateStr || m.examDate} • {m.timeSlot}
                    </div>
                    <div className="text-[11px] font-bold text-emerald-800">Room: {m.roomCode}</div>
                    <div className="text-[11px] text-slate-700">Invigilator: {m.invigilator}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── ROLE / VIEW TABS ─────────────────────────────────────────── */}
        <div className="flex items-center gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('student')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'student'
                ? 'border-[#8E040D] text-[#8E040D]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Student Batch Routine</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sheets')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'sheets'
                ? 'border-[#8E040D] text-[#8E040D]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Official Sheets (Excel Layout)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('teacher')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'teacher'
                ? 'border-[#8E040D] text-[#8E040D]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Teacher Invigilation Duties</span>
          </button>
        </div>
      </div>

      {/* ── TAB CONTENT ───────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-4">
        {activeTab === 'student' && (
          <StudentExamRoutine
            exams={deptExams}
            selectedDept={selectedDept}
            defaultBatch={routeBatch || '70'}
            defaultSection={routeSection || 'ALL'}
          />
        )}

        {activeTab === 'sheets' && (
          <PublicExamRoutine exams={deptExams} selectedDept={selectedDept} />
        )}

        {activeTab === 'teacher' && <TeacherExamRoutine exams={deptExams} />}
      </div>
    </div>
  );
};

