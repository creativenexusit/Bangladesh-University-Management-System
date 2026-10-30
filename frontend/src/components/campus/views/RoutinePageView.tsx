import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  X,
  ChevronRight,
  Clock,
  MapPin,
  Calendar,
  UserCheck,
  Sparkles,
  User,
  GraduationCap,
  Users,
} from 'lucide-react';
import { CampusRole, ROLE_THEMES, getActiveCampusRole, resolveDeptCodeFromProfile } from '../CampusTypes';
import {
  CAMPUS_DEPARTMENTS,
  DepartmentInfo,
  BatchInfo,
  SectionInfo,
  RoutineClassItem,
  makeSections,
} from '../data/routineDirectoryData';
import { TeacherRoutineView } from './TeacherRoutineView';

interface RoutinePageViewProps {
  role?: CampusRole;
  onBack?: () => void;
}

export const RoutinePageView: React.FC<RoutinePageViewProps> = ({ role, onBack }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const currentRole = role || getActiveCampusRole();
  const theme = ROLE_THEMES[currentRole];

  // Parse from URL - support BOTH path-based & query-based:
  // 1. /routine?dept=cse&batch=46&section=A
  // 2. /routine/dept=cse/batch=46/section=A (or btach=46)
  // 3. /routine/cse/46/A
  const { currentDeptId, currentBatchId, currentSectionId, isPersonalRoutine } = useMemo(() => {
    let dept = searchParams.get('dept') || '';
    let batch = searchParams.get('batch') || searchParams.get('btach') || '';
    let section = searchParams.get('section') || '';

    // Inspect pathname after /routine
    const pathAfterRoutine = location.pathname.replace(/^\/routine\/?/, '');
    if (pathAfterRoutine) {
      if (pathAfterRoutine === 'browse' || pathAfterRoutine === 'all') {
        return { currentDeptId: '', currentBatchId: '', currentSectionId: '', isPersonalRoutine: false };
      }

      const segments = pathAfterRoutine.split('/').filter(Boolean);

      // A: key=value format (dept=cse/batch=46/section=A)
      segments.forEach((seg) => {
        const decoded = decodeURIComponent(seg);
        if (decoded.toLowerCase().startsWith('dept=')) {
          dept = decoded.substring(5);
        } else if (
          decoded.toLowerCase().startsWith('batch=') ||
          decoded.toLowerCase().startsWith('btach=')
        ) {
          batch = decoded.replace(/^(batch|btach)=/i, '');
        } else if (decoded.toLowerCase().startsWith('section=')) {
          section = decoded.substring(8);
        }
      });

      // B: positional format (/routine/cse/46/A)
      if (!dept && segments[0] && !segments[0].includes('=')) {
        dept = decodeURIComponent(segments[0]);
        if (segments[1] && !segments[1].includes('=')) {
          batch = decodeURIComponent(segments[1]);
          if (segments[2] && !segments[2].includes('=')) {
            section = decodeURIComponent(segments[2]);
          }
        }
      }
    }

    let isPersonal = false;
    // If not specified in URL or params, directly load from student profile!
    if (!dept) {
      try {
        const saved = localStorage.getItem('dailycampus_user_profile');
        if (saved) {
          const p = JSON.parse(saved);
          dept = resolveDeptCodeFromProfile(p.dept || p.department);
          if (!batch) batch = (p.batch || '56').trim();
          if (!section) section = (p.section || 'A').trim().toUpperCase();
          isPersonal = true;
        }
      } catch {}
      if (!dept) {
        dept = 'cse';
        if (!batch) batch = '56';
        if (!section) section = 'A';
      }
    }

    return {
      currentDeptId: dept,
      currentBatchId: batch,
      currentSectionId: section,
      isPersonalRoutine: isPersonal,
    };
  }, [location.pathname, searchParams]);

  // Mode: 'batch' (Student/Batch Directory) or 'teacher' (Faculty Schedule)
  const isTeacherRole = currentRole === 'teacher';
  const hasTeacherParam =
    searchParams.get('mine') === 'true' ||
    searchParams.get('view') === 'teacher' ||
    searchParams.get('role') === 'teacher' ||
    Boolean(searchParams.get('teacher'));

  const [routineMode, setRoutineMode] = useState<'batch' | 'teacher'>(
    hasTeacherParam || isTeacherRole ? 'teacher' : 'batch'
  );

  useEffect(() => {
    if (hasTeacherParam || isTeacherRole) {
      setRoutineMode('teacher');
    }
  }, [hasTeacherParam, isTeacherRole]);

  // Live Digital Clock state
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = currentTime.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const [timeDigits, timePeriod] = timeString.split(' ');

  // Format today's date: e.g. "Tuesday 20 October"
  const formattedTodayDate = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  // Search states
  const [deptSearch, setDeptSearch] = useState('');
  const [batchSearch, setBatchSearch] = useState('');
  const [selectedDay, setSelectedDay] = useState('Tuesday');

  // Day tabs mapper
  const dayTabs = [
    { short: 'SAT', full: 'Saturday' },
    { short: 'SUN', full: 'Sunday' },
    { short: 'MON', full: 'Monday' },
    { short: 'TUE', full: 'Tuesday' },
    { short: 'WED', full: 'Wednesday' },
    { short: 'THU', full: 'Thursday' },
  ];

  // Active department
  const activeDepartment = useMemo<DepartmentInfo | undefined>(() => {
    if (!currentDeptId) return undefined;
    const cleanDept = currentDeptId.trim().toLowerCase();
    return CAMPUS_DEPARTMENTS.find(
      (d) =>
        d.id.toLowerCase() === cleanDept ||
        d.code.toLowerCase() === cleanDept ||
        (cleanDept === 'css' && d.id === 'cse') ||
        (cleanDept === 'architecture' && d.id === 'arch') ||
        (cleanDept === 'arch' && d.id === 'arch') ||
        (cleanDept === 'pharmacy' && d.id === 'pharm') ||
        (cleanDept === 'pharma' && d.id === 'pharm') ||
        (cleanDept === 'pharm' && d.id === 'pharm') ||
        (cleanDept === 'mathematics' && d.id === 'math') ||
        (cleanDept === 'math' && d.id === 'math') ||
        (cleanDept === 'english' && d.id === 'eng') ||
        (cleanDept === 'eng' && d.id === 'eng') ||
        (cleanDept === 'economics' && d.id === 'econ') ||
        (cleanDept === 'econ' && d.id === 'econ') ||
        (cleanDept === 'sociology' && d.id === 'soc') ||
        (cleanDept === 'soc' && d.id === 'soc')
    );
  }, [currentDeptId]);

  // Active batch
  const activeBatch = useMemo<BatchInfo | undefined>(() => {
    if (!activeDepartment || !currentBatchId) return undefined;
    const cleanBatch = currentBatchId.trim().toLowerCase().replace(/^batch-?/, '');
    const found = activeDepartment.batches.find(
      (b) =>
        b.id === cleanBatch ||
        b.id === currentBatchId ||
        b.name.toLowerCase() === `batch ${cleanBatch}` ||
        b.name.toLowerCase() === currentBatchId.toLowerCase()
    );
    if (found) return found;

    // Dynamically generate batch if not pre-seeded
    const batchNum = parseInt(cleanBatch, 10) || 56;
    return {
      id: `${batchNum}`,
      batchNumber: batchNum,
      name: `Batch ${batchNum}`,
      semester: `Semester ${Math.max(1, 56 - batchNum)}`,
      shortSemester: `${Math.max(1, 56 - batchNum)}th Sem`,
      shift: batchNum % 5 === 0 ? 'Evening Shift' : 'Day Shift',
      academicSession: 'Summer 2026',
      advisor: `Advisor (${activeDepartment.code})`,
      totalStudents: 140,
      sections: makeSections(activeDepartment.code, batchNum),
    };
  }, [activeDepartment, currentBatchId]);

  // Active section
  const activeSection = useMemo<SectionInfo | undefined>(() => {
    if (!activeBatch || activeBatch.sections.length === 0) return undefined;
    if (!currentSectionId) return activeBatch.sections[0];
    const cleanSec = currentSectionId.trim().toUpperCase().replace(/^SECTION\s*/, '');
    const match = activeBatch.sections.find(
      (s) =>
        s.id.toUpperCase() === cleanSec ||
        s.id.toUpperCase().endsWith(cleanSec) ||
        s.name.toUpperCase().endsWith(cleanSec) ||
        s.name.toUpperCase().includes(cleanSec)
    );
    return match || activeBatch.sections[0];
  }, [activeBatch, currentSectionId]);

  // Navigation handlers
  const handleSelectDept = (deptId: string) => {
    navigate(`/routine/dept=${deptId.toLowerCase()}`);
    setBatchSearch('');
  };

  const handleSelectBatch = (batchId: string) => {
    if (!activeDepartment) return;
    const targetBatch = activeDepartment.batches.find((b) => b.id === batchId);
    const defaultSec = targetBatch?.sections[0]?.id || 'A';
    navigate(
      `/routine/dept=${activeDepartment.id.toLowerCase()}/batch=${batchId}/section=${defaultSec}`
    );
  };

  const handleSelectSection = (secId: string) => {
    if (!activeDepartment || !activeBatch) return;
    navigate(
      `/routine/dept=${activeDepartment.id.toLowerCase()}/batch=${activeBatch.id}/section=${secId}`
    );
  };

  const handleBackNavigation = () => {
    if (activeBatch && activeDepartment) {
      navigate(`/routine/dept=${activeDepartment.id.toLowerCase()}`);
    } else if (activeDepartment) {
      navigate('/routine');
    } else {
      if (onBack) onBack();
      else navigate('/');
    }
  };

  // Filtered departments: search by code/name
  const filteredDepartments = useMemo(() => {
    return CAMPUS_DEPARTMENTS.filter((dept) => {
      const q = deptSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        dept.code.toLowerCase().includes(q) ||
        dept.name.toLowerCase().includes(q) ||
        dept.bengaliName.toLowerCase().includes(q)
      );
    });
  }, [deptSearch]);

  // Filtered batches: search by batch name / number
  const filteredBatches = useMemo(() => {
    if (!activeDepartment) return [];
    const q = batchSearch.trim().toLowerCase();
    if (!q) return activeDepartment.batches;
    return activeDepartment.batches.filter((batch) => {
      return (
        batch.name.toLowerCase().includes(q) ||
        batch.id.includes(q)
      );
    });
  }, [activeDepartment, batchSearch]);

  // Routine slots for selected day
  const routineSlotsForDay: RoutineClassItem[] = useMemo(() => {
    if (!activeSection) return [];
    return activeSection.routinesByDay[selectedDay] || activeSection.routinesByDay['Today'] || [];
  }, [activeSection, selectedDay]);

  // Live class (if any)
  const liveSlot = useMemo(() => {
    return routineSlotsForDay.find((slot) => slot.status === 'Live Now');
  }, [routineSlotsForDay]);

  // Next upcoming class
  const nextSlot = useMemo(() => {
    return (
      routineSlotsForDay.find((slot) => slot.status === 'Upcoming') ||
      routineSlotsForDay[0]
    );
  }, [routineSlotsForDay]);

  // Weekly days list
  const weeklyDays = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

  return (
    <div className="w-full min-h-screen bg-[#f4f7fb] flex flex-col font-sans select-none pb-28">
      {/* 1. TOP HEADER WITH BACK BUTTON & TITLE */}
      <div className="sticky top-0 sm:top-16 z-30 bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleBackNavigation}
              className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              {routineMode === 'teacher' ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000]">
                    FACULTY
                  </span>
                  <h1 className="text-base font-bold text-slate-900 leading-tight">
                    Faculty Routine
                  </h1>
                </div>
              ) : activeBatch && activeDepartment ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000]">
                    {activeDepartment.code}
                  </span>
                  <h1 className="text-base font-bold text-slate-900 leading-tight">
                    {activeBatch.name} • {activeSection?.name || 'Classes'}
                  </h1>
                </div>
              ) : activeDepartment ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000]">
                    {activeDepartment.code}
                  </span>
                  <h1 className="text-base font-bold text-slate-900 leading-tight">
                    Batches
                  </h1>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000]">
                    ROUTINE
                  </span>
                  <h1 className="text-base font-bold text-slate-900 leading-tight">
                    Routine Directory
                  </h1>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Dual Mode Switcher in Header */}
            <div className="bg-slate-100 p-0.5 rounded border border-slate-200 flex items-center text-xs font-semibold">
              <button
                onClick={() => setRoutineMode('batch')}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  routineMode === 'batch'
                    ? 'bg-[#990000] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Batch
              </button>
              <button
                onClick={() => setRoutineMode('teacher')}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  routineMode === 'teacher'
                    ? 'bg-[#990000] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Faculty
              </button>
            </div>

            {routineMode === 'batch' && activeDepartment && (
              <button
                onClick={() => navigate('/routine/browse')}
                className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                title="Browse other departments and batches"
              >
                Browse All
              </button>
            )}

            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000] hidden sm:inline-block">
              {currentRole.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* 2. BODY CONTENT */}
      <div className="w-full max-w-4xl mx-auto px-4 py-4 flex-1">
        {routineMode === 'teacher' ? (
          <TeacherRoutineView
            role={currentRole}
            initialTeacherId={searchParams.get('teacher') || undefined}
            onSwitchToBatchView={() => setRoutineMode('batch')}
          />
        ) : activeDepartment && activeBatch && activeSection ? (
          <div
            key={`level3-${activeDepartment.id}-${activeBatch.id}`}
            className="space-y-3.5"
          >
            {/* Top Title Banner & Digital Clock Card */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 leading-snug">
                  {activeBatch.name} - {activeSection.name.replace('Section ', '')}
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {formattedTodayDate}
                </p>
              </div>

              {/* Digital Live Clock */}
              <div className="bg-white border border-slate-200 rounded px-3 py-1.5 flex items-baseline gap-1.5 shrink-0">
                <span className="text-lg font-bold text-slate-900 font-mono">
                  {timeDigits}
                </span>
                <span className="text-xs font-bold font-mono text-[#990000]">
                  {timePeriod}
                </span>
              </div>
            </div>

            {/* Section Switcher Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
              <span className="text-xs font-semibold text-slate-500 mr-1 shrink-0">Section:</span>
              {activeBatch.sections.map((sec) => {
                const isSelected = activeSection.id === sec.id;
                return (
                  <button
                    key={sec.id}
                    onClick={() => handleSelectSection(sec.id)}
                    className={`py-1 px-3 rounded text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#990000] text-white'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {sec.name}
                  </button>
                );
              })}
            </div>

            {/* Horizontal Day Selector Pills */}
            <div className="bg-white rounded p-1 border border-slate-200">
              <div className="grid grid-cols-6 gap-1">
                {dayTabs.map((day) => {
                  const isSelected = selectedDay === day.full;
                  return (
                    <button
                      key={day.short}
                      onClick={() => setSelectedDay(day.full)}
                      className={`py-1.5 rounded text-xs font-bold transition-colors text-center tracking-wider cursor-pointer ${
                        isSelected
                          ? 'bg-[#990000] text-white'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Status Cards Row (NOW and NEXT CLASS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Card 1: NOW */}
              <div className="bg-white rounded p-3.5 border border-slate-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block mb-1">
                  NOW
                </span>
                {liveSlot ? (
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {liveSlot.title}
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 font-medium">
                      {liveSlot.code} • {liveSlot.time}
                    </p>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 mt-2 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
                      <MapPin className="w-3 h-3 text-[#990000]" />
                      <span>{liveSlot.room}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 font-medium py-1">
                    No class right now
                  </p>
                )}
              </div>

              {/* Card 2: NEXT CLASS */}
              <div className="bg-white rounded p-3.5 border border-slate-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#990000] font-mono block mb-1">
                  {selectedDay.toUpperCase()}'S NEXT CLASS
                </span>
                {nextSlot ? (
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {nextSlot.title}
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 font-medium">
                      {nextSlot.code} • {nextSlot.time}
                    </p>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 mt-2 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
                      <MapPin className="w-3 h-3 text-[#990000]" />
                      <span>{nextSlot.room}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 font-medium py-1">
                    No upcoming classes
                  </p>
                )}
              </div>
            </div>

            {/* Selected Day's Schedule List */}
            <div className="space-y-2 pt-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono px-1">
                {selectedDay}'s Schedule
              </h3>

              {routineSlotsForDay.length === 0 ? (
                <div className="bg-white rounded p-6 border border-slate-200 text-center space-y-2">
                  <Calendar className="w-6 h-6 text-slate-300 mx-auto" />
                  <p className="text-xs font-semibold text-slate-600">No classes scheduled on {selectedDay}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {routineSlotsForDay.map((slot, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded p-3.5 border border-slate-200 hover:border-[#990000]/40 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold font-mono text-[#990000] w-5 shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 leading-snug">
                            {slot.title}
                          </h4>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">
                            {slot.code} • {slot.teacher}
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
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* WEEKLY SCHEDULE Section */}
            <div className="space-y-2.5 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono px-1">
                WEEKLY SCHEDULE
              </h3>

              <div className="space-y-2.5">
                {weeklyDays.map((dayName) => {
                  const daySlots = activeSection.routinesByDay[dayName] || [];
                  return (
                    <div
                      key={dayName}
                      className="bg-white rounded border border-slate-200 overflow-hidden"
                    >
                      {/* Day Header Row */}
                      <div className="bg-slate-100 px-3.5 py-2 flex items-center justify-between border-b border-slate-200">
                        <span className="text-xs font-bold text-slate-900 tracking-wide">
                          {dayName}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          {daySlots.length} classes
                        </span>
                      </div>

                      {/* Day's Classes List */}
                      {daySlots.length === 0 ? (
                        <div className="p-3 text-center text-xs text-slate-400 italic">
                          No classes scheduled
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {daySlots.map((slot, sIdx) => (
                            <div
                              key={sIdx}
                              className="px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
                            >
                              <div>
                                <h5 className="text-xs font-bold text-slate-900">
                                  {slot.title}
                                </h5>
                                <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                                  {slot.code} • {slot.teacher}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[11px] font-medium text-slate-600 font-mono hidden sm:inline">
                                  {slot.time}
                                </span>
                                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                                  {slot.room}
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
          </div>
        ) : activeDepartment ? (
          /* LEVEL 2: DEPARTMENT'S BATCHES LIST */
          <div
            key={`level2-${activeDepartment.id}`}
            className="space-y-3"
          >
            {/* Search Bar for Batches */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={batchSearch}
                onChange={(e) => setBatchSearch(e.target.value)}
                placeholder="Search batch..."
                className="w-full pl-9 pr-8 py-1.5 rounded bg-white border border-slate-300 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors"
              />
              {batchSearch && (
                <button
                  onClick={() => setBatchSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Batches Grid */}
            {filteredBatches.length === 0 ? (
              <div className="bg-white rounded p-8 border border-slate-200 text-center space-y-2">
                <Search className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-semibold text-slate-600">No batch found</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {filteredBatches.map((batch) => (
                  <div
                    key={batch.id}
                    onClick={() => handleSelectBatch(batch.id)}
                    className="bg-white rounded p-3 border border-slate-200 hover:border-[#990000]/40 transition-colors cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded flex items-center justify-center font-mono font-bold text-xs shrink-0 bg-red-50 text-[#990000] border border-red-200">
                        B{batch.batchNumber}
                      </div>
                      <span className="text-xs font-bold text-slate-900 group-hover:text-[#990000] transition-colors">
                        {batch.name}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#990000] transition-colors" />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* LEVEL 1: DEPARTMENTS LIST */
          <div
            key="level1-departments"
            className="space-y-3"
          >
            {/* Search Bar at Top */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={deptSearch}
                onChange={(e) => setDeptSearch(e.target.value)}
                placeholder="Search department..."
                className="w-full pl-9 pr-8 py-1.5 rounded bg-white border border-slate-300 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors"
              />
              {deptSearch && (
                <button
                  onClick={() => setDeptSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Department List */}
            {filteredDepartments.length === 0 ? (
              <div className="bg-white rounded p-8 border border-slate-200 text-center space-y-2">
                <Search className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-semibold text-slate-600">No department found</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {filteredDepartments.map((dept) => (
                  <div
                    key={dept.id}
                    onClick={() => handleSelectDept(dept.id)}
                    className="bg-white rounded p-3 border border-slate-200 hover:border-[#990000]/40 transition-colors cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded flex items-center justify-center font-mono font-bold text-xs shrink-0 bg-red-50 text-[#990000] border border-red-200">
                        {dept.code}
                      </div>
                      <span className="text-xs font-bold text-slate-900 group-hover:text-[#990000] transition-colors">
                        {dept.name}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#990000] transition-colors" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
