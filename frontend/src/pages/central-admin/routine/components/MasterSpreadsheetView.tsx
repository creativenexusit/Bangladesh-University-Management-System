import React, { useRef, useState } from 'react';
import { Edit3, Plus } from 'lucide-react';
import { RoutineRoomRow } from '../types';
import { ClassRoutineItem, TimeSlotConfig } from '../types';
import { DAYS, DEPARTMENT_COLORS, norm } from '../constants';

interface MasterSpreadsheetViewProps {
  selectedDay: string;
  setSelectedDay: (day: string) => void;
  selectedDeptFilter: string;
  setSelectedDeptFilter: (dept: string) => void;
  activeSemester: string;
  onOpenSemesterModal: () => void;
  allSheetRooms: RoutineRoomRow[];
  floorRowSpans: { [index: number]: number };
  timeSlots: TimeSlotConfig[];
  dayRoutines: ClassRoutineItem[];
  routineCellMap: Map<string, ClassRoutineItem>;
  onCellClick: (roomCode: string, slotId: string, existingItem?: ClassRoutineItem) => void;
  onOpenEditSlot: (slot: TimeSlotConfig) => void;
}

export const MasterSpreadsheetView: React.FC<MasterSpreadsheetViewProps> = ({
  selectedDay,
  setSelectedDay,
  selectedDeptFilter,
  setSelectedDeptFilter,
  activeSemester,
  onOpenSemesterModal,
  allSheetRooms,
  floorRowSpans,
  timeSlots,
  dayRoutines,
  routineCellMap,
  onCellClick,
  onOpenEditSlot,
}) => {
  // Mouse Drag-to-Scroll & Touch Panning state
  const sheetScrollRef = useRef<HTMLDivElement>(null);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragStartY, setDragStartY] = useState(0);
  const [dragScrollLeft, setDragScrollLeft] = useState(0);
  const [dragScrollTop, setDragScrollTop] = useState(0);
  const [hasMovedDuringDrag, setHasMovedDuringDrag] = useState(false);

  const onMouseDownTable = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input') || target.closest('select')) return;

    if (!sheetScrollRef.current) return;
    setIsMouseDown(true);
    setHasMovedDuringDrag(false);
    setDragStartX(e.pageX - sheetScrollRef.current.offsetLeft);
    setDragStartY(e.pageY - sheetScrollRef.current.offsetTop);
    setDragScrollLeft(sheetScrollRef.current.scrollLeft);
    setDragScrollTop(sheetScrollRef.current.scrollTop);
  };

  const onMouseMoveTable = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isMouseDown || !sheetScrollRef.current) return;
    e.preventDefault();
    const currentX = e.pageX - sheetScrollRef.current.offsetLeft;
    const currentY = e.pageY - sheetScrollRef.current.offsetTop;
    const deltaX = currentX - dragStartX;
    const deltaY = currentY - dragStartY;

    if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
      setHasMovedDuringDrag(true);
      sheetScrollRef.current.scrollLeft = dragScrollLeft - deltaX;
      sheetScrollRef.current.scrollTop = dragScrollTop - deltaY;
    }
  };

  const onMouseUpTable = () => {
    setIsMouseDown(false);
    setTimeout(() => setHasMovedDuringDrag(false), 70);
  };

  const onMouseLeaveTable = () => {
    setIsMouseDown(false);
    setHasMovedDuringDrag(false);
  };

  return (
    <div className="space-y-3">
      {/* Day Selector Tabs + Department Color Filter */}
      <div className="bg-white border border-slate-200 rounded p-3 shadow-2xs space-y-2.5 print:hidden">
        {/* Days Tabs (Sunday - Saturday) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {DAYS.map(day => {
            const isSelected = selectedDay === day;
            return (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`px-3 py-1.5 rounded text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-[#990000] text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* Department Filter Bar */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-slate-500 font-semibold text-[11px]">Filter / Dept:</span>
            <button
              onClick={() => setSelectedDeptFilter('ALL')}
              className={`px-2 py-0.5 rounded text-[11px] font-bold border transition-colors cursor-pointer ${
                selectedDeptFilter === 'ALL'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              All
            </button>
            {['CSE', 'PHARMACY', 'EEE', 'ENG', 'ECO', 'BBA', 'LAW', 'SCIENCE'].map(dept => {
              const col = DEPARTMENT_COLORS[dept];
              if (!col) return null;
              const isSelected = selectedDeptFilter === dept;
              return (
                <button
                  key={dept}
                  onClick={() => setSelectedDeptFilter(isSelected ? 'ALL' : dept)}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                    isSelected ? 'ring-2 ring-slate-900 scale-105 shadow-2xs' : 'hover:opacity-90'
                  }`}
                  style={{
                    backgroundColor: col.bg,
                    color: col.text,
                    borderColor: col.border,
                  }}
                >
                  <span>{dept}</span>
                </button>
              );
            })}
          </div>

          {/* Minimal pan hint */}
          <div className="text-[10px] text-slate-400 font-medium">
            <span>↔ Drag or swipe to pan sheet</span>
          </div>
        </div>
      </div>

      {/* Master Spreadsheet Table */}
      <div className="bg-white border-2 border-black rounded shadow-sm overflow-hidden print:border-none print:shadow-none">
        {/* Sheet Banner - Minimal, Clean & Professional */}
        <div className="py-2 px-4 border-b border-black bg-white flex items-center justify-between flex-wrap gap-2">
          <div className="text-xs font-mono font-bold text-slate-700">
            Day: <span className="text-black font-extrabold underline decoration-[#990000] underline-offset-2">{selectedDay}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <h2 className="text-base sm:text-lg font-bold text-black tracking-tight font-serif">
              Class Routine of {activeSemester}
            </h2>
            <button
              type="button"
              onClick={onOpenSemesterModal}
              className="p-1 rounded text-slate-400 hover:text-[#990000] transition-colors print:hidden cursor-pointer"
              title="Click to edit semester name"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-right text-[11px] font-mono text-slate-600">
            <span className="font-bold text-black">{dayRoutines.length}</span> classes scheduled
          </div>
        </div>

        {/* Horizontal Scrollable Canvas with Mouse Drag-to-Scroll & Touch Pan */}
        <div
          ref={sheetScrollRef}
          onMouseDown={onMouseDownTable}
          onMouseMove={onMouseMoveTable}
          onMouseUp={onMouseUpTable}
          onMouseLeave={onMouseLeaveTable}
          style={{ touchAction: 'pan-x pan-y' }}
          className={`overflow-x-auto scrollbar-thin select-none ${
            isMouseDown ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <table className="w-full min-w-[1650px] border-collapse text-center text-xs select-none">
            <thead>
              <tr className="bg-slate-100 text-black font-extrabold border-b-2 border-black">
                {/* Fixed Left Columns: Sl, Floor, Room No */}
                <th className="py-2.5 px-2 border-r border-black w-12 bg-slate-200 text-center">Sl</th>
                <th className="py-2.5 px-3 border-r border-black w-24 bg-slate-200 text-center">Floor</th>
                <th className="py-2.5 px-4 border-r-2 border-black w-36 text-left bg-slate-200 font-black">
                  Room No
                </th>

                {/* First 4 Class Slots */}
                {timeSlots.slice(0, 4).map(slot => (
                  <th
                    key={slot.id}
                    className="py-2 px-2 text-center font-bold border-r border-black min-w-[160px] max-w-[185px] group relative hover:bg-slate-200 transition-colors"
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="text-[12px] font-black text-black">{slot.label}</span>
                      <button
                        type="button"
                        onClick={() => onOpenEditSlot(slot)}
                        className="p-1 rounded hover:bg-slate-300 text-slate-600 opacity-60 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Click to edit time slot timing"
                      >
                        <Edit3 className="w-3 h-3 text-[#990000]" />
                      </button>
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">{slot.period}</div>
                  </th>
                ))}

                {/* BREAK COLUMN (After 4 Classes) */}
                <th className="py-2 px-1 text-center font-black bg-amber-50/80 border-r-2 border-black w-14 min-w-[55px] text-amber-950">
                  <div className="text-[11px] tracking-wider font-extrabold text-amber-900">BREAK</div>
                  <div className="text-[9px] font-medium text-amber-700">LUNCH</div>
                </th>

                {/* Next Class Slots (Slots 5-8) */}
                {timeSlots.slice(4).map(slot => (
                  <th
                    key={slot.id}
                    className="py-2 px-2 text-center font-bold border-r border-black min-w-[160px] max-w-[185px] group relative hover:bg-slate-200 transition-colors"
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="text-[12px] font-black text-black">{slot.label}</span>
                      <button
                        type="button"
                        onClick={() => onOpenEditSlot(slot)}
                        className="p-1 rounded hover:bg-slate-300 text-slate-600 opacity-60 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Click to edit time slot timing"
                      >
                        <Edit3 className="w-3 h-3 text-[#990000]" />
                      </button>
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">{slot.period}</div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {allSheetRooms.map((room, rowIndex) => {
                const isFloorStart = floorRowSpans[rowIndex] !== undefined;
                const floorSpan = floorRowSpans[rowIndex];

                return (
                  <tr
                    key={room.roomCode}
                    className="border-b border-black/40 hover:bg-slate-50/60 transition-colors h-[46px]"
                  >
                    {/* Sl No */}
                    <td className="py-1 px-1 border-r border-black font-mono font-bold text-black bg-slate-50 text-[11px]">
                      {room.sl}
                    </td>

                    {/* Floor (Grouped Rowspan: Level-1, Level-2, Level-3) */}
                    {isFloorStart && (
                      <td
                        rowSpan={floorSpan}
                        className="py-1 px-2 border-r border-black font-extrabold text-black bg-slate-100 text-center align-middle border-b border-black text-xs font-serif"
                      >
                        <span className="font-bold text-black">{room.floor}</span>
                      </td>
                    )}

                    {/* Room No */}
                    <td className="py-1 px-3 border-r-2 border-black font-extrabold text-black text-left whitespace-nowrap bg-slate-50/90">
                      <span className="font-extrabold text-slate-900 text-xs">{room.roomCode}</span>
                    </td>

                    {/* First 4 Class Slots */}
                    {timeSlots.slice(0, 4).map(slot => {
                      const cellKey = `${norm(room.roomCode)}_${slot.id}`;
                      const routineItem = routineCellMap.get(cellKey);

                      const isDeptMatch =
                        selectedDeptFilter === 'ALL' ||
                        (routineItem && routineItem.deptCode.toUpperCase() === selectedDeptFilter);

                      let cellBg = '#FFFFFF';
                      let cellTextColor = '#000000';

                      if (routineItem) {
                        const config = DEPARTMENT_COLORS[routineItem.deptCode.toUpperCase()];
                        cellBg = routineItem.colorTag || (config ? config.bg : '#00E676');
                        cellTextColor = config ? config.text : '#000000';
                      }

                      return (
                        <td
                          key={slot.id}
                          onClick={() => {
                            if (!hasMovedDuringDrag) {
                              onCellClick(room.roomCode, slot.id, routineItem);
                            }
                          }}
                          className={`py-1 px-1.5 border-r border-black text-center align-middle transition-all cursor-pointer relative group ${
                            !routineItem ? 'hover:bg-amber-50/50' : 'hover:brightness-95'
                          } ${!isDeptMatch ? 'opacity-25' : ''}`}
                          style={{
                            backgroundColor: routineItem ? cellBg : undefined,
                            color: routineItem ? cellTextColor : undefined,
                          }}
                        >
                          {routineItem ? (
                            <div className="flex flex-col justify-center items-center leading-tight py-0.5">
                              <span className="font-black text-[12px] tracking-tight">
                                {routineItem.courseCode}
                              </span>
                              <span className="font-extrabold text-[11px]">
                                {routineItem.batch}
                                {routineItem.section ? ` (${routineItem.section})` : ''}
                              </span>
                              <span className="font-black text-[11px] underline decoration-black/60 decoration-1 underline-offset-1">
                                {routineItem.teacherCode || routineItem.teacherName}
                              </span>
                            </div>
                          ) : (
                            <div className="opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-slate-400">
                              <Plus className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </td>
                      );
                    })}

                    {/* BREAK COLUMN (After 4 Classes) */}
                    <td className="border-r-2 border-black bg-amber-50/60 text-center align-middle text-amber-900/40 font-bold select-none text-[10px]">
                      •
                    </td>

                    {/* Remaining Class Slots (Slots 5-8) */}
                    {timeSlots.slice(4).map(slot => {
                      const cellKey = `${norm(room.roomCode)}_${slot.id}`;
                      const routineItem = routineCellMap.get(cellKey);

                      const isDeptMatch =
                        selectedDeptFilter === 'ALL' ||
                        (routineItem && routineItem.deptCode.toUpperCase() === selectedDeptFilter);

                      let cellBg = '#FFFFFF';
                      let cellTextColor = '#000000';

                      if (routineItem) {
                        const config = DEPARTMENT_COLORS[routineItem.deptCode.toUpperCase()];
                        cellBg = routineItem.colorTag || (config ? config.bg : '#00E676');
                        cellTextColor = config ? config.text : '#000000';
                      }

                      return (
                        <td
                          key={slot.id}
                          onClick={() => {
                            if (!hasMovedDuringDrag) {
                              onCellClick(room.roomCode, slot.id, routineItem);
                            }
                          }}
                          className={`py-1 px-1.5 border-r border-black text-center align-middle transition-all cursor-pointer relative group ${
                            !routineItem ? 'hover:bg-amber-50/50' : 'hover:brightness-95'
                          } ${!isDeptMatch ? 'opacity-25' : ''}`}
                          style={{
                            backgroundColor: routineItem ? cellBg : undefined,
                            color: routineItem ? cellTextColor : undefined,
                          }}
                        >
                          {routineItem ? (
                            <div className="flex flex-col justify-center items-center leading-tight py-0.5">
                              <span className="font-black text-[12px] tracking-tight">
                                {routineItem.courseCode}
                              </span>
                              <span className="font-extrabold text-[11px]">
                                {routineItem.batch}
                                {routineItem.section ? ` (${routineItem.section})` : ''}
                              </span>
                              <span className="font-black text-[11px] underline decoration-black/60 decoration-1 underline-offset-1">
                                {routineItem.teacherCode || routineItem.teacherName}
                              </span>
                            </div>
                          ) : (
                            <div className="opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-slate-400">
                              <Plus className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
