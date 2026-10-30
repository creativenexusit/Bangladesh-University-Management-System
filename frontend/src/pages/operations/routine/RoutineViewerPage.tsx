import React, { useState, useEffect } from 'react';
import { useAppSelector } from '../../../app/hooks';
import { RoutineViewGrid, RoutineSlot } from '../../../components/reusable/RoutineViewGrid';
import { useGetRoutinesQuery } from '../../../features/operations';
import { offlineDB } from '../../../services/db';
import { Bell, Zap, Search, Calendar } from 'lucide-react';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

const MOCK_ROUTINE_DATA: RoutineSlot[] = [
  {
    id: 'r1',
    day: 'Sunday',
    startTime: '08:30',
    endTime: '10:00',
    courseCode: 'CSE101',
    courseTitle: 'Structured Programming Language',
    teacherName: 'Prof. Rafiqul Islam',
    teacherCode: 'MHR',
    roomNumber: 'Room-402',
    batchCode: 'Batch 56',
    section: 'A',
    isProxy: false,
  },
  {
    id: 'r2',
    day: 'Sunday',
    startTime: '10:00',
    endTime: '11:30',
    courseCode: 'CSE102',
    courseTitle: 'Structured Programming Lab',
    teacherName: 'Engr. Sadia Afrin',
    teacherCode: 'SA',
    roomNumber: 'Lab-301',
    batchCode: 'Batch 56',
    section: 'A',
    isProxy: true,
    proxyTeacherName: 'Engr. Sadia Afrin (Substitute for Dr. Kamal)',
  },
  {
    id: 'r3',
    day: 'Monday',
    startTime: '11:30',
    endTime: '01:00',
    courseCode: 'MATH101',
    courseTitle: 'Differential and Integral Calculus',
    teacherName: 'Dr. Anisur Rahman',
    teacherCode: 'AR',
    roomNumber: 'Room-505',
    batchCode: 'Batch 56',
    section: 'A',
    isProxy: false,
  },
  {
    id: 'r4',
    day: 'Tuesday',
    startTime: '01:30',
    endTime: '03:00',
    courseCode: 'PHY101',
    courseTitle: 'Physics I (Mechanics & Waves)',
    teacherName: 'Dr. Shahabuddin',
    teacherCode: 'SHB',
    roomNumber: 'Room-204',
    batchCode: 'Batch 56',
    section: 'A',
    isProxy: false,
  },
  {
    id: 'r5',
    day: 'Wednesday',
    startTime: '08:30',
    endTime: '10:00',
    courseCode: 'ENG101',
    courseTitle: 'English Communication Skills',
    teacherName: 'Ms. Fahmida Sultana',
    teacherCode: 'FS',
    roomNumber: 'Room-401',
    batchCode: 'Batch 56',
    section: 'A',
    isProxy: false,
  },
];

export const RoutineViewerPage: React.FC = () => {
  const { profile, user } = useAppSelector(state => state.auth);
  const activeBatch = profile?.currentBatch || '56';
  const activeSection = profile?.currentSection || 'A';

  const [selectedDay, setSelectedDay] = useState<string>('Sunday');
  const [routines, setRoutines] = useState<RoutineSlot[]>(MOCK_ROUTINE_DATA);
  const [filterQuery, setFilterQuery] = useState('');
  const [isOfflineCached, setIsOfflineCached] = useState(false);

  // Fetch routines from API
  const { data: serverRoutines } = useGetRoutinesQuery({
    batch: activeBatch,
    section: activeSection,
  });

  useEffect(() => {
    if (serverRoutines && serverRoutines.length > 0) {
      setRoutines(serverRoutines);
      // Cache into local Dexie IndexedDB
      offlineDB.cachedRoutines.put({
        id: `routine_${activeBatch}_${activeSection}`,
        data: serverRoutines,
        updatedAt: Date.now(),
      }).catch(() => {});
    } else {
      // Check offline cache
      offlineDB.cachedRoutines.get(`routine_${activeBatch}_${activeSection}`).then((cached: any) => {
        if (cached && cached.data && cached.data.length > 0) {
          setRoutines(cached.data);
          setIsOfflineCached(true);
        }
      });
    }
  }, [serverRoutines, activeBatch, activeSection]);

  const filteredRoutines = routines.filter(r => {
    const routineDay = (r.day || r.dayOfWeek || '').toLowerCase();
    const matchesDay = selectedDay === 'ALL' || routineDay === selectedDay.toLowerCase();
    const teacherStr = (r.teacherName || r.teacherCode || '').toLowerCase();
    const matchesQuery =
      filterQuery === '' ||
      r.courseCode.toLowerCase().includes(filterQuery.toLowerCase()) ||
      teacherStr.includes(filterQuery.toLowerCase()) ||
      r.roomNumber.toLowerCase().includes(filterQuery.toLowerCase());
    return matchesDay && matchesQuery;
  });

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      {/* Header Info & Batch Badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#990000]" />
          <h2 className="text-base font-bold text-slate-900">Class Routine</h2>
          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200">
            Batch {activeBatch}-{activeSection}
          </span>
        </div>
        {isOfflineCached && (
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 font-semibold">
            <Zap className="w-3.5 h-3.5" />
            <span>Cached</span>
          </span>
        )}
      </div>

      {/* Routine Shift Alert */}
      <div className="p-3 bg-amber-50 border border-amber-200 rounded flex items-center gap-2 text-xs text-amber-800">
        <Bell className="w-4 h-4 text-amber-600 flex-shrink-0" />
        <span className="truncate font-medium">Notice: Lab-301 shifted to Room-402 today for maintenance.</span>
      </div>

      {/* Day Selector */}
      <div className="flex items-center gap-1 overflow-x-auto p-1 bg-slate-100 rounded border border-slate-200">
        <button
          onClick={() => setSelectedDay('ALL')}
          className={`px-3 py-1.5 text-xs font-bold rounded whitespace-nowrap transition-colors ${
            selectedDay === 'ALL'
              ? 'bg-[#990000] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white'
          }`}
        >
          All Days
        </button>
        {DAYS.map(day => (
          <button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`px-3 py-1.5 text-xs font-bold rounded whitespace-nowrap transition-colors ${
              selectedDay === day
                ? 'bg-[#990000] text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white'
            }`}
          >
            {day.slice(0, 3)}
          </button>
        ))}
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search course code, instructor, or classroom..."
          value={filterQuery}
          onChange={e => setFilterQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#990000]"
        />
      </div>

      {/* Routine Cards Grid */}
      <RoutineViewGrid
        slots={filteredRoutines}
        role={(user?.role?.toLowerCase() as any) || 'student'}
      />
    </div>
  );
};
