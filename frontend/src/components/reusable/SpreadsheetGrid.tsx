import React, { useState } from 'react';
import { AlertTriangle, FileSpreadsheet, Plus, X } from 'lucide-react';

export interface RoutineSlotCell {
  id?: string;
  day: string;
  startTime: string;
  endTime: string;
  courseCode: string;
  courseTitle?: string;
  teacherCode: string;
  roomNumber: string;
  batchCode?: string;
  section?: string;
  isConflict?: boolean;
}

interface SpreadsheetGridProps {
  days?: string[];
  timeSlots?: { start: string; end: string }[];
  cells: RoutineSlotCell[];
  onCellClick?: (day: string, slot: { start: string; end: string }, existingCell?: RoutineSlotCell) => void;
  onBulkPaste?: (pastedText: string) => void;
  isReadOnly?: boolean;
}

const DEFAULT_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
const DEFAULT_SLOTS = [
  { start: '08:30', end: '10:00' },
  { start: '10:00', end: '11:30' },
  { start: '11:30', end: '01:00' },
  { start: '01:30', end: '03:00' },
  { start: '03:00', end: '04:30' },
];

export const SpreadsheetGrid: React.FC<SpreadsheetGridProps> = ({
  days = DEFAULT_DAYS,
  timeSlots = DEFAULT_SLOTS,
  cells,
  onCellClick,
  onBulkPaste,
  isReadOnly = false,
}) => {
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteData, setPasteData] = useState('');
  const [selectedDayFilter, setSelectedDayFilter] = useState<string>('ALL');

  const getCellForSlot = (day: string, slotStart: string) => {
    return cells.find(c => c.day.toLowerCase() === day.toLowerCase() && c.startTime === slotStart);
  };

  const handlePasteSubmit = () => {
    if (onBulkPaste && pasteData.trim()) {
      onBulkPaste(pasteData.trim());
      setPasteData('');
      setShowPasteModal(false);
    }
  };

  const visibleDays = selectedDayFilter === 'ALL' ? days : days.filter(d => d === selectedDayFilter);

  return (
    <div className="space-y-3">
      {/* Top action bar: Filter Day & Paste from Excel */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded border border-slate-200">
          <button
            onClick={() => setSelectedDayFilter('ALL')}
            className={`px-3 py-1 text-xs font-semibold rounded whitespace-nowrap transition-colors ${
              selectedDayFilter === 'ALL' ? 'bg-[#990000] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Days
          </button>
          {days.map(d => (
            <button
              key={d}
              onClick={() => setSelectedDayFilter(d)}
              className={`px-2.5 py-1 text-xs font-semibold rounded whitespace-nowrap transition-colors ${
                selectedDayFilter === d ? 'bg-[#990000] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {d.slice(0, 3)}
            </button>
          ))}
        </div>

        {!isReadOnly && onBulkPaste && (
          <button
            onClick={() => setShowPasteModal(true)}
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded whitespace-nowrap transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Paste Excel</span>
          </button>
        )}
      </div>

      {/* Spreadsheet Matrix (Light Clean Table) */}
      <div className="overflow-x-auto rounded border border-slate-200 bg-white">
        <table className="w-full text-left border-collapse min-w-[650px]">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-mono uppercase font-bold text-slate-700">
              <th className="p-2.5 w-28 sticky left-0 bg-slate-100 z-10 border-r border-slate-200">Day / Time</th>
              {timeSlots.map((slot, i) => (
                <th key={i} className="p-2.5 text-center border-r border-slate-200 min-w-[120px]">
                  <div>{slot.start}</div>
                  <div className="text-[10px] text-slate-500 font-normal">{slot.end}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {visibleDays.map(day => (
              <tr key={day} className="hover:bg-slate-50 transition-colors">
                <td className="p-2.5 font-bold text-slate-900 sticky left-0 bg-white z-10 border-r border-slate-200">
                  {day}
                </td>
                {timeSlots.map((slot, sIdx) => {
                  const cell = getCellForSlot(day, slot.start);
                  return (
                    <td
                      key={sIdx}
                      onClick={() => !isReadOnly && onCellClick && onCellClick(day, slot, cell)}
                      className={`p-2 border-r border-slate-200 align-top transition-colors ${
                        !isReadOnly ? 'cursor-pointer hover:bg-red-50/20' : ''
                      } ${cell?.isConflict ? 'bg-red-50' : ''}`}
                    >
                      {cell ? (
                        <div className={`p-2 rounded border text-[11px] transition-colors ${
                          cell.isConflict
                            ? 'bg-red-50 border-red-300 text-red-900'
                            : 'bg-slate-50 border-slate-200 hover:border-[#990000] hover:bg-white text-slate-800'
                        }`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-mono font-bold text-[#990000]">{cell.courseCode}</span>
                            <span className="text-[10px] bg-white border border-slate-200 px-1 py-0.2 rounded text-slate-700 font-mono font-bold">
                              {cell.roomNumber}
                            </span>
                          </div>
                          <div className="text-slate-800 font-medium truncate">{cell.teacherCode}</div>
                          {cell.batchCode && (
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              {cell.batchCode} {cell.section ? `(${cell.section})` : ''}
                            </div>
                          )}
                          {cell.isConflict && (
                            <div className="text-[10px] text-red-600 font-bold mt-1 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Conflict</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="h-14 flex items-center justify-center border border-dashed border-slate-200 rounded text-slate-400 hover:text-[#990000] hover:border-[#990000] text-sm transition-colors">
                          {!isReadOnly ? <Plus className="w-3.5 h-3.5" /> : '—'}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bulk Paste Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Paste from Excel</span>
              </h3>
              <button
                onClick={() => setShowPasteModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Copy columns directly from your routine spreadsheet: <br />
              <code className="text-[#990000] font-mono">Day | StartTime | EndTime | CourseCode | Teacher | Room | Batch</code>
            </p>
            <textarea
              rows={6}
              value={pasteData}
              onChange={e => setPasteData(e.target.value)}
              placeholder="Sunday	08:30	10:00	CSE101	MHR	Lab-301	56_B"
              className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#990000]"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowPasteModal(false)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handlePasteSubmit}
                className="px-4 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-semibold rounded transition-colors"
              >
                Parse & Apply Routine
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
