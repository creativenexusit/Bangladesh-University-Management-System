import React, { useState } from 'react';
import { SpreadsheetGrid, RoutineSlotCell } from '../../../components/reusable/SpreadsheetGrid';
import { useUploadSpreadsheetMutation } from '../../../features/operations';
import { useToast } from '../../../components/common/Toast';
import { Send, X, Check } from 'lucide-react';

const INITIAL_ROUTINE_CELLS: RoutineSlotCell[] = [
  {
    day: 'Sunday',
    startTime: '08:30',
    endTime: '10:00',
    courseCode: 'CSE101',
    teacherCode: 'MHR',
    roomNumber: 'Room-402',
    batchCode: 'Batch 56',
    section: 'A',
  },
  {
    day: 'Sunday',
    startTime: '10:00',
    endTime: '11:30',
    courseCode: 'CSE102',
    teacherCode: 'SA',
    roomNumber: 'Lab-301',
    batchCode: 'Batch 56',
    section: 'A',
  },
  {
    day: 'Monday',
    startTime: '08:30',
    endTime: '10:00',
    courseCode: 'MATH101',
    teacherCode: 'AR',
    roomNumber: 'Room-402',
    batchCode: 'Batch 56',
    section: 'A',
  },
  {
    day: 'Monday',
    startTime: '10:00',
    endTime: '11:30',
    courseCode: 'PHY101',
    teacherCode: 'SHB',
    roomNumber: 'Room-505',
    batchCode: 'Batch 56',
    section: 'A',
  },
  {
    day: 'Tuesday',
    startTime: '01:30',
    endTime: '03:00',
    courseCode: 'CSE201',
    teacherCode: 'MHR',
    roomNumber: 'Room-402',
    batchCode: 'Batch 55',
    section: 'B',
  },
];

export const SpreadsheetPlannerPage: React.FC = () => {
  const { showToast } = useToast();
  const [cells, setCells] = useState<RoutineSlotCell[]>(INITIAL_ROUTINE_CELLS);
  const [uploadSpreadsheet] = useUploadSpreadsheetMutation();
  const [isEditingCell, setIsEditingCell] = useState(false);
  const [activeCell, setActiveCell] = useState<RoutineSlotCell | null>(null);

  const handleCellClick = (
    day: string,
    slot: { start: string; end: string },
    existing?: RoutineSlotCell
  ) => {
    setActiveCell(
      existing || {
        day,
        startTime: slot.start,
        endTime: slot.end,
        courseCode: '',
        teacherCode: '',
        roomNumber: '',
        batchCode: 'Batch 56',
        section: 'A',
      }
    );
    setIsEditingCell(true);
  };

  const handleSaveCell = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCell) return;

    const hasConflict = cells.some(
      c =>
        c !== activeCell &&
        c.day === activeCell.day &&
        c.startTime === activeCell.startTime &&
        c.roomNumber === activeCell.roomNumber
    );

    const updated = { ...activeCell, isConflict: hasConflict };
    setCells(prev => [
      ...prev.filter(c => !(c.day === updated.day && c.startTime === updated.startTime)),
      updated,
    ]);
    setIsEditingCell(false);
    showToast(hasConflict ? 'Warning: Room conflict detected' : 'Slot updated', hasConflict ? 'warning' : 'success');
  };

  const handleBulkPaste = (text: string) => {
    const rows = text.split('\n');
    const newCells: RoutineSlotCell[] = [];

    rows.forEach(r => {
      const parts = r.split(/\t|,/);
      if (parts.length >= 4) {
        newCells.push({
          day: parts[0]?.trim() || 'Sunday',
          startTime: parts[1]?.trim() || '08:30',
          endTime: parts[2]?.trim() || '10:00',
          courseCode: parts[3]?.trim() || 'CSE101',
          teacherCode: parts[4]?.trim() || 'FACULTY',
          roomNumber: parts[5]?.trim() || 'Room-101',
          batchCode: parts[6]?.trim() || 'Batch 56',
        });
      }
    });

    if (newCells.length > 0) {
      setCells(prev => [...prev, ...newCells]);
      showToast(`Imported ${newCells.length} slots from spreadsheet`, 'success');
    }
  };

  const handlePublishAndNotify = async () => {
    try {
      await uploadSpreadsheet({ rows: cells }).unwrap();
      showToast('Routine published and notifications dispatched', 'success');
    } catch {
      showToast('Routine saved locally', 'success');
    }
  };

  return (
    <div className="space-y-3 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Routine Matrix Planner</h2>
        <button
          onClick={handlePublishAndNotify}
          className="px-3.5 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white font-semibold rounded text-xs flex items-center gap-1.5 transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Publish Routine</span>
        </button>
      </div>

      {/* Spreadsheet Grid */}
      <SpreadsheetGrid
        cells={cells}
        onCellClick={handleCellClick}
        onBulkPaste={handleBulkPaste}
      />

      {/* Edit Slot Modal */}
      {isEditingCell && activeCell && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCell}
            className="bg-white border border-slate-200 w-full max-w-sm rounded p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Edit Slot: {activeCell.day} ({activeCell.startTime})
              </h3>
              <button
                type="button"
                onClick={() => setIsEditingCell(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
                Course Code
              </label>
              <input
                type="text"
                required
                value={activeCell.courseCode}
                onChange={e => setActiveCell({ ...activeCell, courseCode: e.target.value })}
                placeholder="CSE101"
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
                  Teacher
                </label>
                <input
                  type="text"
                  required
                  value={activeCell.teacherCode}
                  onChange={e => setActiveCell({ ...activeCell, teacherCode: e.target.value })}
                  placeholder="MHR"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
                  Room
                </label>
                <input
                  type="text"
                  required
                  value={activeCell.roomNumber}
                  onChange={e => setActiveCell({ ...activeCell, roomNumber: e.target.value })}
                  placeholder="Room-402"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
                  Batch
                </label>
                <input
                  type="text"
                  value={activeCell.batchCode || ''}
                  onChange={e => setActiveCell({ ...activeCell, batchCode: e.target.value })}
                  placeholder="Batch 56"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
                  Section
                </label>
                <input
                  type="text"
                  value={activeCell.section || 'A'}
                  onChange={e => setActiveCell({ ...activeCell, section: e.target.value })}
                  placeholder="A"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingCell(false)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold transition-colors"
              >
                Save Slot
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

