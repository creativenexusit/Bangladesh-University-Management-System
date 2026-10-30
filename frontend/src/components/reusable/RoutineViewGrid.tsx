import React from 'react';
import { Clock, MapPin, User, AlertCircle } from 'lucide-react';

export interface RoutineSlotItem {
  id?: string;
  _id?: string;
  dayOfWeek?: string;
  day?: string;
  startTime: string;
  endTime: string;
  courseCode: string;
  courseTitle?: string;
  roomNumber: string;
  floor?: string;
  teacherName?: string;
  teacherCode?: string;
  batchCode?: string;
  section?: string;
  isProxy?: boolean;
  proxyTeacherName?: string;
}

export type RoutineSlot = RoutineSlotItem;

export interface RoutineViewGridProps {
  slots: RoutineSlotItem[];
  highlightToday?: boolean;
  onSlotClick?: (slot: RoutineSlotItem) => void;
  emptyMessage?: string;
  role?: string;
}

export const RoutineViewGrid: React.FC<RoutineViewGridProps> = ({
  slots,
  highlightToday = true,
  onSlotClick,
  emptyMessage = 'No scheduled classes for this day.',
}) => {
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  if (!slots || slots.length === 0) {
    return (
      <div className="p-8 text-center bg-slate-50 rounded border border-slate-200 my-4">
        <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-60" />
        <p className="text-xs text-slate-600 font-medium">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {slots.map((slot, index) => {
        const slotDay = slot.dayOfWeek || slot.day || '';
        const isToday = highlightToday && slotDay.toLowerCase() === todayName.toLowerCase();

        return (
          <div
            key={slot._id || slot.id || index}
            onClick={() => onSlotClick && onSlotClick(slot)}
            className={`p-3.5 rounded border transition-colors relative overflow-hidden bg-white ${
              isToday
                ? 'border-[#990000] border-l-4'
                : 'border-slate-200 hover:border-[#990000]'
            } ${onSlotClick ? 'cursor-pointer' : ''}`}
          >
            {isToday && (
              <div className="absolute top-0 right-0 bg-[#990000] text-white text-[9px] font-bold px-2 py-0.5 rounded-bl uppercase tracking-wider">
                Today
              </div>
            )}

            {slot.isProxy && (
              <div className="absolute top-0 left-0 bg-amber-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-br flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                <span>Substitute</span>
              </div>
            )}

            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold text-[#990000] bg-red-50 px-2 py-0.5 rounded border border-red-200">
                    {slot.courseCode}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {slotDay}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                  {slot.courseTitle}
                </h3>
              </div>

              <div className="text-right shrink-0">
                <div className="flex items-center gap-1 text-slate-800 text-xs font-bold">
                  <Clock className="w-3.5 h-3.5 text-[#990000]" />
                  <span>{slot.startTime}</span>
                </div>
                <span className="text-[11px] text-slate-500">
                  to {slot.endTime}
                </span>
              </div>
            </div>

            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <MapPin className="w-3.5 h-3.5 text-[#990000] shrink-0" />
                <span>{slot.roomNumber}</span>
                {slot.floor && (
                  <span className="text-[10px] text-slate-500 font-normal">({slot.floor})</span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-slate-600">
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate max-w-[150px] font-medium">{slot.teacherName || slot.teacherCode}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
