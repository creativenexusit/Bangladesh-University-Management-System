import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  BookOpen,
  User,
  GraduationCap,
  LogIn,
  Search,
  Check,
  ChevronDown,
  X,
} from 'lucide-react';
import { useAppSelector } from '../../../../app/hooks';
import {
  FACULTY_DIRECTORY,
  TeacherProfile,
  TeacherClassSlot,
  getTeacherWeeklySchedule,
} from '../../data/teacherRoutineData';
import { useGetDepartmentsQuery } from '../../../../features/infrastructure/infrastructureApi';
import {
  useGetDepartmentSpreadsheetQuery,
  useGetAllRoutinesQuery,
} from '../../../../features/routine/routineApi';
import { getAdminClassRoutines } from '../../../../features/admin/adminEntityStore';

export interface TeacherScheduleSlot {
  id: string;
  day: string;
  time: string;
  courseCode: string;
  courseTitle: string;
  credits: number;
  batch: string;
  section: string;
  room: string;
  building: string;
  status?: string;
}

interface TeacherClassRoutineProps {
  onBack?: () => void;
  initialTeacherId?: string;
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

export const TeacherClassRoutine: React.FC<TeacherClassRoutineProps> = ({
  onBack,
  initialTeacherId,
}) => {
  const navigate = useNavigate();
  const { user, profile, isAuthenticated } = useAppSelector((state) => state.auth);

  // 1. Resolve current teacher profile
  const isFacultyLoggedIn =
    isAuthenticated && (user?.role === 'TEACHER' || user?.role === 'DEPT_ADMIN');

  // Find logged in teacher in directory or match by initials/name
  const defaultTeacherId = useMemo(() => {
    if (initialTeacherId) return initialTeacherId;
    if (isFacultyLoggedIn && user) {
      const match = FACULTY_DIRECTORY.find(
        (t) =>
          t.name.toLowerCase().includes(user.name.toLowerCase()) ||
          user.name.toLowerCase().includes(t.name.toLowerCase()) ||
          (profile?.initials && t.initials.toUpperCase() === profile.initials.toUpperCase())
      );
      if (match) return match.id;
    }
    return 't-ri'; // Default to Prof. Rafiqul Islam
  }, [initialTeacherId, isFacultyLoggedIn, user, profile]);

  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(defaultTeacherId);
  const [selectedDay, setSelectedDay] = useState<string>('Sunday');
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');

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

  // Auto-set today as default day
  useEffect(() => {
    if (DAY_TABS.some((d) => d.full === todayName)) {
      setSelectedDay(todayName);
    }
  }, [todayName]);

  // Sync default teacher if user logs in
  useEffect(() => {
    if (defaultTeacherId) {
      setSelectedTeacherId(defaultTeacherId);
    }
  }, [defaultTeacherId]);

  // Active Teacher Profile object
  const activeTeacher = useMemo<TeacherProfile>(() => {
    return (
      FACULTY_DIRECTORY.find((t) => t.id === selectedTeacherId) ||
      FACULTY_DIRECTORY[0]
    );
  }, [selectedTeacherId]);

  // 2. Fetch live department spreadsheet to check for real backend routine slots
  const { data: dbDeptsData } = useGetDepartmentsQuery();
  const cseDeptMongoId = useMemo(() => {
    const found = dbDeptsData?.departments?.find(
      (d) => (d.shortCode || '').toUpperCase() === 'CSE'
    );
    return found?._id || '';
  }, [dbDeptsData]);

  const { data: dbSpreadsheetData, isLoading: isRoutinesLoading } =
    useGetDepartmentSpreadsheetQuery(cseDeptMongoId || 'CSE');
  const { data: allRoutinesData } = useGetAllRoutinesQuery();

  // 3. Weekly schedule from database or faculty directory
  const weeklySchedule = useMemo<Record<string, TeacherScheduleSlot[]>>(() => {
    let sourceList: any[] = [];
    if (allRoutinesData?.routines && allRoutinesData.routines.length > 0) {
      sourceList = allRoutinesData.routines;
    } else if (dbSpreadsheetData?.routines && dbSpreadsheetData.routines.length > 0) {
      sourceList = dbSpreadsheetData.routines;
    } else {
      sourceList = getAdminClassRoutines();
    }

    if (sourceList && Array.isArray(sourceList) && sourceList.length > 0) {
      const teacherSlots = sourceList.filter((slot: any) => {
        const tName = slot.teacherName || slot.courseAssignmentId?.teacherId?.userId?.name || '';
        const tInitials = slot.teacherCode || slot.courseAssignmentId?.teacherId?.initials || '';
        const matchName =
          tName && (activeTeacher.name.toLowerCase().includes(tName.toLowerCase()) || tName.toLowerCase().includes(activeTeacher.name.toLowerCase()));
        const matchInitials =
          tInitials &&
          activeTeacher.initials.toUpperCase() === tInitials.toUpperCase();
        return matchName || matchInitials;
      });

      if (teacherSlots.length > 0) {
        const map: Record<string, TeacherScheduleSlot[]> = {
          Saturday: [],
          Sunday: [],
          Monday: [],
          Tuesday: [],
          Wednesday: [],
          Thursday: [],
          Friday: [],
        };

        teacherSlots.forEach((slot: any) => {
          const day = slot.dayOfWeek || 'Sunday';
          const courseCode = slot.courseCode || slot.courseAssignmentId?.courseId?.code || 'CLASS';
          const courseTitle = slot.courseTitle || slot.courseAssignmentId?.courseId?.title || 'Class Routine';
          const room = slot.roomCode || slot.roomId?.roomNumber || 'Room TBA';
          const batchCode = slot.batch || slot.batchId?.batchCode || '65';
          const building = slot.floor ? `Academic Complex (${slot.floor})` : (slot.roomId?.buildingName || 'Academic Complex');

          const item: TeacherScheduleSlot = {
            id: slot._id || slot.id || `rtn_${Date.now()}`,
            day,
            time: `${slot.startTime} - ${slot.endTime}`,
            courseCode,
            courseTitle,
            credits: slot.courseAssignmentId?.courseId?.credits || 3.0,
            batch: `Batch ${batchCode}`,
            section: `Section ${slot.section || 'A'}`,
            room,
            building,
            status: 'Upcoming',
          };

          if (!map[day]) map[day] = [];
          map[day].push(item);
        });

        return map;
      }
    }

    // Fallback to faculty directory schedule
    const fallbackMap = getTeacherWeeklySchedule(activeTeacher.id);
    const convertedMap: Record<string, TeacherScheduleSlot[]> = {};
    Object.keys(fallbackMap).forEach((dayKey) => {
      convertedMap[dayKey] = fallbackMap[dayKey].map((s) => ({
        id: s.id,
        day: s.day,
        time: s.time,
        courseCode: s.courseCode,
        courseTitle: s.courseTitle,
        credits: s.credits,
        batch: s.batch,
        section: s.section,
        room: s.room,
        building: s.building,
        status: s.status,
      }));
    });
    return convertedMap;
  }, [activeTeacher, dbSpreadsheetData]);

  // Current day's slots
  const daySlots = useMemo(() => {
    return weeklySchedule[selectedDay] || [];
  }, [weeklySchedule, selectedDay]);

  // 4. Assigned Courses / Subjects list for this teacher
  const assignedCourses = useMemo(() => {
    const coursesMap = new Map<string, { code: string; title: string; credits: number; batches: Set<string> }>();

    Object.values(weeklySchedule).forEach((slots) => {
      slots.forEach((s) => {
        if (!coursesMap.has(s.courseCode)) {
          coursesMap.set(s.courseCode, {
            code: s.courseCode,
            title: s.courseTitle,
            credits: s.credits,
            batches: new Set<string>(),
          });
        }
        coursesMap.get(s.courseCode)!.batches.add(`${s.batch} (${s.section})`);
      });
    });

    return Array.from(coursesMap.values()).map((c) => ({
      code: c.code,
      title: c.title,
      credits: c.credits,
      assignedBatches: Array.from(c.batches).join(', '),
    }));
  }, [weeklySchedule]);

  // Filtered teachers for selection modal
  const filteredTeachers = useMemo(() => {
    const q = teacherSearchQuery.trim().toLowerCase();
    if (!q) return FACULTY_DIRECTORY;
    return FACULTY_DIRECTORY.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.designation.toLowerCase().includes(q) ||
        t.initials.toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q)
    );
  }, [teacherSearchQuery]);

  const handleBack = () => {
    if (onBack) onBack();
    else navigate('/routine');
  };

  return (
    <div className="space-y-4">
      {/* 1. Header: Back button + Title */}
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
            Teacher Class Routine
          </h1>
        </div>

        {/* Teacher Switcher Dropdown button */}
        <button
          onClick={() => setIsTeacherModalOpen(true)}
          className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#990000] text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
        >
          <User className="w-3.5 h-3.5 text-[#990000]" />
          <span>Switch Faculty</span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>

      {/* 2. Active Teacher Profile Card */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-red-50 text-[#990000] flex items-center justify-center font-bold text-sm shrink-0 border border-red-100 font-mono">
            {activeTeacher.initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                {activeTeacher.name}
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-[#990000] border border-red-100">
                {activeTeacher.initials}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {activeTeacher.designation} • {activeTeacher.department}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-md bg-slate-50 text-slate-700 border border-slate-200">
            Room: {activeTeacher.room}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-slate-50 text-slate-700 border border-slate-200 font-mono">
            {assignedCourses.length} Subjects Assigned
          </span>
        </div>
      </div>

      {/* 3. Assigned Courses / Subjects Box (zei zei subject dewya hoiche) */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#990000]" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Assigned Subjects & Courses
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-500 font-mono">
            {assignedCourses.length} Courses
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {assignedCourses.map((c, i) => (
            <div
              key={i}
              className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-colors"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-mono font-bold text-[#990000]">
                  {c.code}
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                  {c.credits} Cr
                </span>
              </div>
              <h4 className="text-xs font-bold text-slate-900 mt-1 line-clamp-1">
                {c.title}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-1 font-medium">
                {c.assignedBatches}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Day Selector Pills */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
        {DAY_TABS.map((day) => {
          const isSelected = selectedDay === day.full;
          const isToday = day.full === todayName;
          const count = (weeklySchedule[day.full] || []).length;
          return (
            <button
              key={day.short}
              onClick={() => setSelectedDay(day.full)}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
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
              {count > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 5. Teaching Schedule Timetable for the Selected Day */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-slate-800">
            {daySlots.length} {daySlots.length === 1 ? 'Lecture' : 'Lectures'} ({activeTeacher.initials})
          </h3>
          <span className="text-xs font-semibold text-slate-500 font-mono">
            {formattedDateTime}
          </span>
        </div>

        {daySlots.length === 0 ? (
          <div className="bg-white rounded-xl p-10 border border-slate-200 text-center space-y-2">
            <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-700">
              No classes scheduled for {activeTeacher.name} on {selectedDay}
            </p>
            <p className="text-[11px] text-slate-400">
              Faculty member has no class or lecture commitments on this day.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5">
            {daySlots.map((slot, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 hover:border-slate-300 transition-all shadow-2xs flex items-center justify-between gap-3"
              >
                {/* Left: Code/Batch and Title/Credits */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#990000]">
                      {slot.courseCode}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 font-mono">
                      {slot.batch} • {slot.section}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {slot.courseTitle}
                    </h4>
                    <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                      {slot.credits} Credits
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

      {/* 6. Teacher Selection Modal */}
      {isTeacherModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Select Faculty Member
                </h3>
                <p className="text-xs text-slate-500">
                  Choose an instructor to inspect their assigned routine
                </p>
              </div>
              <button
                onClick={() => setIsTeacherModalOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 border-b border-slate-100">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={teacherSearchQuery}
                  onChange={(e) => setTeacherSearchQuery(e.target.value)}
                  placeholder="Search faculty by name or initials..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#990000]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 divide-y divide-slate-100">
              {filteredTeachers.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setSelectedTeacherId(t.id);
                    setIsTeacherModalOpen(false);
                  }}
                  className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left transition-colors cursor-pointer ${
                    t.id === selectedTeacherId
                      ? 'bg-red-50/70 border border-red-200'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-red-100 text-[#990000] font-bold text-xs flex items-center justify-center font-mono">
                      {t.initials}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">
                        {t.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium">
                        {t.designation} • {t.department}
                      </p>
                    </div>
                  </div>
                  {t.id === selectedTeacherId && (
                    <Check className="w-4 h-4 text-[#990000]" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherClassRoutine;
