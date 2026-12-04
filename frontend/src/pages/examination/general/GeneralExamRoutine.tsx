import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Printer,
  LayoutGrid,
  FileSpreadsheet,
  Clock,
} from 'lucide-react';
import { ExamRoutineSlotItem } from '../../../features/examination/examRoutineApi';

interface GeneralExamRoutineProps {
  exams: ExamRoutineSlotItem[];
  selectedDept: string;
  searchQuery?: string;
}

export const GeneralExamRoutine: React.FC<GeneralExamRoutineProps> = ({
  exams,
  selectedDept,
  searchQuery = '',
}) => {
  // View mode: 'cards' (mobile-first default) or 'table' (master sheet)
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Batch & Section Filters
  const [batchFilter, setBatchFilter] = useState<string>('ALL');
  const [sectionFilter, setSectionFilter] = useState<string>('ALL');

  // Extract all batches present in the current department exams
  const availableBatches = useMemo(() => {
    const set = new Set<string>();
    exams.forEach((e) => {
      if (e.batch && e.batch.trim()) set.add(e.batch.trim());
    });
    return Array.from(set).sort((a, b) => {
      const numA = parseInt(a, 10);
      const numB = parseInt(b, 10);
      if (!isNaN(numA) && !isNaN(numB)) return numB - numA;
      return a.localeCompare(b);
    });
  }, [exams]);

  // Extract all sections present
  const availableSections = useMemo(() => {
    const set = new Set<string>();
    exams.forEach((e) => {
      if (e.section && e.section.trim()) set.add(e.section.trim().toUpperCase());
    });
    return Array.from(set).sort();
  }, [exams]);

  // Filter exams by Batch, Section, and Search Query
  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return exams.filter((e) => {
      const matchBatch = batchFilter === 'ALL' || e.batch === batchFilter;
      const matchSec = sectionFilter === 'ALL' || (e.section || 'A').toUpperCase() === sectionFilter.toUpperCase();
      const matchSearch =
        !q ||
        (e.courseCode || '').toLowerCase().includes(q) ||
        (e.courseTitle || '').toLowerCase().includes(q) ||
        (e.roomCode || '').toLowerCase().includes(q) ||
        (e.invigilator || '').toLowerCase().includes(q) ||
        (e.coInvigilators || '').toLowerCase().includes(q) ||
        (e.batch || '').toLowerCase().includes(q);

      return matchBatch && matchSec && matchSearch;
    });
  }, [exams, batchFilter, sectionFilter, searchQuery]);

  // Distinct Date Sheets from filtered exams
  const distinctDateSheets = useMemo(() => {
    const map = new Map<string, { key: string; date: string; dayNumber: string; dayOfWeek: string; count: number }>();
    filteredExams.forEach((e) => {
      const key = e.dayNumber || e.examDateStr || e.examDate || 'General';
      if (!map.has(key)) {
        map.set(key, {
          key,
          date: e.examDateStr || e.examDate,
          dayNumber: e.dayNumber || '',
          dayOfWeek: e.dayOfWeek || '',
          count: 0,
        });
      }
      map.get(key)!.count += 1;
    });
    return Array.from(map.values()).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  }, [filteredExams]);

  const [selectedSheetKey, setSelectedSheetKey] = useState<string>('ALL');

  // Auto-select first sheet if 'ALL' is not selected and sheet doesn't exist
  React.useEffect(() => {
    if (
      distinctDateSheets.length > 0 &&
      selectedSheetKey !== 'ALL' &&
      !distinctDateSheets.some((d) => d.key === selectedSheetKey)
    ) {
      setSelectedSheetKey('ALL');
    }
  }, [distinctDateSheets, selectedSheetKey]);

  // Exams for the currently selected date tab
  const activeSheetExams = useMemo(() => {
    if (selectedSheetKey === 'ALL') {
      return filteredExams;
    }
    return filteredExams.filter((e) => {
      const k = e.dayNumber || e.examDateStr || e.examDate || 'General';
      return k === selectedSheetKey;
    });
  }, [filteredExams, selectedSheetKey]);

  // Group exams by Shift Time Slot (for clean card sections)
  const slotsGrouped = useMemo(() => {
    const shiftMap = new Map<string, { program: string; timeSlot: string; items: ExamRoutineSlotItem[] }>();

    activeSheetExams.forEach((item) => {
      const timeKey = `${item.programType || 'Day Program'}::${item.timeSlot || '10:00 AM - 11:30 AM'}`;
      if (!shiftMap.has(timeKey)) {
        shiftMap.set(timeKey, {
          program: item.programType || 'Day Program',
          timeSlot: item.timeSlot || '10:00 AM - 11:30 AM',
          items: [],
        });
      }
      shiftMap.get(timeKey)!.items.push(item);
    });

    return Array.from(shiftMap.values()).map((grp) => ({
      ...grp,
      items: grp.items.sort((a, b) => {
        const roomA = a.roomCode || '';
        const roomB = b.roomCode || '';
        if (roomA !== roomB) return roomA.localeCompare(roomB);
        return (a.batch || '').localeCompare(b.batch || '');
      }),
    }));
  }, [activeSheetExams]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-3.5">
      {/* ── 1. DATE TABS (Matching Day Tabs in Class Routine) ─────────────── */}
      {distinctDateSheets.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 print:hidden">
          <button
            onClick={() => setSelectedSheetKey('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-all cursor-pointer ${
              selectedSheetKey === 'ALL'
                ? 'bg-[#990000] text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            All Dates ({filteredExams.length})
          </button>
          {distinctDateSheets.map((sheet) => {
            const isSelected = selectedSheetKey === sheet.key;
            const dateParts = sheet.date ? sheet.date.split(/[-./]/) : [];
            const label =
              dateParts.length >= 3
                ? `${dateParts[dateParts.length - 1]}/${dateParts[dateParts.length - 2]}`
                : sheet.date || sheet.dayNumber;

            return (
              <button
                key={sheet.key}
                onClick={() => setSelectedSheetKey(sheet.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#990000] text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  {label} {sheet.dayOfWeek ? `(${sheet.dayOfWeek.slice(0, 3)})` : ''}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ── 2. BATCH & SECTION FILTERS + VIEW TOGGLE ──────────────────────── */}
      <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-2xs space-y-2.5 print:hidden">
        {/* Batch Pills */}
        {availableBatches.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-1">
              Batch:
            </span>
            <button
              onClick={() => setBatchFilter('ALL')}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer shrink-0 ${
                batchFilter === 'ALL'
                  ? 'bg-[#990000] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All
            </button>
            {availableBatches.map((b) => (
              <button
                key={b}
                onClick={() => setBatchFilter(b)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  batchFilter === b
                    ? 'bg-[#990000] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Batch {b}
              </button>
            ))}
          </div>
        )}

        {/* Section Pills & Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
          {/* Section pills */}
          {availableSections.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-1">
                Section:
              </span>
              <button
                onClick={() => setSectionFilter('ALL')}
                className={`px-2 py-0.5 rounded text-xs font-bold cursor-pointer ${
                  sectionFilter === 'ALL'
                    ? 'bg-[#990000] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All
              </button>
              {availableSections.map((sec) => (
                <button
                  key={sec}
                  onClick={() => setSectionFilter(sec)}
                  className={`px-2 py-0.5 rounded text-xs font-bold cursor-pointer ${
                    sectionFilter === sec
                      ? 'bg-[#990000] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Sec {sec}
                </button>
              ))}
            </div>
          )}

          {/* View Mode (Card vs Sheet) & Print */}
          <div className="flex items-center gap-2 ml-auto">
            {/* Cards vs Sheet Toggle */}
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
              <button
                onClick={() => setViewMode('cards')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
                  viewMode === 'cards'
                    ? 'bg-white text-[#990000] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Mobile First Card View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cards</span>
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
                  viewMode === 'table'
                    ? 'bg-white text-[#990000] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Master Sheet / Table View"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sheet</span>
              </button>
            </div>

            {/* Print Button */}
            <button
              onClick={handlePrint}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── PRINT-ONLY OFFICIAL HEADER ────────────────────────────────────── */}
      <div className="hidden print:block text-center border-b border-gray-400 pb-3 mb-4">
        <h2 className="text-base font-black uppercase tracking-wide">Bangladesh University</h2>
        <h3 className="text-xs font-bold text-gray-800 uppercase">
          Department of {selectedDept} • Examination Routine
        </h3>
        <p className="text-xs font-mono font-bold mt-1 text-gray-600">
          {exams[0]?.examTitle || 'Fall 2026 Examination'}
          {batchFilter !== 'ALL' ? ` • Batch ${batchFilter}` : ''}
          {sectionFilter !== 'ALL' ? ` (Sec ${sectionFilter})` : ''}
        </p>
      </div>

      {/* ── 3. CONTENT RENDERING: MOBILE FIRST CARDS (DEFAULT) ─────────────── */}
      {viewMode === 'cards' ? (
        activeSheetExams.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-2 shadow-2xs">
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">No exams scheduled</h3>
            <p className="text-xs text-slate-500">
              No exam slots found for {selectedDept} with the selected filters.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {slotsGrouped.map((grp, shiftIdx) => (
              <div key={shiftIdx} className="space-y-2">
                {/* Shift / Program Time Header */}
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 font-mono">
                      {grp.timeSlot}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                      {grp.program}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {grp.items.length} {grp.items.length === 1 ? 'course' : 'courses'}
                  </span>
                </div>

                {/* Routine Cards Grid (Matching RoutineScheduleView.tsx) */}
                <div className="grid grid-cols-1 gap-2.5">
                  {grp.items.map((slot, idx) => (
                    <div
                      key={slot.id || (slot as any)._id || idx}
                      className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 hover:border-slate-300 transition-all shadow-2xs flex items-center justify-between gap-3"
                    >
                      {/* Left: Code/Type and Title/Teacher */}
                      <div className="min-w-0 flex-1 space-y-1">
                        {/* Course Code + Batch & Section */}
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#990000]">
                            {slot.courseCode}
                          </span>
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 uppercase font-mono">
                            Batch {slot.batch} {slot.section ? `(${slot.section})` : ''}
                          </span>
                          {slot.dayNumber && (
                            <span className="text-[10px] font-mono text-slate-400">
                              {slot.dayNumber}
                            </span>
                          )}
                        </div>

                        {/* Subject Name + Invigilators */}
                        <div>
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            {slot.courseTitle || slot.courseCode}
                          </h3>
                          <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                            {slot.invigilator ? `Chief: ${slot.invigilator}` : 'Invigilator TBA'}
                            {slot.coInvigilators ? ` • Co: ${slot.coInvigilators}` : ''}
                          </p>
                        </div>
                      </div>

                      {/* Right: Time + Room */}
                      <div className="text-right shrink-0 space-y-0.5">
                        <p className="text-xs sm:text-sm font-bold text-slate-800 font-mono">
                          {slot.timeSlot || grp.timeSlot}
                        </p>
                        <p className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 inline-block font-mono">
                          Room {slot.roomCode || 'TBA'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* ── 4. SHEET / TABLE VIEW (CLASSIC MASTER SHEET) ──────────────────── */
        <div className="bg-white rounded-xl border border-gray-400 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border-b border-gray-400 text-left table-fixed min-w-[650px]">
              <thead>
                <tr className="bg-gray-100 text-gray-900 font-bold border-b border-gray-400 text-xs uppercase tracking-wide">
                  <th className="w-1/5 py-2.5 px-3 text-center border-r border-gray-400 font-bold">
                    Course Code
                  </th>
                  <th className="w-20 py-2.5 px-2 text-center border-r border-gray-400 font-bold">
                    Batch
                  </th>
                  <th className="w-2/5 py-2.5 px-4 border-r border-gray-400 font-bold">
                    Course Title
                  </th>
                  <th className="w-28 py-2.5 px-3 text-center border-r border-gray-400 font-bold">
                    Room No
                  </th>
                  <th className="w-1/4 py-2.5 px-3 border-r border-gray-400 font-bold">
                    Invigilators
                  </th>
                </tr>
              </thead>
              <tbody>
                {activeSheetExams.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-slate-500">
                      No exams scheduled for the selected filters.
                    </td>
                  </tr>
                ) : (
                  activeSheetExams.map((slot, idx) => (
                    <tr
                      key={slot.id || (slot as any)._id || idx}
                      className="border-b border-gray-300 hover:bg-slate-50 transition-colors text-xs"
                    >
                      <td className="py-2 px-3 text-center border-r border-gray-300 font-mono font-bold text-[#990000]">
                        {slot.courseCode}
                      </td>
                      <td className="py-2 px-2 text-center border-r border-gray-300 font-mono font-semibold">
                        {slot.batch} {slot.section ? `(${slot.section})` : ''}
                      </td>
                      <td className="py-2 px-4 border-r border-gray-300 font-semibold text-slate-800">
                        {slot.courseTitle || slot.courseCode}
                      </td>
                      <td className="py-2 px-3 text-center border-r border-gray-300 font-mono font-bold text-emerald-800 bg-emerald-50/50">
                        {slot.roomCode || 'TBA'}
                      </td>
                      <td className="py-2 px-3 border-r border-gray-300 text-[11px] text-slate-700">
                        <div className="font-semibold text-slate-800">{slot.invigilator || '—'}</div>
                        {slot.coInvigilators && (
                          <div className="text-[10px] text-red-700 font-medium">
                            Co: {slot.coInvigilators}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default GeneralExamRoutine;