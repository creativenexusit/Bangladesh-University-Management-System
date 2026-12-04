import React, { useState } from 'react';
import { Trash2, Link2, Unlink2, Check, X, DoorOpen, BookOpen, UserCheck, Users, Pencil, Clock } from 'lucide-react';
import { CellEditableField, ExamRoutineSlotItem } from '../types';
import { ExamTimePickerModal } from './ExamTimePickerModal';

interface ExamShiftGroup {
  timeSlot: string;
  program: string;
  items: ExamRoutineSlotItem[];
}

interface ExamShiftTableProps {
  slotsGrouped: ExamShiftGroup[];
  onCellClick: (slot: ExamRoutineSlotItem, field: CellEditableField) => void;
  onAddRow: (timeSlot: string, program: string) => void;
  onDeleteRow: (slotId: string) => void;
  onMergeCells: (
    timeSlot: string,
    column: 'roomCode' | 'courseCode' | 'invigilator' | 'batch',
    slotIds: string[]
  ) => void;
  onUnmergeCells: (
    timeSlot: string,
    column: 'roomCode' | 'courseCode' | 'invigilator' | 'batch',
    slotIds: string[]
  ) => void;
  onUpdateShiftHeader: (oldTimeSlot: string, newTimeSlot: string, newProgram: string) => void;
  onOpenAddSectionModal: () => void;
}

