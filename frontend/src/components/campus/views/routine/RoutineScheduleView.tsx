import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Calendar, Database, Clock, BookOpen } from 'lucide-react';
import {
  useGetDepartmentsQuery,
  useGetAllBatchesQuery,
} from '../../../../features/infrastructure/infrastructureApi';
import {
  useGetDepartmentSpreadsheetQuery,
  useGetAllRoutinesQuery,
} from '../../../../features/routine/routineApi';
import { getAdminClassRoutines } from '../../../../features/admin/adminEntityStore';
import { CAMPUS_DEPARTMENTS, RoutineClassItem } from '../../data/routineDirectoryData';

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
  const { data: dbSpreadsheetData, isLoading: isSpreadsheetLoading } = useGetDepartmentSpreadsheetQuery(deptMongoId || activeDept.code, {
    skip: !activeDept.code || !batchNumber,
  });
  const { data: allRoutinesData, isLoading: isAllRoutinesLoading } = useGetAllRoutinesQuery({ deptCode: activeDept.code });

  const isLoading = isSpreadsheetLoading && isAllRoutinesLoading;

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

  // 5. Match routine slots from Real Backend DB & Admin Store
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

    if (!sourceList || !Array.isArray(sourceList)) {
      return [];
    }

    const cleanBatchStr = `${batchNumber}`.toLowerCase().replace(/\D/g, '');
    const cleanSection = (currentSection || 'A').toUpperCase();

    return sourceList.filter((slot: any) => {
      const slotDept = (slot.deptCode || slot.departmentId?.shortCode || slot.department || '').toString().toUpperCase();
      const targetDept = (activeDept.code || deptCode || 'CSE').toUpperCase();
      const deptMatches = !slotDept || slotDept === targetDept || slotDept.includes(targetDept) || targetDept.includes(slotDept);

      const slotBatchCode = (slot.batch || slot.batchId?.batchCode || slot.batchId?.batchName || slot.batchId || '').toString().toLowerCase().replace(/\D/g, '');
      const slotBatchName = (slot.batchName || slot.batchId?.batchName || '').toString().toLowerCase();
      const batchMatches =
        slotBatchCode === cleanBatchStr ||
        slotBatchName.includes(cleanBatchStr) ||
        !cleanBatchStr;

      const slotSec = (slot.section || slot.currentSection || '').toString().trim().toUpperCase();
      const secMatches = !slotSec || slotSec === cleanSection || slotSec === 'ALL' || !cleanSection;

      return deptMatches && batchMatches && secMatches;
    });
  }, [allRoutinesData, dbSpreadsheetData, batchNumber, currentSection, activeDept, deptCode]);

  const isRealData = backendMatchingSlots.length > 0;

  // 6. Group Real Slots by Day (With Department Fallback if no custom slots yet)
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
        const code = slot.courseCode || slot.courseAssignmentId?.courseId?.code || 'CLASS';
        const title = slot.courseTitle || slot.courseAssignmentId?.courseId?.title || 'Course Lecture';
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
    } else {
      // Fallback: load department curriculum routine slots if no custom routine slots scheduled in DB yet
      const cleanNum = parseInt(`${batchNumber}`.replace(/\D/g, '') || '0', 10);
      const cleanSec = (currentSection || 'A').toUpperCase();
      const staticDept = CAMPUS_DEPARTMENTS.find(
        (d) => d.id.toLowerCase() === activeDept.code.toLowerCase() || d.code.toLowerCase() === activeDept.code.toLowerCase()
      );
      const staticBatch = staticDept?.batches?.find((b) => b.batchNumber === cleanNum);
      const staticSec = staticBatch?.sections?.find(
        (s) => s.id.toUpperCase() === cleanSec || s.name.toUpperCase().includes(cleanSec)
      ) || staticBatch?.sections?.[0];

      if (staticSec?.routinesByDay) {
        ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].forEach((day) => {
          if (staticSec.routinesByDay[day]) {
            map[day] = staticSec.routinesByDay[day];
          }
        });
      }
    }

    return map;
  }, [backendMatchingSlots, activeDept, batchNumber, currentSection]);

  const totalClasses = Object.values(slotsByDay).reduce((acc, list) => acc + list.length, 0);
  const hasClasses = totalClasses > 0;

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
          <span className="inline-flex items-center gap-1 text-[12px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
            <Database className="w-3.5 h-3.5 text-emerald-600" />
            Live
          </span>
        ) : hasClasses ? (
          <span className="inline-flex items-center gap-1 text-[12px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
            Class Routine
          </span>
        ) : null}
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
        ) : !hasClasses ? (
          <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-3 shadow-2xs">
            <div className="w-14 h-14 mx-auto rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400">
              <Calendar className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-800">Routine Not Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No class routine has been published for {activeDept.code} Batch {batchNumber} (Section {currentSection}) yet.
              </p>
            </div>
          </div>
        ) : currentDaySlots.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-2 shadow-2xs">
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">No classes scheduled on {selectedDay}</h3>
            <p className="text-xs text-slate-500">Enjoy your study time or weekend!</p>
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


