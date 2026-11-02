import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  GraduationCap,
  LogIn,
  Database,
  Building2,
  BookOpen,
} from 'lucide-react';
import { useAppSelector } from '../../../../app/hooks';
import { RoutineClassItem } from '../../data/routineDirectoryData';
import {
  useGetDepartmentsQuery,
  useGetAllBatchesQuery,
} from '../../../../features/infrastructure/infrastructureApi';
import {
  useGetDepartmentSpreadsheetQuery,
  useGetAllRoutinesQuery,
} from '../../../../features/routine/routineApi';
import { getAdminClassRoutines } from '../../../../features/admin/adminEntityStore';
import { useGetStudentsQuery } from '../../../../features/identity/identityApi';

interface MyClassRoutineProps {
  onBack?: () => void;
}

const DAY_TABS = [
  { short: 'Sat', full: 'Saturday' },
  { short: 'Sun', full: 'Sunday' },
  { short: 'Mon', full: 'Monday' },
  { short: 'Tue', full: 'Tuesday' },
  { short: 'Wed', full: 'Wednesday' },
  { short: 'Thu', full: 'Thursday' },
  { short: 'Fri', full: 'Friday' },
];

export const MyClassRoutine: React.FC<MyClassRoutineProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const { user, profile, isAuthenticated } = useAppSelector((state) => state.auth);

  // Live Query from MongoDB to get up-to-date StudentProfile & Batches
  const studentSearchParam = profile?.studentId || user?.email || user?._id || '';
  const { data: liveStudentData } = useGetStudentsQuery(
    studentSearchParam ? { search: studentSearchParam } : undefined,
    { skip: !studentSearchParam }
  );
  const { data: dbBatchesData } = useGetAllBatchesQuery();

  const liveProfile = useMemo(() => {
    if (!liveStudentData?.students?.length) return profile;
    return (
      liveStudentData.students.find(
        (s: any) =>
          (s.studentId && (profile?.studentId || user?.email) && (s.studentId === profile?.studentId || s.studentId === user?.email?.split('@')[0])) ||
          (s.userId?._id && user?._id && s.userId._id === user._id) ||
          (s.userId?.email && user?.email && s.userId.email.toLowerCase() === user.email.toLowerCase())
      ) ||
      liveStudentData.students[0] ||
      profile
    );
  }, [liveStudentData, profile, user]);

  // 1. Resolve student info from live MongoDB Atlas profile + login credentials
  const studentInfo = useMemo(() => {
    if (!user) return null;

    const deptCode = (
      liveProfile?.departmentId?.shortCode ||
      liveProfile?.deptCode ||
      profile?.departmentId?.shortCode ||
      profile?.deptCode ||
      user?.departmentCode ||
      'CSE'
    ).toUpperCase();

    const deptName =
      liveProfile?.departmentId?.name ||
      profile?.departmentId?.name ||
      user?.departmentCode ||
      `${deptCode} Department`;

    const liveBatchId = liveProfile?.currentBatchId?._id || liveProfile?.currentBatchId;
    const matchedBatch = (dbBatchesData?.batches || []).find(
      (b: any) =>
        (liveBatchId && (b._id === liveBatchId || b.id === liveBatchId)) ||
        (liveProfile?.currentBatchId?.batchCode && b.batchCode === liveProfile.currentBatchId.batchCode)
    );

    const batchName =
      matchedBatch?.batchName ||
      liveProfile?.currentBatchId?.batchName ||
      liveProfile?.currentBatch ||
      profile?.currentBatchId?.batchName ||
      profile?.currentBatch ||
      'Batch 74';

    const batchCode =
      matchedBatch?.batchCode ||
      liveProfile?.currentBatchId?.batchCode ||
      liveProfile?.batchCode ||
      profile?.currentBatchId?.batchCode ||
      profile?.batchCode ||
      batchName.replace(/\D/g, '') ||
      '74';

    const batchNum = parseInt(batchCode.replace(/\D/g, '') || '74', 10);
    const section = (liveProfile?.currentSection || profile?.currentSection || profile?.section || 'A').toUpperCase();
    const studentId = liveProfile?.studentId || profile?.studentId || user?.email?.split('@')[0] || 'Student';

    // Semester resolution: prioritize live student profile and live batch from DB!
    const rawSem =
      liveProfile?.currentSemester ||
      matchedBatch?.currentSemester ||
      liveProfile?.currentBatchId?.currentSemester ||
      profile?.currentSemester ||
      profile?.semester ||
      profile?.currentBatchId?.currentSemester;

    let semester = '1st Semester';
    if (typeof rawSem === 'number' && rawSem > 0) {
      const ordinals = ['th', 'st', 'nd', 'rd'];
      const v = rawSem % 100;
      const suffix = ordinals[(v - 20) % 10] || ordinals[v] || ordinals[0];
      semester = `${rawSem}${suffix} Semester`;
    } else if (typeof rawSem === 'string' && rawSem.trim()) {
      semester = rawSem.toLowerCase().includes('sem') ? rawSem : `${rawSem} Semester`;
    } else if (batchNum) {
      const semNum = Math.max(1, Math.min(12, 76 - batchNum + 1));
      const ordinals = ['th', 'st', 'nd', 'rd'];
      const v = semNum % 100;
      const suffix = ordinals[(v - 20) % 10] || ordinals[v] || ordinals[0];
      semester = `${semNum}${suffix} Semester`;
    }

    return {
      name: user.name || 'Student',
      studentId,
      deptCode,
      deptName,
      batchName,
      batchCode,
      batchNum,
      section,
      semester,
    };
  }, [user, profile, liveProfile, dbBatchesData]);

  // 2. Fetch live departments to get mongoId
  const { data: dbDeptsData } = useGetDepartmentsQuery();
  const deptMongoId = useMemo(() => {
    if (!studentInfo || !dbDeptsData?.departments) return '';
    const found = dbDeptsData.departments.find(
      (d) =>
        (d.shortCode || '').toUpperCase() === studentInfo.deptCode ||
        (d.name || '').toUpperCase() === studentInfo.deptCode
    );
    return found?._id || '';
  }, [studentInfo, dbDeptsData]);

  // 3. Query real routines from backend for this student's department
  const { data: dbSpreadsheetData, isLoading: isRoutinesLoading } =
    useGetDepartmentSpreadsheetQuery(deptMongoId || studentInfo?.deptCode || 'CSE', {
      skip: !studentInfo,
    });
  const { data: allRoutinesData } = useGetAllRoutinesQuery({ deptCode: studentInfo?.deptCode || 'CSE' });

  // 4. Day tabs state
  const [selectedDay, setSelectedDay] = useState('Sunday');
  const todayName = useMemo(() => {
    return new Date().toLocaleDateString('en-US', { weekday: 'long' });
  }, []);

  // Batch & Section selector state (default to student's enrolled batch & section)
  const [selectedBatchCode, setSelectedBatchCode] = useState<string>('');
  const [selectedSectionCode, setSelectedSectionCode] = useState<string>('');

  const effectiveBatchCode = selectedBatchCode || studentInfo?.batchCode || '65';
  const effectiveSection = (selectedSectionCode || studentInfo?.section || 'A').toUpperCase();

  // Batches available for this department
  const availableBatches = useMemo(() => {
    if (!studentInfo || !dbBatchesData?.batches) return [];
    return dbBatchesData.batches.filter((b: any) => {
      const bDept = (b.departmentId?.shortCode || b.departmentId?.name || '').toUpperCase();
      const sDept = (studentInfo.deptCode || 'CSE').toUpperCase();
      return !bDept || bDept === sDept;
    });
  }, [studentInfo, dbBatchesData]);

  // Live formatted Date & Time
  const [formattedDateTime, setFormattedDateTime] = useState(() => {
    const now = new Date();
    const d = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const t = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    return `${d} • ${t}`;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const d = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      const t = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      setFormattedDateTime(`${d} • ${t}`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (DAY_TABS.some((d) => d.full === todayName)) {
      setSelectedDay(todayName);
    }
  }, [todayName]);

  // 5. Backend matching slots for this student's specific batch and section
  const backendMatchingSlots = useMemo(() => {
    const map = new Map<string, any>();
    (allRoutinesData?.routines || []).forEach((r: any) => map.set(r._id || r.id, r));
    (dbSpreadsheetData?.routines || []).forEach((r: any) => map.set(r._id || r.id, r));
    getAdminClassRoutines().forEach((r: any) => {
      if (!map.has(r.id) && !map.has(r._id)) {
        map.set(r.id || r._id, r);
      }
    });
    const sourceList = Array.from(map.values());

    if (!studentInfo || !sourceList || !Array.isArray(sourceList)) {
      return [];
    }

    const cleanBatch = (effectiveBatchCode || '').toLowerCase().replace(/\D/g, '');
    const cleanSec = (effectiveSection || 'A').toUpperCase();

    return sourceList.filter((slot: any) => {
      const slotDept = (slot.deptCode || '').toString().toUpperCase();
      const targetDept = (studentInfo.deptCode || 'CSE').toUpperCase();
      const deptMatches = !slotDept || slotDept === targetDept;

      const slotBatchCode = (slot.batch || slot.batchId?.batchCode || '').toString().toLowerCase().replace(/\D/g, '');
      const slotBatchName = (slot.batchId?.batchName || '').toString().toLowerCase();
      const batchMatches =
        slotBatchCode === cleanBatch ||
        slotBatchName.includes(cleanBatch) ||
        !cleanBatch;

      const slotSec = (slot.section || '').toUpperCase();
      const secMatches = slotSec === cleanSec || slotSec === 'ALL' || !cleanSec;

      return deptMatches && batchMatches && secMatches;
    });
  }, [studentInfo, effectiveBatchCode, effectiveSection, allRoutinesData, dbSpreadsheetData]);

  const isRealData = backendMatchingSlots.length > 0;

  // 6. Slots grouped by day (strictly real database data - no demo/mock data)
  const slotsByDay: Record<string, RoutineClassItem[]> = useMemo(() => {
    const map: Record<string, RoutineClassItem[]> = {
      Saturday: [],
      Sunday: [],
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
    };

    if (backendMatchingSlots.length > 0) {
      backendMatchingSlots.forEach((slot: any) => {
        const day = slot.dayOfWeek || 'Sunday';
        const code = slot.courseCode || slot.courseAssignmentId?.courseId?.code || studentInfo?.deptCode || 'CSE';
        const title = slot.courseTitle || slot.courseAssignmentId?.courseId?.title || 'Class Routine';
        const type = ((slot.type || slot.courseAssignmentId?.courseId?.type || title || 'THEORY').toUpperCase().includes('LAB')) ? 'Lab' : 'Theory';
        const room = slot.roomCode || slot.roomId?.roomNumber || 'Room TBA';
        const building = slot.floor ? `Academic Complex (${slot.floor})` : (slot.roomId?.buildingName || 'Academic Complex');
        const teacher = slot.teacherName || slot.courseAssignmentId?.teacherId?.userId?.name || 'Faculty Member';
        const teacherInitials = slot.teacherCode || slot.courseAssignmentId?.teacherId?.initials || 'FAC';

        const item: RoutineClassItem = {
          time: `${slot.startTime} - ${slot.endTime}`,
          code,
          title,
          type: type as any,
          room,
          building,
          teacher,
          teacherInitials,
          credits: slot.courseAssignmentId?.courseId?.credits || 3.0,
          status: 'Upcoming',
        };

        if (!map[day]) map[day] = [];
        map[day].push(item);
      });
    }

    return map;
  }, [backendMatchingSlots, studentInfo]);

  const currentDaySlots = slotsByDay[selectedDay] || [];

  const handleBack = () => {
    if (onBack) onBack();
    else navigate('/routine');
  };

  // If not logged in: display a friendly login invitation
  if (!isAuthenticated || !user) {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors shadow-2xs cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            My Class Routine
          </h1>
        </div>

        <div className="bg-white rounded-2xl p-8 sm:p-12 border border-slate-200 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-[#990000] flex items-center justify-center mx-auto border border-red-100">
            <GraduationCap className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Student Login Required
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Log in with your Student ID to automatically see your personal department, batch, and section schedule.
            </p>
          </div>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              onClick={() => navigate('/login')}
              className="px-5 py-2.5 rounded-xl bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Log In to View My Routine</span>
            </button>
            <button
              onClick={() => navigate('/routine')}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              Browse All Batches
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 1. Header: Back button + Title + Live Status */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors shadow-2xs cursor-pointer shrink-0"
            title="Back to Routine Directory"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-mono">
            My Routine
          </h1>
        </div>

        {isRealData && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
            <Database className="w-3 h-3 text-emerald-600" />
            Live Routine
          </span>
        )}
      </div>

      {/* 2. Student Info Card (Generated from Login Credentials) */}
      {studentInfo && (
        <div className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 shadow-2xs space-y-2.5">
          {/* Step 1: Name and ID */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-red-50 text-[#990000] flex items-center justify-center font-bold text-sm shrink-0 border border-red-100">
              <GraduationCap className="w-4 h-4 text-[#990000]" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold text-slate-900 truncate">
                {studentInfo.name}
              </h2>
              <p className="text-[11px] text-slate-500 font-mono">
                ID: {studentInfo.studentId}
              </p>
            </div>
          </div>

          {/* Step 2: Left = Dept: CSE - Batch: 65 - Section: A, Right = Semester */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            {/* Left: Department - Batch - Section */}
            <div className="flex flex-wrap items-center gap-1.5 font-mono font-bold text-[11px]">
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                <span className="hidden sm:inline font-sans font-medium text-slate-500 mr-1">Dept:</span>
                {studentInfo.deptCode}
              </span>

              {/* Batch Selector */}
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 text-[#990000] border border-red-100">
                <span className="hidden sm:inline font-sans font-medium text-red-500 mr-1">Batch:</span>
                <select
                  value={effectiveBatchCode}
                  onChange={(e) => setSelectedBatchCode(e.target.value)}
                  className="bg-transparent font-bold text-[#990000] cursor-pointer outline-hidden pr-1"
                >
                  {availableBatches.length > 0 ? (
                    availableBatches.map((b: any) => (
                      <option key={b._id || b.batchCode} value={b.batchCode} className="text-slate-800">
                        {b.batchCode}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="65" className="text-slate-800">65</option>
                      <option value="68" className="text-slate-800">68</option>
                      <option value="74" className="text-slate-800">74</option>
                      <option value="75" className="text-slate-800">75</option>
                    </>
                  )}
                </select>
              </div>

              {/* Section Selector */}
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 text-[#990000] border border-red-100">
                <span className="hidden sm:inline font-sans font-medium text-red-500 mr-1">Sec:</span>
                <select
                  value={effectiveSection}
                  onChange={(e) => setSelectedSectionCode(e.target.value)}
                  className="bg-transparent font-bold text-[#990000] cursor-pointer outline-hidden pr-1"
                >
                  {['A', 'B', 'C', 'D'].map((sec) => (
                    <option key={sec} value={sec} className="text-slate-800">
                      {sec}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Right: Current Semester */}
            <div className="text-[11px] font-bold text-slate-700 font-mono shrink-0 px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200">
              {studentInfo.semester}
            </div>
          </div>
        </div>
      )}

      {/* 3. Day Selector Pills */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
        {DAY_TABS.map((day) => {
          const isSelected = selectedDay === day.full;
          const isToday = day.full === todayName;
          return (
            <button
              key={day.short}
              onClick={() => setSelectedDay(day.full)}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${isSelected
                ? 'bg-[#990000] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
            >
              {isToday ? (
                <span>Today</span>
              ) : (
                <>
                  <span className="sm:hidden">{day.short}</span>
                  <span className="hidden sm:inline">{day.full}</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* 4. Routine Classes for the Selected Day */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-slate-800">
            {currentDaySlots.length} {currentDaySlots.length === 1 ? 'Class' : 'Classes'}
          </h3>
          <span className="text-xs font-semibold text-slate-500 font-mono">
            {formattedDateTime}
          </span>
        </div>

        {isRoutinesLoading ? (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-xs font-semibold text-slate-500">
            Loading your routine...
          </div>
        ) : !isRealData ? (
          <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-3 shadow-2xs">
            <div className="w-14 h-14 mx-auto rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400">
              <Calendar className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-800">Routine Not Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No class routine has been published for {studentInfo?.deptCode} Batch {effectiveBatchCode} (Section {effectiveSection}) yet.
              </p>
            </div>
          </div>
        ) : currentDaySlots.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-2 shadow-2xs">
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">No classes scheduled on {selectedDay}</h3>
            <p className="text-xs text-slate-500">No routine scheduled for this day.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5">
            {currentDaySlots.map((slot, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 hover:border-slate-300 transition-all shadow-2xs flex items-center justify-between gap-3"
              >
                {/* Left: Code/Type and Title/Teacher */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#990000]">
                      {slot.code}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 uppercase font-mono">
                      {slot.type}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {slot.title}
                    </h4>
                    <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                      {slot.teacher}
                    </p>
                  </div>
                </div>

                {/* Right: Time + Room */}
                <div className="text-right shrink-0 space-y-0.5">
                  <p className="text-xs sm:text-sm font-bold text-slate-800 font-mono">
                    {slot.time}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500">
                    {slot.room}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyClassRoutine;

