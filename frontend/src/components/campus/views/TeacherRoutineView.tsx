import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  User,
  Search,
  Check,
  ChevronDown,
  X,
  FileCheck,
} from 'lucide-react';
import {
  FACULTY_DIRECTORY,
  TeacherProfile,
  TeacherClassSlot,
  getTeacherWeeklySchedule,
} from '../data/teacherRoutineData';
import { useGetAllRoutinesQuery } from '../../../features/routine/routineApi';
import { getAdminClassRoutines } from '../../../features/admin/adminEntityStore';
import { ROLE_THEMES, CampusRole } from '../CampusTypes';

interface TeacherRoutineViewProps {
  onSwitchToBatchView?: () => void;
  role?: CampusRole;
  initialTeacherId?: string;
}

export const TeacherRoutineView: React.FC<TeacherRoutineViewProps> = ({
  onSwitchToBatchView,
  role = 'teacher',
  initialTeacherId,
}) => {
  const navigate = useNavigate();
  const theme = ROLE_THEMES[role] || ROLE_THEMES.teacher;

  // Selected Teacher state
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(
    initialTeacherId || 't-ri'
  );
  const [selectedDay, setSelectedDay] = useState<string>('Tuesday');
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');

  // Active Teacher Profile
  const activeTeacher = useMemo<TeacherProfile>(() => {
    return (
      FACULTY_DIRECTORY.find((t) => t.id === selectedTeacherId) ||
      FACULTY_DIRECTORY[0]
    );
  }, [selectedTeacherId]);

  const { data: allRoutinesData } = useGetAllRoutinesQuery();

  // Weekly Schedule from Real Database / Admin routines, fallback to faculty directory
  const weeklySchedule = useMemo(() => {
    let sourceList: any[] = [];
    if (allRoutinesData?.routines && allRoutinesData.routines.length > 0) {
      sourceList = allRoutinesData.routines;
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
        const map: Record<string, TeacherClassSlot[]> = {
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

          const item: TeacherClassSlot = {
            id: slot._id || slot.id || `rtn_${Date.now()}`,
            day,
            time: `${slot.startTime} - ${slot.endTime}`,
            startTime: slot.startTime || '08:00 AM',
            endTime: slot.endTime || '09:20 AM',
            duration: '1h 20m',
            courseCode,
            courseTitle,
            type: ((slot.type || slot.courseAssignmentId?.courseId?.type || courseTitle || 'Theory').toUpperCase().includes('LAB')) ? 'Lab' : 'Theory',
            credits: slot.courseAssignmentId?.courseId?.credits || 3.0,
            deptCode: (slot.deptCode || activeTeacher.deptCode || 'CSE').toUpperCase(),
            batch: `Batch ${batchCode} (${slot.section || 'A'})`,
            batchNumber: parseInt(batchCode.replace(/\D/g, '') || '65', 10),
            section: slot.section || 'A',
            room,
            building: slot.floor ? `Academic Complex (${slot.floor})` : 'Academic Complex',
            studentsCount: 45,
            status: 'Upcoming',
            crName: 'Class Representative',
            crPhone: '+880 1700-000000',
            topic: courseTitle,
          };

          if (!map[day]) map[day] = [];
          map[day].push(item);
        });

        return map;
      }
    }

    return getTeacherWeeklySchedule(activeTeacher.id);
  }, [activeTeacher, allRoutinesData]);

  // Slots for selected day
  const daySlots = useMemo(() => {
    return weeklySchedule[selectedDay] || [];
  }, [weeklySchedule, selectedDay]);

  // Live class now
  const liveSlot = useMemo(() => {
    return daySlots.find((s) => s.status === 'Live Now');
  }, [daySlots]);

  // Next upcoming class
  const nextSlot = useMemo(() => {
    return (
      daySlots.find((s) => s.status === 'Upcoming') ||
      (daySlots.length > 0 && !liveSlot ? daySlots[0] : null)
    );
  }, [daySlots, liveSlot]);

  // Filtered teachers
  const filteredTeachers = useMemo(() => {
    const q = teacherSearchQuery.trim().toLowerCase();
    if (!q) return FACULTY_DIRECTORY;
    return FACULTY_DIRECTORY.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.initials.toLowerCase().includes(q) ||
        t.deptCode.toLowerCase().includes(q)
    );
  }, [teacherSearchQuery]);

  const daysList = [
    { short: 'SAT', full: 'Saturday' },
    { short: 'SUN', full: 'Sunday' },
    { short: 'MON', full: 'Monday' },
    { short: 'TUE', full: 'Tuesday' },
    { short: 'WED', full: 'Wednesday' },
    { short: 'THU', full: 'Thursday' },
  ];

  const handleLaunchAttendance = (slot: TeacherClassSlot) => {
    const batchNum = slot.batch.replace(/\D/g, '') || '56';
    navigate(
      `/teacher/courses/${encodeURIComponent(slot.courseCode)}/${batchNum}/${encodeURIComponent(
        slot.section
      )}`
    );
  };

  return (
    <div className="space-y-3">
      {/* 1. TOP BAR: Teacher Info & Switcher (Simple, Clean, Minimal) */}
      <div className="bg-white rounded p-3 border border-slate-200 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            style={{ backgroundColor: activeTeacher.avatarBg }}
            className="w-9 h-9 rounded text-white font-mono font-bold text-xs flex items-center justify-center shrink-0"
          >
            {activeTeacher.initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 leading-tight">
                {activeTeacher.name}
              </h2>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                {activeTeacher.deptCode}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {activeTeacher.room}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTeacherModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>Change</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {onSwitchToBatchView && (
            <button
              onClick={onSwitchToBatchView}
              className="px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              Batch Routine
            </button>
          )}
        </div>
      </div>

      {/* 2. DAY SELECTOR BUTTONS */}
      <div className="bg-white rounded p-1 border border-slate-200">
        <div className="grid grid-cols-6 gap-1">
          {daysList.map((d) => {
            const isSelected = selectedDay === d.full;
            return (
              <button
                key={d.short}
                onClick={() => setSelectedDay(d.full)}
                className={`py-1.5 rounded text-xs font-bold transition-colors text-center cursor-pointer ${
                  isSelected
                    ? 'bg-[#990000] text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {d.short}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. NOW & NEXT CLASS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* NOW */}
        <div className="bg-white rounded p-3.5 border border-slate-200 border-l-4 border-l-[#990000]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            NOW
          </span>
          {liveSlot ? (
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                {liveSlot.courseTitle}
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">
                {liveSlot.courseCode} • {liveSlot.batch} ({liveSlot.section}) • {liveSlot.time}
              </p>
              <div className="flex items-center justify-between gap-2 mt-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200 font-mono">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  <span>{liveSlot.room}</span>
                </span>
                <button
                  onClick={() => handleLaunchAttendance(liveSlot)}
                  className="px-3 py-1 rounded bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Attendance
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs italic text-slate-400 font-medium py-1">
              No class right now
            </p>
          )}
        </div>

        {/* NEXT */}
        <div className="bg-white rounded p-3.5 border border-slate-200 border-l-4 border-l-slate-400">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            NEXT CLASS
          </span>
          {nextSlot ? (
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                {nextSlot.courseTitle}
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">
                {nextSlot.courseCode} • {nextSlot.batch} ({nextSlot.section}) • {nextSlot.time}
              </p>
              <div className="flex items-center justify-between gap-2 mt-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200 font-mono">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  <span>{nextSlot.room}</span>
                </span>
                <button
                  onClick={() => handleLaunchAttendance(nextSlot)}
                  className="px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Attendance
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs italic text-slate-400 font-medium py-1">
              No upcoming classes
            </p>
          )}
        </div>
      </div>

      {/* 4. SELECTED DAY'S SCHEDULE LIST */}
      <div className="space-y-2 pt-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 px-1">
          {selectedDay}'s Schedule
        </h3>

        {daySlots.length === 0 ? (
          <div className="bg-white rounded p-6 border border-slate-200 text-center">
            <p className="text-xs font-semibold text-slate-500">No classes scheduled</p>
          </div>
        ) : (
          <div className="space-y-2">
            {daySlots.map((slot, idx) => (
              <div
                key={slot.id}
                className="bg-white rounded p-3 border border-slate-200 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold font-mono text-[#990000] w-6 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 leading-snug">
                      {slot.courseTitle}
                    </h4>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      {slot.courseCode} • {slot.batch} ({slot.section})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-semibold text-slate-600 font-mono hidden sm:inline">
                    {slot.time}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                    {slot.room}
                  </span>
                  <button
                    onClick={() => handleLaunchAttendance(slot)}
                    className="p-1.5 rounded bg-slate-100 hover:bg-[#990000] hover:text-white text-slate-700 border border-slate-200 cursor-pointer transition-colors"
                    title="Take Attendance"
                  >
                    <FileCheck className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. WEEKLY SCHEDULE */}
      <div className="space-y-2 pt-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 px-1">
          Weekly Schedule
        </h3>

        <div className="space-y-2">
          {daysList.map((d) => {
            const slots = weeklySchedule[d.full] || [];
            return (
              <div
                key={d.short}
                className="bg-white rounded border border-slate-200 overflow-hidden"
              >
                <div className="bg-slate-100 px-3.5 py-1.5 flex items-center justify-between border-b border-slate-200">
                  <span className="text-xs font-bold text-slate-800 tracking-wide">
                    {d.full}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-600">
                    {slots.length} classes
                  </span>
                </div>

                {slots.length === 0 ? (
                  <div className="p-2.5 text-center text-xs text-slate-400 italic">
                    No classes
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {slots.map((s, sIdx) => (
                      <div
                        key={sIdx}
                        className="px-3.5 py-2 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                      >
                        <div>
                          <h5 className="text-xs font-semibold text-slate-900">
                            {s.courseTitle}
                          </h5>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {s.courseCode} • {s.batch} ({s.section})
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] font-semibold text-slate-600 font-mono hidden sm:inline">
                            {s.time}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                            {s.room}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. SWITCH TEACHER MODAL (Simple, Clean) */}
      {isTeacherModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded max-w-sm w-full max-h-[80vh] flex flex-col border border-slate-200 overflow-hidden">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Select Teacher
              </h3>
              <button
                onClick={() => setIsTeacherModalOpen(false)}
                className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-slate-200 bg-slate-50">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={teacherSearchQuery}
                  onChange={(e) => setTeacherSearchQuery(e.target.value)}
                  placeholder="Search teacher or department..."
                  className="w-full pl-9 pr-3 py-1.5 rounded bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#990000]"
                />
              </div>
            </div>

            <div className="p-2.5 overflow-y-auto space-y-1 flex-1">
              {filteredTeachers.map((teacher) => {
                const isSelected = teacher.id === activeTeacher.id;
                return (
                  <div
                    key={teacher.id}
                    onClick={() => {
                      setSelectedTeacherId(teacher.id);
                      setIsTeacherModalOpen(false);
                    }}
                    className={`p-2 rounded border transition-colors cursor-pointer flex items-center justify-between gap-2.5 ${
                      isSelected
                        ? 'border-[#990000] bg-red-50/60'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        style={{ backgroundColor: teacher.avatarBg }}
                        className="w-8 h-8 rounded text-white font-mono font-bold text-xs flex items-center justify-center shrink-0"
                      >
                        {teacher.initials}
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-slate-900 block leading-tight">
                          {teacher.name}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">
                          {teacher.deptCode} • {teacher.room}
                        </span>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#990000]" />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherRoutineView;
