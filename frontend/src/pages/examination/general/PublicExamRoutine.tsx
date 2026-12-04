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
      <div className="bg-white border border-gray-400 rounded-xl shadow-xs overflow-hidden" style={{ minWidth: '920px' }}>
        {/* Header 1: Exam Title */}
        <div className="bg-gray-100 border-b border-gray-300 py-2 px-4 text-center">
          <h2 className="text-sm sm:text-base font-bold text-gray-900 tracking-wide uppercase">
            {exams[0]?.examTitle || 'Mid Term Exam Routine, Fall 2026'} — {selectedDept}, BU
          </h2>
        </div>

        {/* Header 2: Date, Day of Week */}
        <div className="bg-gray-50 border-b border-gray-300 py-1.5 px-4 text-center">
          <h4 className="text-xs sm:text-sm font-semibold text-gray-800 tracking-tight font-mono">
            Date: {activeSheetMeta?.date || ''}{activeSheetMeta?.dayOfWeek ? `, ${activeSheetMeta.dayOfWeek}` : ''}
          </h4>
        </div>

        {/* Multi-Shift Table Layout — Vertically Stacked (niche niche asbe) */}
        {slotsGrouped.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No exams scheduled for this date.
          </div>
        ) : (
          <div className="divide-y-4 divide-black">
            {slotsGrouped.map((grp, shiftIdx) => {
              // Compute spans for Room
              const roomSpans: { rowSpan: number; isHidden: boolean }[] = grp.items.map(() => ({
                rowSpan: 1,
                isHidden: false,
              }));
              let i = 0;
              while (i < grp.items.length) {
                const currentRoom = (grp.items[i].roomCode || '').trim().toLowerCase();
                if (!currentRoom) {
                  i++;
                  continue;
                }
                let count = 1;
                let j = i + 1;
                while (j < grp.items.length && (grp.items[j].roomCode || '').trim().toLowerCase() === currentRoom) {
                  count++;
                  j++;
                }
                if (count > 1) {
                  roomSpans[i] = { rowSpan: count, isHidden: false };
                  for (let k = i + 1; k < j; k++) {
                    roomSpans[k] = { rowSpan: 0, isHidden: true };
                  }
                }
                i = j;
              }

              return (
                <div key={shiftIdx} className="bg-white">
                  {/* Shift Program Header (Clean modern website design) */}
                  <div className="bg-gray-100 text-gray-900 font-bold text-center py-2 px-4 border-b border-gray-400 text-xs sm:text-sm uppercase tracking-wide">
                    {grp.program}
                  </div>

                  {/* Shift Time Slot Header (Clean modern website design) */}
                  <div className="bg-gray-50 text-gray-800 font-bold text-center py-1.5 px-4 border-b border-gray-300 text-xs sm:text-sm font-mono">
                    {grp.timeSlot}
                  </div>

                  {/* Table with Native HTML rowSpan */}
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border-b border-gray-400 text-left table-fixed">
                      <thead>
                        <tr className="bg-gray-100 text-gray-900 font-bold border-b border-gray-400 text-xs uppercase tracking-wide">
                          <th className="w-1/5 py-2 px-3 text-center border-r border-gray-400 font-bold">Course Code</th>
                          <th className="w-20 py-2 px-2 text-center border-r border-gray-400 font-bold">Batch</th>
                          <th className="w-2/5 py-2 px-4 border-r border-gray-400 font-bold">Name of Invigilators</th>
                          <th className="w-1/6 py-2 px-3 text-center border-r border-gray-400 font-bold">Room</th>
                          <th className="w-24 py-2 px-2 text-center font-bold">No. of Student</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black bg-white">
                        {grp.items.map((item, itemIdx) => {
                          const rSpan = roomSpans[itemIdx];

                          return (
                            <tr key={itemIdx} className="hover:bg-amber-50/40 transition-colors">
                              {/* Course Code */}
                              <td className="border-r border-black py-3 px-3 text-center">
                                <div className="font-mono font-black text-sm text-slate-900">{item.courseCode || '—'}</div>
                                {item.courseTitle && item.courseTitle !== item.courseCode && (
                                  <div className="text-[11px] font-sans font-medium text-slate-500 truncate max-w-[200px] mx-auto mt-0.5">
                                    {item.courseTitle}
                                  </div>
                                )}
                              </td>

                              {/* Batch */}
                              <td className="border-r border-black py-3 px-2 text-center">
                                <div className="font-black text-base text-slate-900">{item.batch || '—'}</div>
                                {item.section && (
                                  <div className="text-[11px] font-bold text-slate-500">Sec: {item.section}</div>
                                )}
                              </td>

                              {/* Name of Invigilators */}
                              <td className="border-r border-black py-3 px-4 text-xs leading-relaxed">
                                <div className="font-bold text-slate-900 text-sm">{item.invigilator || '—'}</div>
                                {item.coInvigilators && (
                                  <div className="text-[#cc0000] font-black text-xs mt-1">{item.coInvigilators}</div>
                                )}
                              </td>

                              {/* Room (Native rowSpan) */}
                              {!rSpan.isHidden && (
                                <td
                                  rowSpan={rSpan.rowSpan}
                                  className={`border-r border-black py-3 px-3 text-center ${
                                    rSpan.rowSpan > 1 ? 'bg-amber-50/50' : ''
                                  }`}
                                >
                                  <span className="font-black text-xs sm:text-sm text-slate-900">
                                    {item.roomCode || '—'}
                                  </span>
                                  {rSpan.rowSpan > 1 && (
                                    <span className="block text-[10px] font-bold text-amber-800 mt-0.5">
                                      [Merged {rSpan.rowSpan} Rows]
                                    </span>
                                  )}
                                </td>
                              )}

                              {/* No. of Student */}
                              <td className="py-3 px-2 text-center font-black font-mono text-sm text-slate-900">
                                {item.studentCount && item.studentCount > 0 ? item.studentCount : '—'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

