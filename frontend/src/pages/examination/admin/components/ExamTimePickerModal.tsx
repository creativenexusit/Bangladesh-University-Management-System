import React, { useState, useEffect } from 'react';
import { Clock, Check, X } from 'lucide-react';

interface ExamTimePickerModalProps {
  isOpen: boolean;
  currentTimeSlot: string;
  onSave: (newTimeSlot: string) => void;
  onClose: () => void;
}

// Convert "15:30" (24h) to "03:30 PM" (12h)
export const format24to12 = (time24: string): string => {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10) || 0;
  if (isNaN(h)) return '';
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
};

// Convert "03:30 PM" or "10:00 AM" to "15:30" (24h)
export const format12to24 = (time12: string): string => {
  if (!time12) return '10:00';
  const match = time12.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return '10:00';
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const ampm = (match[3] || 'AM').toUpperCase();
  if (ampm === 'PM' && h < 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

// Parse "03:30 PM - 05:00 PM" into { start24: '15:30', end24: '17:00' }
export const parseTimeSlotTo24 = (slotStr: string) => {
  if (!slotStr || !slotStr.includes('-')) {
    return { start24: '10:00', end24: '11:30' };
  }
  const parts = slotStr.split('-');
  return {
    start24: format12to24(parts[0].trim()),
    end24: format12to24(parts[1].trim()),
  };
};

export const ExamTimePickerModal: React.FC<ExamTimePickerModalProps> = ({
  isOpen,
  currentTimeSlot,
  onSave,
  onClose,
}) => {
  const initial = parseTimeSlotTo24(currentTimeSlot);
  const [startTime24, setStartTime24] = useState<string>(initial.start24);
  const [endTime24, setEndTime24] = useState<string>(initial.end24);

  useEffect(() => {
    if (isOpen) {
      const parsed = parseTimeSlotTo24(currentTimeSlot);
      setStartTime24(parsed.start24);
      setEndTime24(parsed.end24);
    }
  }, [isOpen, currentTimeSlot]);

  if (!isOpen) return null;

  const start12 = format24to12(startTime24);
  const end12 = format24to12(endTime24);
  const previewSlot = `${start12} - ${end12}`;

  const handleSave = () => {
    if (start12 && end12) {
      onSave(previewSlot);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-gray-300 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#8E040D] text-white flex items-center justify-center shadow-xs">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 uppercase tracking-wide">
                Select Exam Time Slot
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Set start and end hours and minutes using the clock
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Slot Preview Display (Clean Minimal Box) */}
        <div className="bg-gray-100 border border-gray-300 rounded-xl p-3 text-center">
          <span className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
            Formatted Time Slot Preview
          </span>
          <div className="text-lg sm:text-xl font-bold font-mono text-gray-900 mt-0.5 flex items-center justify-center gap-2">
            <Clock className="w-5 h-5 text-gray-600" />
            <span>{previewSlot}</span>
          </div>
        </div>

        {/* ── THE CLOCK INPUT PICKERS (START & END TIME) ───────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* 1. Start Time Clock */}
          <div className="p-3.5 bg-slate-50 border-2 border-slate-300 rounded-xl space-y-2 hover:border-black transition-colors">
            <label className="block text-xs font-black text-slate-800 uppercase flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#8E040D]" />
                <span>Start Time</span>
              </span>
              <span className="text-[11px] font-mono font-bold text-[#8E040D] bg-red-50 px-2 py-0.5 rounded border border-red-200">
                {start12}
              </span>
            </label>

            <div className="relative">
              <input
                type="time"
                value={startTime24}
                onChange={(e) => setStartTime24(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border-2 border-black rounded-lg font-mono font-black text-slate-900 text-base text-center cursor-pointer shadow-inner focus:outline-none focus:ring-2 focus:ring-[#8E040D]"
              />
            </div>
          </div>

          {/* 2. End Time Clock */}
          <div className="p-3.5 bg-slate-50 border-2 border-slate-300 rounded-xl space-y-2 hover:border-black transition-colors">
            <label className="block text-xs font-black text-slate-800 uppercase flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#8E040D]" />
                <span>End Time</span>
              </span>
              <span className="text-[11px] font-mono font-bold text-[#8E040D] bg-red-50 px-2 py-0.5 rounded border border-red-200">
                {end12}
              </span>
            </label>

            <div className="relative">
              <input
                type="time"
                value={endTime24}
                onChange={(e) => setEndTime24(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border-2 border-black rounded-lg font-mono font-black text-slate-900 text-base text-center cursor-pointer shadow-inner focus:outline-none focus:ring-2 focus:ring-[#8E040D]"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t-2 border-black">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-lg bg-[#8E040D] hover:bg-[#72030a] text-white font-black text-xs shadow-md cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Apply Time Slot</span>
          </button>
        </div>
      </div>
    </div>
  );
};
