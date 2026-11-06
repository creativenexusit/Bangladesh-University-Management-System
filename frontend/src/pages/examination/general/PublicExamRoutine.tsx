import React, { useState, useMemo } from 'react';
import { Calendar, Printer, FileSpreadsheet } from 'lucide-react';
import { ExamRoutineSlotItem } from '../../../features/examination/examRoutineApi';

interface PublicExamRoutineProps {
  exams: ExamRoutineSlotItem[];
  selectedDept: string;
}

export const PublicExamRoutine: React.FC<PublicExamRoutineProps> = ({ exams, selectedDept }) => {
  // Distinct Date Sheets
  const distinctDateSheets = useMemo(() => {
    const map = new Map<string, { date: string; dayNumber: string; dayOfWeek: string; count: number }>();
    exams.forEach((e) => {
      const key = e.dayNumber || e.examDateStr || e.examDate || 'General';
      if (!map.has(key)) {
        map.set(key, {
          date: e.examDateStr || e.examDate,
          dayNumber: e.dayNumber || '',
          dayOfWeek: e.dayOfWeek || '',
          count: 0,
        });
      }
      map.get(key)!.count += 1;
    });
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [exams]);

  const [selectedSheetKey, setSelectedSheetKey] = useState<string>('ALL');

  // Initialize selected sheet
  React.useEffect(() => {
    if (distinctDateSheets.length > 0 && selectedSheetKey === 'ALL') {
      setSelectedSheetKey(distinctDateSheets[0].dayNumber || distinctDateSheets[0].date);
    }
  }, [distinctDateSheets]);

  // Active sheet slots
  const activeSheetSlots = useMemo(() => {
    if (selectedSheetKey === 'ALL') return exams;
    return exams.filter((e) => (e.dayNumber || e.examDateStr || e.examDate) === selectedSheetKey);
  }, [exams, selectedSheetKey]);

  // Group by time slots
  const slotsGrouped = useMemo(() => {
    const map = new Map<string, { timeSlot: string; program: string; items: ExamRoutineSlotItem[] }>();
    activeSheetSlots.forEach((slot) => {
      const key = (slot.timeSlot || 'General Time').trim();
      if (!map.has(key)) {
        map.set(key, {
          timeSlot: slot.timeSlot || 'General Time',
          program: slot.programType || 'Day Program',
          items: [],
        });
      }
      map.get(key)!.items.push(slot);
    });
    return Array.from(map.values()).sort((a, b) => (a.timeSlot || '').localeCompare(b.timeSlot || ''));
  }, [activeSheetSlots]);

  const activeSheetMeta = distinctDateSheets.find(
    (d) => d.dayNumber === selectedSheetKey || d.date === selectedSheetKey
  );

  return (
    <div className="space-y-4">
      {/* Date Sheet Tabs (Like Excel Tabs) */}
      <div className="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm print:hidden">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="text-xs font-bold text-slate-500 uppercase mr-1 shrink-0 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            Dates:
          </span>
          {distinctDateSheets.map((ds) => {
            const sheetKey = ds.dayNumber || ds.date;
            const active = selectedSheetKey === sheetKey;
            return (
              <button
                key={sheetKey}
                type="button"
                onClick={() => setSelectedSheetKey(sheetKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  active ? 'bg-[#8E040D] text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>{ds.dayNumber || ds.date}</span>
                <span className="text-[11px] opacity-85 font-mono">
                  ({ds.date.includes('-') || ds.date.includes('.') ? (ds.date.includes('-') ? `${ds.date.split('-')[2]}/${ds.date.split('-')[1]}` : `${ds.date.split('.')[0]}/${ds.date.split('.')[1]}`) : ds.date})
                </span>
                <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono font-bold ${active ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-800'}`}>
                  {ds.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Official Signature Excel Layout (Exact Replica of Uploaded Image) */}
      <div className="bg-white border-2 border-black shadow-sm overflow-x-auto" style={{ minWidth: '920px' }}>
        {/* Header 1: Exam Title (Light Blue background #d9e1f2) */}
        <div className="bg-[#d9e1f2] border-b border-black py-1.5 px-4 text-center">
          <h2 className="text-sm sm:text-base font-black text-black tracking-wide uppercase">
            {exams[0]?.examTitle || 'Mid Term Exam Routine, Fall 2026'}
          </h2>
        </div>

        {/* Header 2: Dept, Institution */}
        <div className="bg-[#d9e1f2] border-b border-black py-1 px-4 text-center">
          <h3 className="text-xs sm:text-sm font-extrabold text-black tracking-wider uppercase">
            {selectedDept}, BU
          </h3>
        </div>

        {/* Header 3: Day, Date, Day of Week */}
        <div className="bg-[#d9e1f2] border-b-2 border-black py-1 px-4 text-center">
          <h4 className="text-xs sm:text-sm font-extrabold text-black tracking-tight">
            {activeSheetMeta?.dayNumber || selectedSheetKey}, Date: {activeSheetMeta?.date || ''}
            {activeSheetMeta?.dayOfWeek ? `, ${activeSheetMeta.dayOfWeek}` : ''}
          </h4>
        </div>

        {/* Multi-Slot Grid Layout (Side-by-Side like in Image) */}
        {slotsGrouped.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No exams scheduled for this date.
          </div>
        ) : (
          <div
            className="grid divide-x-2 divide-black"
            style={{ gridTemplateColumns: `repeat(${slotsGrouped.length}, minmax(0, 1fr))` }}
          >
            {slotsGrouped.map((grp, colIdx) => (
              <div key={colIdx} className="flex flex-col">
                {/* Program Header Row (Bright Green #00c000 / #00ff00) */}
                <div className="bg-[#00c000] text-black font-extrabold text-center py-1 px-2 border-b border-black text-xs">
                  {grp.program}
                </div>

                {/* Time Slot Header Row (Bright Green) */}
                <div className="bg-[#00c000] text-black font-black text-center py-1 px-2 border-b border-black text-xs font-mono">
                  {grp.timeSlot}
                </div>

                {/* Column Headers (Bright Green) */}
                <div className="bg-[#00c000] text-black font-bold text-center border-b border-black grid grid-cols-12 text-[10px] uppercase">
                  <div className="col-span-3 py-1 px-1 border-r border-black font-bold">Course Code</div>
                  <div className="col-span-2 py-1 px-0.5 border-r border-black font-bold">Batch</div>
                  <div className="col-span-4 py-1 px-1 border-r border-black font-bold">Name of Invigilators</div>
                  <div className="col-span-2 py-1 px-1 border-r border-black font-bold">Room</div>
                  <div className="col-span-1 py-1 px-0.5 font-bold">No. of Student</div>
                </div>

                  {/* Slot Items — Taller & Clearer (row gula ektu boro) */}
                  <div className="divide-y divide-black">
                    {grp.items.map((item, itemIdx) => (
                      <div key={itemIdx} className="grid grid-cols-12 text-xs bg-white hover:bg-amber-50/50 items-stretch min-h-[58px]">
                        <div className="col-span-3 py-3 px-1.5 border-r border-black font-mono font-black text-slate-900 text-center flex items-center justify-center text-xs sm:text-sm">
                          {item.courseCode}
                        </div>
                        <div className="col-span-2 py-3 px-1 border-r border-black font-black text-slate-900 text-center flex items-center justify-center text-xs sm:text-sm">
                          {item.batch}
                        </div>
                        <div className="col-span-4 py-3 px-2 border-r border-black text-xs leading-tight flex flex-col justify-center">
                          <span className="font-bold text-slate-900">{item.invigilator}</span>
                          {item.coInvigilators && (
                            <span className="text-[#cc0000] font-black text-xs mt-1">
                              {item.coInvigilators}
                            </span>
                          )}
                        </div>
                        <div className="col-span-2 py-3 px-1.5 border-r border-black font-black text-slate-900 text-center flex items-center justify-center text-xs">
                          {item.roomCode}
                        </div>
                        <div className="col-span-1 py-3 px-0.5 font-black text-slate-900 text-center flex items-center justify-center font-mono text-xs">
                          {item.studentCount}
                        </div>
                      </div>
                    ))}
                  </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

