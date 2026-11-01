import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Calendar, Database } from 'lucide-react';
import {
  useGetDepartmentsQuery,
  useGetAllBatchesQuery,
} from '../../../../features/infrastructure/infrastructureApi';
import { useGetDepartmentSpreadsheetQuery } from '../../../../features/routine/routineApi';
import { CAMPUS_DEPARTMENTS, RoutineClassItem, makeSections } from '../../data/routineDirectoryData';

interface RoutineScheduleViewProps {
  deptCode: string;
  batch: string | number;
  section: string;
  onSelectSection?: (sec: string) => void;
  onBack: () => void;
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

export const RoutineScheduleView: React.FC<RoutineScheduleViewProps> = ({
  deptCode,
  batch,
  section,
  onSelectSection,
  onBack,
}) => {
  const [selectedDay, setSelectedDay] = useState('Sunday');

  // Normalize batch and section
  const batchNumber = parseInt(batch.toString().replace(/\D/g, '') || '0', 10);
  const currentSection = section.toUpperCase().replace(/^SECTION-?/i, '');

  // 1. Fetch departments and batches
  const { data: dbDeptsData } = useGetDepartmentsQuery();
  const { data: dbBatchesData } = useGetAllBatchesQuery();

  // 2. Resolve Active Department
  const activeDept = useMemo(() => {
    const clean = deptCode.trim().toLowerCase();
    const staticDept = CAMPUS_DEPARTMENTS.find(
      (d) => d.id.toLowerCase() === clean || d.code.toLowerCase() === clean
    );
    const dbDept = dbDeptsData?.departments?.find(
      (d) =>
        (d.shortCode || '').toLowerCase() === clean ||
        (d.code || '').toLowerCase() === clean ||
        (d.name || '').toLowerCase() === clean
    );

    return {
      code: (dbDept?.shortCode || staticDept?.code || deptCode).toUpperCase(),
      mongoId: dbDept?._id,
    };
  }, [deptCode, dbDeptsData]);

  // 3. Query Routine Spreadsheet
  const deptMongoId = activeDept.mongoId || '';
  const { data: dbSpreadsheetData, isLoading } = useGetDepartmentSpreadsheetQuery(deptMongoId, {
    skip: !deptMongoId || !batchNumber,
  });

  // 4. Available sections for this batch
  const availableSections = useMemo<string[]>(() => {
    if (!activeDept.mongoId || !batchNumber) {
      return [currentSection || 'A'];
    }

    const cleanBatchStr = `${batchNumber}`;
    const matchingBatches = (dbBatchesData?.batches || []).filter((b: any) => {
      const dId = typeof b.departmentId === 'string'
        ? b.departmentId
        : (b.departmentId?._id || b.departmentId?.toString());
      const bCode = (b.batchCode || '').toString().toLowerCase().replace(/\D/g, '');
      const bName = (b.batchName || '').toString().toLowerCase();
      return dId === activeDept.mongoId && (bCode === cleanBatchStr || bName.includes(cleanBatchStr));
    });

    const secSet = new Set<string>();
    matchingBatches.forEach((b: any) => {
      (b.sections || []).forEach((s: string) => {
        if (s && typeof s === 'string') secSet.add(s.trim().toUpperCase());
      });
    });

    if (secSet.size > 0) {
      return Array.from(secSet).sort();
    }

    return [currentSection || 'A'];
  }, [activeDept, batchNumber, currentSection, dbBatchesData]);

  // 5. Match routine slots from DB
  const backendMatchingSlots = useMemo(() => {
    if (!dbSpreadsheetData?.routines || !Array.isArray(dbSpreadsheetData.routines)) {
      return [];
    }

    const cleanBatchStr = `${batchNumber}`;
    return dbSpreadsheetData.routines.filter((slot: any) => {
      const slotBatchCode = (slot.batchId?.batchCode || '').toString().toLowerCase().replace(/\D/g, '');
      const slotBatchName = (slot.batchId?.batchName || '').toString().toLowerCase();
      const batchMatches =
        slotBatchCode === cleanBatchStr ||
        slotBatchName.includes(cleanBatchStr) ||
        !cleanBatchStr;

      const slotSec = (slot.section || '').toUpperCase();
      const secMatches = slotSec === currentSection || slotSec === 'ALL' || !currentSection;

      return batchMatches && secMatches;
    });
  }, [dbSpreadsheetData, batchNumber, currentSection]);

  const isRealData = backendMatchingSlots.length > 0;

  // 6. Fallback data if DB has no routines yet
  const fallbackSchedule = useMemo(() => {
    const fallbackSections = makeSections(activeDept.code, batchNumber || 68);
    const matched = fallbackSections.find((s) => s.id.toUpperCase() === currentSection);
    return (matched || fallbackSections[0])?.routinesByDay || {};
  }, [activeDept.code, batchNumber, currentSection]);

  // 7. Group Slots by Day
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
        const course = slot.courseAssignmentId?.courseId;
        const teacher = slot.courseAssignmentId?.teacherId;
        const room = slot.roomId;

        const item: RoutineClassItem = {
          time: `${slot.startTime} - ${slot.endTime}`,
          code: course?.code || 'CLASS',
          title: course?.title || 'Course Lecture',
          type: (course?.type || 'THEORY').toUpperCase().includes('LAB') ? 'Lab' : 'Theory',
          room: room?.roomNumber ? `${room.roomNumber}` : 'Room TBA',
          building: room?.buildingName || 'Academic Complex',
          teacher: teacher?.userId?.name || 'Faculty Member',
          teacherInitials: teacher?.initials || 'FAC',
          credits: course?.credits || 3.0,
          status: 'Upcoming',
        };

        if (!map[day]) map[day] = [];
        map[day].push(item);
      });
      return map;
    }

    return fallbackSchedule;
  }, [backendMatchingSlots, fallbackSchedule]);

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

  const currentDaySlots = slotsByDay[selectedDay] || [];

  return (
    <div className="space-y-4">
      {/* Header: Left side Back + Title, Right side Database Badge */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors shadow-2xs cursor-pointer shrink-0"
            title={`Back to ${activeDept.code} Batches`}
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4 text-slate-700" />
          </button>
          <h1 className="text-md sm:text-lg font-semibold text-slate-700 tracking-tight font-mono">
            Batch {batchNumber}-{currentSection}
          </h1>
        </div>

        {isRealData ? (
          <span className="inline-flex items-center gap-1 text-[13px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
            <Database className="w-3 h-3 text-emerald-600" />
            Routine
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
            Demo Routine
          </span>
        )}
      </div>

      {/* Section Switcher Tabs (Only shown if batch has 2 or more configured sections) */}
      {availableSections.length > 1 && onSelectSection && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-1">
            Section:
          </span>
          {availableSections.map((sec) => {
            const isCurrentSec = currentSection === sec;
            return (
              <button
                key={sec}
                onClick={() => onSelectSection(sec)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${isCurrentSec
                  ? 'bg-[#990000] text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
              >
                Section {sec}
              </button>
            );
          })}
        </div>
      )}

      {/* Day Selector Pills */}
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

      {/* Routine Timetable for the Selected Day */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-slate-800">
            {currentDaySlots.length} {currentDaySlots.length === 1 ? 'Class' : 'Classes'}
          </h2>
          <span className="text-xs font-semibold text-slate-500 font-mono">
            {formattedDateTime}
          </span>
        </div>

        {isLoading ? (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-xs font-semibold text-slate-500">
            Loading schedule from database...
          </div>
        ) : currentDaySlots.length === 0 ? (
          <div className="bg-white rounded-xl p-10 border border-slate-200 text-center space-y-2">
            <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-700">No classes scheduled on {selectedDay}</p>
            <p className="text-[11px] text-slate-400">Enjoy your study time or weekend!</p>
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
                  {/* Class Code + Theory or Lab */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#990000]">
                      {slot.code}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 uppercase font-mono">
                      {slot.type}
                    </span>
                  </div>

                  {/* Subject Name + Teacher Name */}
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {slot.title}
                    </h3>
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

export default RoutineScheduleView;


