import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Briefcase,
  LogIn,
  Database,
  Building2,
  BookOpen,
  UserCheck,
} from 'lucide-react';
import { useAppSelector } from '../../../../app/hooks';
import { RoutineClassItem } from '../../data/routineDirectoryData';
import {
  useGetDepartmentsQuery,
} from '../../../../features/infrastructure/infrastructureApi';
import {
  useGetAllRoutinesQuery,
} from '../../../../features/routine/routineApi';
import { getAdminClassRoutines } from '../../../../features/admin/adminEntityStore';
import {
  useGetMyTeacherProfileQuery,
  useGetTeachersQuery,
} from '../../../../features/identity/identityApi';
import { getTeacherSeoUrl } from '../../../../pages/teacher/teacherUrlHelper';

export interface TeacherRoutineClassItem extends RoutineClassItem {
  batch?: string;
  batchName?: string;
  section?: string;
}

export interface TargetFaculty {
  id?: string;
  name: string;
  initials?: string;
  deptCode?: string;
  deptName?: string;
  designation?: string;
  roomNumber?: string;
  email?: string;
  phone?: string;
}

interface MyClassRoutineTeacherProps {
  onBack?: () => void;
  targetTeacher?: TargetFaculty | null;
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

export const MyClassRoutineTeacher: React.FC<MyClassRoutineTeacherProps> = ({ onBack, targetTeacher }) => {
  const navigate = useNavigate();
  const { user, profile, isAuthenticated } = useAppSelector((state) => state.auth);

  // Live Teacher profile & teachers list query
  const { data: myProfileData } = useGetMyTeacherProfileQuery(undefined, {
    skip: !isAuthenticated || user?.role !== 'TEACHER',
  });
  const { data: teachersData } = useGetTeachersQuery();
  const { data: dbDeptsData } = useGetDepartmentsQuery();

  // 1. Resolve Teacher Information from props or login credentials & profile
  const teacherInfo = useMemo(() => {
    if (targetTeacher) {
      const name = targetTeacher.name || 'Faculty Member';
      const teacherDoc = (teachersData?.teachers || []).find(
        (t: any) =>
          (targetTeacher.id && (t._id === targetTeacher.id || t.id === targetTeacher.id)) ||
          (t.name && t.name.toLowerCase() === name.toLowerCase()) ||
          (t.userId?.name && t.userId.name.toLowerCase() === name.toLowerCase())
      );

      const email = targetTeacher.email || teacherDoc?.officialEmail || '';
      const initials = (
        targetTeacher.initials ||
        teacherDoc?.initials ||
        name.split(' ').map((n: string) => n[0]).join('').slice(0, 3)
      ).toUpperCase();

      const deptCode = (
        targetTeacher.deptCode ||
        teacherDoc?.departmentId?.shortCode ||
        teacherDoc?.departmentId?.code ||
        'CSE'
      ).toUpperCase();

      const deptName =
        targetTeacher.deptName ||
        teacherDoc?.departmentId?.name ||
        `${deptCode} Department`;

      const designation =
        targetTeacher.designation ||
        teacherDoc?.designation ||
        'Faculty Member';

      const roomNumber =
        targetTeacher.roomNumber ||
        teacherDoc?.roomNumber ||
        'Faculty Room';

      return {
        id: targetTeacher.id || teacherDoc?._id || name,
        name,
        email,
        initials,
        deptCode,
        deptName,
        designation,
        roomNumber,
      };
    }

    if (!user) return null;

    const teacherDoc = (teachersData?.teachers || []).find(
      (t: any) =>
        (t.userId?._id && user._id && t.userId._id === user._id) ||
        (t.userId?.email && user.email && t.userId.email.toLowerCase() === user.email.toLowerCase()) ||
        (t.officialEmail && user.email && t.officialEmail.toLowerCase() === user.email.toLowerCase()) ||
        (t.name && user.name && t.name.toLowerCase() === user.name.toLowerCase())
    );

    const name = teacherDoc?.name || teacherDoc?.userId?.name || user.name || 'Faculty Member';
    const email = teacherDoc?.officialEmail || user.email || '';
    const initials = (
      teacherDoc?.initials ||
      profile?.initials ||
      name.split(' ').map((n: string) => n[0]).join('').slice(0, 3)
    ).toUpperCase();

    const deptCode = (
      teacherDoc?.departmentId?.shortCode ||
      teacherDoc?.departmentId?.code ||
      user.departmentCode ||
      profile?.departmentId?.shortCode ||
      'CSE'
    ).toUpperCase();

    const deptName =
      teacherDoc?.departmentId?.name ||
      profile?.departmentId?.name ||
      `${deptCode} Department`;

    const designation =
      teacherDoc?.designation ||
      profile?.designation ||
      'Faculty Member';

    const roomNumber =
      teacherDoc?.roomNumber ||
      profile?.roomNumber ||
      'Faculty Room';

    return {
      id: teacherDoc?._id || user._id,
      name,
      email,
      initials,
      deptCode,
      deptName,
      designation,
      roomNumber,
    };
  }, [targetTeacher, user, profile, teachersData]);

  const effectiveTeacherName = teacherInfo?.name || '';
  const effectiveTeacherInitials = teacherInfo?.initials || '';

  // 2. Query real routines from database (fetch all if viewing target teacher so no cross-department routine is missed)
  const { data: allRoutinesData, isLoading: isRoutinesLoading } = useGetAllRoutinesQuery(
    targetTeacher ? undefined : (teacherInfo?.deptCode ? { deptCode: teacherInfo.deptCode } : undefined)
  );

  // 3. Day tabs state
  const [selectedDay, setSelectedDay] = useState('Sunday');
  const todayName = useMemo(() => {
    return new Date().toLocaleDateString('en-US', { weekday: 'long' });
  }, []);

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

  // 4. Match routine slots assigned to this teacher
  const backendMatchingSlots = useMemo(() => {
    const map = new Map<string, any>();
    (allRoutinesData?.routines || []).forEach((r: any) => map.set(r._id || r.id, r));
    getAdminClassRoutines().forEach((r: any) => {
      if (!map.has(r.id) && !map.has(r._id)) {
        map.set(r.id || r._id, r);
      }
    });
    const sourceList = Array.from(map.values());

    if (!teacherInfo || !sourceList || !Array.isArray(sourceList)) {
      return [];
    }

    const cleanTargetName = effectiveTeacherName.toLowerCase().trim();
    const cleanTargetInitials = effectiveTeacherInitials.toUpperCase().trim();

    return sourceList.filter((slot: any) => {
      const slotTeacherName = (
        slot.teacherName ||
        slot.courseAssignmentId?.teacherId?.userId?.name ||
        ''
      ).toLowerCase().trim();

      const slotTeacherCode = (
        slot.teacherCode ||
        slot.courseAssignmentId?.teacherId?.initials ||
        ''
      ).toUpperCase().trim();

      const nameMatches =
        cleanTargetName &&
        (slotTeacherName.includes(cleanTargetName) || cleanTargetName.includes(slotTeacherName));

      const codeMatches =
        cleanTargetInitials &&
        (slotTeacherCode === cleanTargetInitials || slotTeacherName.includes(cleanTargetInitials.toLowerCase()));

      return nameMatches || codeMatches;
    });
  }, [allRoutinesData, teacherInfo, effectiveTeacherName, effectiveTeacherInitials]);

  const isRealData = backendMatchingSlots.length > 0;

  // SEO-friendly teacher profile URL
  const profileUrl = useMemo(() => {
    if (!teacherInfo?.name) return '';
    return getTeacherSeoUrl(
      teacherInfo.name,
      teacherInfo.designation || 'Faculty Member',
      teacherInfo.deptCode || 'cse',
      teachersData?.teachers || [],
      teacherInfo.id
    ).path;
  }, [teacherInfo, teachersData]);

  // Distinct courses assigned to this teacher
  const uniqueCoursesCount = useMemo(() => {
    const set = new Set<string>();
    backendMatchingSlots.forEach((slot: any) => {
      const code = (slot.courseCode || slot.code || '').trim();
      if (code) set.add(code);
    });
    return set.size;
  }, [backendMatchingSlots]);

  // 5. Group teacher's real slots by Day (Strictly Real Data - No Mock Data)
  const slotsByDay: Record<string, TeacherRoutineClassItem[]> = useMemo(() => {
    const map: Record<string, TeacherRoutineClassItem[]> = {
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
        const code = slot.courseCode || slot.courseAssignmentId?.courseId?.code || 'CLASS';
        const title = slot.courseTitle || slot.courseAssignmentId?.courseId?.title || 'Class Routine';
        const type = ((slot.type || slot.courseAssignmentId?.courseId?.type || title || 'THEORY').toUpperCase().includes('LAB')) ? 'Lab' : 'Theory';
        const room = slot.roomCode || slot.roomId?.roomNumber || 'Room TBA';
        const building = slot.floor ? `Academic Complex (${slot.floor})` : (slot.roomId?.buildingName || 'Academic Complex');
        const teacher = slot.teacherName || slot.courseAssignmentId?.teacherId?.userId?.name || effectiveTeacherName;
        const teacherInitials = slot.teacherCode || slot.courseAssignmentId?.teacherId?.initials || effectiveTeacherInitials;

        const batchStr = (slot.batch || slot.batchId?.batchCode || slot.batchId?.batchName || '65').toString().replace(/\D/g, '');
        const sectionStr = (slot.section || 'A').toUpperCase();

        const item: TeacherRoutineClassItem = {
          time: `${slot.startTime} - ${slot.endTime}`,
          code,
          title,
          type: type as any,
          room,
          building,
          teacher,
          teacherInitials,
          batch: batchStr,
          batchName: `Batch ${batchStr}`,
          section: sectionStr,
          credits: slot.courseAssignmentId?.courseId?.credits || 3.0,
          status: 'Upcoming',
        };

        if (!map[day]) map[day] = [];
        map[day].push(item);
      });
    }

    return map;
  }, [backendMatchingSlots, effectiveTeacherName, effectiveTeacherInitials]);

  // Auto-set selected day: prefer today if today has classes, otherwise first day with classes
  useEffect(() => {
    if (backendMatchingSlots.length > 0) {
      const todayClasses = (slotsByDay[todayName] || []).length;
      if (todayClasses > 0) {
        setSelectedDay(todayName);
      } else {
        const firstDayWithClasses = DAY_TABS.find((d) => (slotsByDay[d.full] || []).length > 0);
        if (firstDayWithClasses) {
          setSelectedDay(firstDayWithClasses.full);
        } else if (DAY_TABS.some((d) => d.full === todayName)) {
          setSelectedDay(todayName);
        }
      }
    } else if (DAY_TABS.some((d) => d.full === todayName)) {
      setSelectedDay(todayName);
    }
  }, [backendMatchingSlots, todayName, slotsByDay]);

  const currentDaySlots = slotsByDay[selectedDay] || [];

  const handleBack = () => {
    if (onBack) onBack();
    else navigate(-1);
  };

  // If not logged in and no targetTeacher: display a friendly login invitation
  if (!targetTeacher && (!isAuthenticated || !user)) {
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
            Faculty Routine
          </h1>
        </div>

        <div className="bg-white rounded-2xl p-8 sm:p-12 border border-slate-200 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-[#990000] flex items-center justify-center mx-auto border border-red-100">
            <Briefcase className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Faculty Login Required
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Please log in with your faculty credentials to view your personal class routine and teaching schedule.
            </p>
          </div>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              onClick={() => navigate('/login')}
              className="px-5 py-2.5 rounded-xl bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Log In to View Routine</span>
            </button>
            <button
              onClick={() => navigate('/routine')}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              Browse Public Routine
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5 sm:space-y-3">
      {/* 1. Header: Back button + Title + Live Status */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={handleBack}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors shadow-2xs cursor-pointer shrink-0"
            title="Back"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
            Routine
          </h1>
        </div>

        {isRealData && (
          <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
            <Database className="w-3 h-3 text-emerald-600" />
            Live Database
          </span>
        )}
      </div>

      {/* 2. Teacher Info Card (Same styling as MyClassRoutine Student Card) */}
      {teacherInfo && (
        <div className="bg-white rounded-xl p-2.5 sm:p-3 border border-slate-200 shadow-2xs space-y-2">
          {/* Step 1: Faculty Name and Initials/Code */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-red-50 text-[#990000] flex items-center justify-center font-bold text-xs shrink-0 border border-red-100">
              <Briefcase className="w-4 h-4 text-[#990000]" />
            </div>
            <div className="min-w-0 flex-1">
              <h2
                onClick={() => profileUrl && navigate(profileUrl)}
                title={`View ${effectiveTeacherName}'s Profile`}
                className="text-xs sm:text-[13px] font-bold text-slate-900 hover:text-[#990000] hover:underline cursor-pointer transition-colors truncate inline-block"
              >
                {effectiveTeacherName}
              </h2>
              <p className="text-[10.5px] text-slate-500 font-mono">
                {teacherInfo.designation} • Code: {effectiveTeacherInitials || 'FAC'}
              </p>
            </div>
          </div>

          {/* Step 2: Left = Dept: CSE - Code: AA - Room, Right = X Courses */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
            {/* Left: Department - Faculty Initials */}
            <div className="flex flex-wrap items-center gap-1.5 font-mono font-bold text-[10.5px]">
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                <span className="hidden sm:inline font-sans font-medium text-slate-500 mr-1">Dept:</span>
                {teacherInfo.deptCode}
              </span>

              <span className="px-2 py-0.5 rounded-md bg-red-50 text-[#990000] border border-red-100">
                <span className="hidden sm:inline font-sans font-medium text-red-500 mr-1">Code:</span>
                {effectiveTeacherInitials || 'FAC'}
              </span>
            </div>

            {/* Right: Unique courses assigned */}
            <div className="text-[10.5px] font-bold text-slate-700 font-mono shrink-0 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200">
              {uniqueCoursesCount} {uniqueCoursesCount === 1 ? 'Course' : 'Courses'}
            </div>
          </div>
        </div>
      )}

      {/* 3. Day Selector Pills */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0">
        {DAY_TABS.map((day) => {
          const isSelected = selectedDay === day.full;
          const isToday = day.full === todayName;
          return (
            <button
              key={day.short}
              onClick={() => setSelectedDay(day.full)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                isSelected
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
      <div className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-xs sm:text-sm font-bold text-slate-800">
            {currentDaySlots.length} {currentDaySlots.length === 1 ? 'Class' : 'Classes'}
          </h3>
          <span className="text-[11px] font-semibold text-slate-500 font-mono">
            {formattedDateTime}
          </span>
        </div>

        {isRoutinesLoading ? (
          <div className="bg-white rounded-xl p-6 border border-slate-200 text-center text-xs font-semibold text-slate-500">
            Loading teaching routine...
          </div>
        ) : !isRealData ? (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-2 shadow-2xs">
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400">
              <Calendar className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-800">Routine Not Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No teaching routine has been published for {effectiveTeacherName} ({teacherInfo?.deptCode}) yet.
              </p>
            </div>
          </div>
        ) : currentDaySlots.length === 0 ? (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-2 shadow-2xs">
            <div className="w-10 h-10 mx-auto rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-xs sm:text-sm font-bold text-slate-800">No classes scheduled on {selectedDay}</h3>
            <p className="text-[11px] text-slate-500">Enjoy your office hours or preparation time!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {currentDaySlots.map((slot, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl p-2.5 sm:p-3 border border-slate-200 hover:border-slate-300 transition-all shadow-2xs flex items-center justify-between gap-2.5"
              >
                {/* Left: Code/Type and Title/Batch & Section */}
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono font-bold text-[#990000]">
                      {slot.code}
                    </span>
                    <span className="text-[9.5px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 uppercase font-mono">
                      {slot.type}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 truncate">
                      {slot.title}
                    </h4>
                    <p className="text-[10.5px] text-slate-600 font-semibold font-mono">
                      {slot.batchName ? `${slot.batchName} • Section ${slot.section}` : `Batch ${slot.batch} • Section ${slot.section}`}
                    </p>
                  </div>
                </div>

                {/* Right: Time + Room */}
                <div className="text-right shrink-0 space-y-0.5">
                  <p className="text-xs sm:text-[13px] font-bold text-slate-800 font-mono">
                    {slot.time}
                  </p>
                  <span className="inline-block text-[10.5px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 font-mono">
                    {slot.room}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyClassRoutineTeacher;