export const ExamShiftTable: React.FC<ExamShiftTableProps> = ({
  slotsGrouped,
  onCellClick,
  onAddRow,
  onDeleteRow,
  onMergeCells,
  onUnmergeCells,
  onUpdateShiftHeader,
  onOpenAddSectionModal,
}) => {
  // Merge Mode state
  const [activeMergeShift, setActiveMergeShift] = useState<string | null>(null);
  const [mergeTargetColumn, setMergeTargetColumn] = useState<'roomCode' | 'courseCode' | 'invigilator' | 'batch'>('roomCode');
  const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([]);

  // Shift Program inline edit state (Row 1)
  const [editingShiftProgram, setEditingShiftProgram] = useState<string | null>(null);
  const [editProgramVal, setEditProgramVal] = useState('');

  // Clock Time Picker Modal state
  const [clockModalTarget, setClockModalTarget] = useState<{ oldTimeSlot: string; program: string } | null>(null);

  const toggleSelectSlot = (slotId: string) => {
    setSelectedSlotIds((prev) =>
      prev.includes(slotId) ? prev.filter((id) => id !== slotId) : [...prev, slotId]
    );
  };

  // Compute Spans for native HTML table rowSpan across ANY column
  const computeSpans = (
    items: ExamRoutineSlotItem[],
    column: 'roomCode' | 'courseCode' | 'invigilator' | 'batch'
  ) => {
    const spans: { rowSpan: number; isHidden: boolean }[] = items.map(() => ({ rowSpan: 1, isHidden: false }));
    let i = 0;
    while (i < items.length) {
      let currentVal = '';
      if (column === 'roomCode') currentVal = items[i].roomCode || '';
      else if (column === 'courseCode') currentVal = items[i].courseCode || '';
      else if (column === 'invigilator') currentVal = items[i].invigilator || '';
      else if (column === 'batch') currentVal = items[i].batch || '';
      currentVal = currentVal.trim().toLowerCase();

      if (!currentVal) {
        i++;
        continue;
      }
      let count = 1;
      let j = i + 1;
      while (j < items.length) {
        let nextVal = '';
        if (column === 'roomCode') nextVal = items[j].roomCode || '';
        else if (column === 'courseCode') nextVal = items[j].courseCode || '';
        else if (column === 'invigilator') nextVal = items[j].invigilator || '';
        else if (column === 'batch') nextVal = items[j].batch || '';
        nextVal = nextVal.trim().toLowerCase();

        if (nextVal === currentVal) {
          count++;
          j++;
        } else {
          break;
        }
      }
      if (count > 1) {
        spans[i] = { rowSpan: count, isHidden: false };
        for (let k = i + 1; k < j; k++) {
          spans[k] = { rowSpan: 0, isHidden: true };
        }
      }
      i = j;
    }
    return spans;
  };

  if (slotsGrouped.length === 0) {
    return (
      <div className="p-16 text-center space-y-4 bg-slate-50">
        <h4 className="text-sm font-bold text-slate-800">Clean Sheet Ready</h4>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          No exam sections scheduled yet for this date. Click below to add a new section table.
        </p>
        <button
          type="button"
          onClick={onOpenAddSectionModal}
          className="px-5 py-2.5 bg-[#8E040D] hover:bg-[#72030a] text-white rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer"
        >
          Add Section
        </button>
      </div>
    );
  }

  return (
    <div className="divide-y-2 divide-gray-300">
      {/* ── VERTICAL STACK OF SHIFTS (Modern, simple gray-400 website styling) ── */}
      {slotsGrouped.map((grp, shiftIdx) => {
        const timeSlot = grp.timeSlot;
        const isMergingThisShift = activeMergeShift === timeSlot;

        // Spans for all 4 key columns
        const roomSpans = computeSpans(grp.items, 'roomCode');
        const courseSpans = computeSpans(grp.items, 'courseCode');
        const invigilatorSpans = computeSpans(grp.items, 'invigilator');
        const batchSpans = computeSpans(grp.items, 'batch');

        return (
          <div key={timeSlot || shiftIdx} className="bg-white">
            {/* Shift Header 1: Program Name (Clean gray-100, border-gray-400) */}
            <div className="bg-gray-100 text-gray-900 font-bold py-2.5 px-4 border-b border-gray-400 text-xs sm:text-sm uppercase tracking-wide flex items-center justify-between">
              <span className="w-28 text-left text-xs font-mono font-bold text-gray-500">
                Section {shiftIdx + 1}
              </span>

              {/* Editable Program / Shift Name (Row 1) */}
              {editingShiftProgram === timeSlot ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={editProgramVal}
                    onChange={(e) => setEditProgramVal(e.target.value)}
                    className="px-2.5 py-1 text-xs font-bold bg-white text-gray-900 border border-gray-400 rounded-md shadow-xs w-44 focus:outline-none focus:ring-1 focus:ring-[#8E040D]"
                    placeholder="e.g. Day Program or Evening Program"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (editProgramVal.trim()) {
                        onUpdateShiftHeader(timeSlot, grp.timeSlot, editProgramVal.trim());
                      }
                      setEditingShiftProgram(null);
                    }}
                    className="p-1.5 rounded-md bg-[#8E040D] hover:bg-[#72030a] text-white cursor-pointer shadow-xs"
                    title="Save Program"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingShiftProgram(null)}
                    className="p-1.5 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-700 cursor-pointer text-xs"
                    title="Cancel"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-gray-800">{grp.program}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingShiftProgram(timeSlot);
                      setEditProgramVal(grp.program);
                    }}
                    className="p-1 rounded-md hover:bg-gray-200 text-gray-500 hover:text-gray-900 cursor-pointer transition-colors print:hidden"
                    title="Change Program Name"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="w-28 text-right print:hidden">
                {/* Toggle Merge Mode button (Just "Merge", not "Merge Rows") */}
                <button
                  type="button"
                  onClick={() => {
                    if (isMergingThisShift) {
                      setActiveMergeShift(null);
                      setSelectedSlotIds([]);
                    } else {
                      setActiveMergeShift(timeSlot);
                      setSelectedSlotIds([]);
                    }
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-bold border transition-all cursor-pointer ${
                    isMergingThisShift
                      ? 'bg-[#8E040D] text-white border-[#8E040D] shadow-xs'
                      : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300 hover:border-gray-400'
                  }`}
                  title="Toggle Row Merge Tool for this section"
                >
                  {isMergingThisShift ? 'Close' : 'Merge'}
                </button>
              </div>
            </div>

            {/* Shift Header 2: Time Slot ("just picker", clean gray-50 tone, border-gray-300) */}
            <div className="bg-gray-50 text-gray-800 font-medium text-center py-2 px-4 border-b border-gray-300 text-xs sm:text-sm font-mono flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setClockModalTarget({ oldTimeSlot: grp.timeSlot, program: grp.program })}
                className="group flex items-center gap-2 hover:bg-gray-100 px-3 py-1 rounded-lg cursor-pointer transition-all border border-transparent hover:border-gray-300"
                title="Click to open Time Picker (Set hour and minute)"
              >
                <Clock className="w-4 h-4 text-gray-500 group-hover:text-[#8E040D] transition-colors" />
                <span className="text-sm font-bold text-gray-800">{grp.timeSlot}</span>
                <span className="px-2 py-0.5 rounded-md bg-white text-gray-700 text-xs font-sans font-bold shadow-2xs flex items-center gap-1 border border-gray-300 group-hover:bg-[#8E040D] group-hover:text-white group-hover:border-[#8E040D] transition-all print:hidden">
                  <Pencil className="w-3 h-3" />
                  <span>Picker</span>
                </span>
              </button>
            </div>

            {/* ── SMOOTH MERGE TOOLBAR (ANY COLUMN: Room, Course, Invigilator, Batch) ── */}
            {isMergingThisShift && (
              <div className="bg-amber-50/70 border-b border-gray-300 p-2.5 flex items-center justify-between gap-3 text-xs flex-wrap animate-in fade-in print:hidden">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-gray-700 text-xs flex items-center gap-1">
                    <Link2 className="w-3.5 h-3.5 text-[#8E040D]" />
                    <span>Merge Column:</span>
                  </span>

                  {/* Any Column Picker for Merge */}
                  <div className="inline-flex rounded-lg bg-white border border-gray-300 p-0.5 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        setMergeTargetColumn('roomCode');
                        setSelectedSlotIds([]);
                      }}
                      className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                        mergeTargetColumn === 'roomCode'
                          ? 'bg-[#8E040D] text-white shadow-xs'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <DoorOpen className="w-3 h-3" />
                      <span>Room</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMergeTargetColumn('courseCode');
                        setSelectedSlotIds([]);
                      }}
                      className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                        mergeTargetColumn === 'courseCode'
                          ? 'bg-[#8E040D] text-white shadow-xs'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>Course</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMergeTargetColumn('invigilator');
                        setSelectedSlotIds([]);
                      }}
                      className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                        mergeTargetColumn === 'invigilator'
                          ? 'bg-[#8E040D] text-white shadow-xs'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <UserCheck className="w-3 h-3" />
                      <span>Invigilator</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMergeTargetColumn('batch');
                        setSelectedSlotIds([]);
                      }}
                      className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                        mergeTargetColumn === 'batch'
                          ? 'bg-[#8E040D] text-white shadow-xs'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Users className="w-3 h-3" />
                      <span>Batch</span>
                    </button>
                  </div>

                  <span className="text-[11px] text-gray-500 font-medium">
                    (Select 2+ rows below)
                  </span>
                </div>

                {/* Merge Action Buttons (Just "Merge", not "Merge Rows") */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={selectedSlotIds.length < 2}
                    onClick={() => {
                      onMergeCells(timeSlot, mergeTargetColumn, selectedSlotIds);
                      setSelectedSlotIds([]);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all ${
                      selectedSlotIds.length >= 2
                        ? 'bg-[#8E040D] hover:bg-[#72030a] text-white cursor-pointer shadow-xs'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Merge {selectedSlotIds.length >= 2 ? `(${selectedSlotIds.length})` : ''}</span>
                  </button>

                  <button
                    type="button"
                    disabled={selectedSlotIds.length === 0}
                    onClick={() => {
                      onUnmergeCells(timeSlot, mergeTargetColumn, selectedSlotIds);
                      setSelectedSlotIds([]);
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all ${
                      selectedSlotIds.length > 0
                        ? 'bg-gray-800 hover:bg-gray-900 text-white cursor-pointer shadow-xs'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <Unlink2 className="w-3.5 h-3.5" />
                    <span>Unmerge</span>
                  </button>
                </div>
              </div>
            )}

            {/* ── SEMANTIC FULL-WIDTH HTML TABLE WITH NATIVE rowSpan (gray-400 border, modern web design) ────── */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border-b border-gray-400 text-left table-fixed">
                <thead>
                  <tr className="bg-gray-100 text-gray-700 font-bold border-b border-gray-400 text-xs uppercase tracking-wide">
                    {isMergingThisShift && (
                      <th className="w-12 py-3 px-1 text-center border-r border-gray-300 font-bold text-[10px] print:hidden">
                        Select
                      </th>
                    )}
                    <th className="w-1/5 py-3 px-3 text-center border-r border-gray-300 font-bold">
                      Course Code
                    </th>
                    <th className="w-20 py-3 px-2 text-center border-r border-gray-300 font-bold">
                      Batch
                    </th>
                    <th className="w-2/5 py-3 px-4 border-r border-gray-300 font-bold">
                      Name of Invigilators
                    </th>
                    <th className="w-1/6 py-3 px-3 text-center border-r border-gray-300 font-bold">
                      Room
                    </th>
                    <th className="w-24 py-3 px-2 text-center font-bold">
                      No. of Student
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 bg-white">
                  {grp.items.map((item, itemIdx) => {
                    const rSpan = roomSpans[itemIdx];
                    const cSpan = courseSpans[itemIdx];
                    const invSpan = invigilatorSpans[itemIdx];
                    const bSpan = batchSpans[itemIdx];

                    const slotId = item.id || (item as any)._id || `slot_${shiftIdx}_${itemIdx}`;
                    const isChecked = selectedSlotIds.includes(slotId);

                    return (
                      <tr
                        key={slotId}
                        className={`transition-colors group hover:bg-sky-50/50 ${
                          isChecked ? 'bg-amber-100/70' : ''
                        }`}
                      >
                        {/* Merge Checkbox Cell (when merge mode is active) */}
                        {isMergingThisShift && (
                          <td className="py-3 px-1 text-center border-r border-gray-200 bg-slate-50 print:hidden">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleSelectSlot(slotId)}
                              className="w-4 h-4 rounded text-[#8E040D] cursor-pointer"
                            />
                          </td>
                        )}

                        {/* 1. Course Code Cell */}
                        {!cSpan.isHidden && (
                          <td
                            rowSpan={cSpan.rowSpan}
                            onClick={() => onCellClick(item, 'courseCode')}
                            className={`border-r border-gray-200 py-3 px-3 text-center cursor-pointer hover:bg-sky-100/60 transition-colors select-none ${
                              cSpan.rowSpan > 1 ? 'bg-amber-50/50' : ''
                            }`}
                            title="Click to edit Course Code"
                          >
                            <div className="font-mono font-bold text-sm text-gray-900">
                              {item.courseCode || '—'}
                            </div>
                            {item.courseTitle && item.courseTitle !== item.courseCode && (
                              <div className="text-[11px] font-sans font-medium text-gray-500 truncate max-w-[200px] mx-auto mt-0.5">
                                {item.courseTitle}
                              </div>
                            )}
                            {cSpan.rowSpan > 1 && (
                              <span className="block text-[9px] font-bold text-amber-700 mt-0.5">
                                [Merged {cSpan.rowSpan} Rows]
                              </span>
                            )}
                          </td>
                        )}

                        {/* 2. Batch Cell */}
                        {!bSpan.isHidden && (
                          <td
                            rowSpan={bSpan.rowSpan}
                            onClick={() => onCellClick(item, 'batch')}
                            className={`border-r border-gray-200 py-3 px-2 text-center cursor-pointer hover:bg-sky-100/60 transition-colors select-none ${
                              bSpan.rowSpan > 1 ? 'bg-amber-50/50' : ''
                            }`}
                            title="Click to edit Batch & Section"
                          >
                            <div className="font-bold text-base text-gray-900">
                              {item.batch || '—'}
                            </div>
                            {item.section && (
                              <div className="text-[11px] font-bold text-gray-500">
                                Sec: {item.section}
                              </div>
                            )}
                            {bSpan.rowSpan > 1 && (
                              <span className="block text-[9px] font-bold text-amber-700 mt-0.5">
                                [Merged {bSpan.rowSpan} Rows]
                              </span>
                            )}
                          </td>
                        )}

                        {/* 3. Name of Invigilators Cell */}
                        {!invSpan.isHidden && (
                          <td
                            rowSpan={invSpan.rowSpan}
                            onClick={() => onCellClick(item, 'invigilator')}
                            className={`border-r border-gray-200 py-3 px-4 text-xs cursor-pointer hover:bg-sky-100/60 transition-colors select-none leading-relaxed ${
                              invSpan.rowSpan > 1 ? 'bg-amber-50/50' : ''
                            }`}
                            title="Click to edit Invigilators"
                          >
                            <div className="font-semibold text-gray-900 text-sm">
                              {item.invigilator || '—'}
                            </div>
                            {item.coInvigilators && (
                              <div className="text-[#cc0000] font-bold text-xs mt-1">
                                {item.coInvigilators}
                              </div>
                            )}
                            {invSpan.rowSpan > 1 && (
                              <span className="block text-[9px] font-bold text-amber-700 mt-0.5">
                                [Merged {invSpan.rowSpan} Rows]
                              </span>
                            )}
                          </td>
                        )}

                        {/* 4. Room Cell (NATIVE HTML rowSpan) */}
                        {!rSpan.isHidden && (
                          <td
                            rowSpan={rSpan.rowSpan}
                            onClick={() => onCellClick(item, 'roomCode')}
                            className={`border-r border-gray-200 py-3 px-3 text-center cursor-pointer hover:bg-sky-100/60 transition-colors select-none ${
                              rSpan.rowSpan > 1 ? 'bg-amber-50/50' : ''
                            }`}
                            title={`Click to edit Room (${item.roomCode})${
                              rSpan.rowSpan > 1 ? ` • Merged across ${rSpan.rowSpan} rows` : ''
                            }`}
                          >
                            <span className="font-bold text-xs sm:text-sm text-gray-900">
                              {item.roomCode || '—'}
                            </span>
                            {rSpan.rowSpan > 1 && (
                              <span className="block text-[10px] font-bold text-amber-700 mt-0.5">
                                [Merged {rSpan.rowSpan} Rows]
                              </span>
                            )}
                          </td>
                        )}

                        {/* 5. No. of Student Cell */}
                        <td
                          onClick={() => onCellClick(item, 'studentCount')}
                          className="py-3 px-2 text-center font-bold font-mono text-sm text-gray-900 cursor-pointer hover:bg-sky-100/60 transition-colors select-none relative"
                          title="Click to edit Student Count"
                        >
                          <span>{item.studentCount && item.studentCount > 0 ? item.studentCount : '—'}</span>

                          {/* Delete row button (visible on hover) */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteRow(slotId);
                            }}
                            title="Delete this row"
                            className="absolute right-1 top-2 p-1 rounded bg-red-50 hover:bg-red-600 text-red-600 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-2xs print:hidden"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Shift Footer: Add Row Button (Clean web design, RED COLOR, NO + SIGN) */}
            <div className="p-3 bg-gray-50/70 border-t border-gray-300 text-center flex items-center justify-between px-6 print:hidden">
              <span className="text-xs text-gray-500 font-medium">
                {grp.items.length} row{grp.items.length !== 1 ? 's' : ''} in {grp.timeSlot}
              </span>

              <button
                type="button"
                onClick={() => onAddRow(grp.timeSlot, grp.program)}
                className="px-4 py-2 rounded-lg bg-[#8E040D] hover:bg-[#72030a] text-white font-bold text-xs cursor-pointer shadow-xs transition-all"
                title="Add a new row to this section"
              >
                Add Row
              </button>
            </div>
          </div>
        );
      })}

      {/* Table Footer: Add Section Button (Clean web design, RED COLOR, NO + SIGN) */}
      <div className="p-4 bg-gray-50 border-t border-gray-300 text-center flex items-center justify-center gap-3 print:hidden">
        <button
          type="button"
          onClick={onOpenAddSectionModal}
          className="px-6 py-2.5 rounded-lg bg-[#8E040D] hover:bg-[#72030a] text-white font-bold text-xs cursor-pointer shadow-xs transition-all uppercase tracking-wider"
        >
          Add Section
        </button>
      </div>

      {/* ── CLOCK TIME PICKER MODAL (Hour & Minute Picker) ───────────── */}
      <ExamTimePickerModal
        isOpen={!!clockModalTarget}
        currentTimeSlot={clockModalTarget?.oldTimeSlot || ''}
        onSave={(newTimeSlot) => {
          if (clockModalTarget) {
            onUpdateShiftHeader(clockModalTarget.oldTimeSlot, newTimeSlot, clockModalTarget.program);
          }
          setClockModalTarget(null);
        }}
        onClose={() => setClockModalTarget(null)}
      />
    </div>
  );
};
