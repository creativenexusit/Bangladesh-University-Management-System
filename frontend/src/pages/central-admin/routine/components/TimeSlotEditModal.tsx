import React from 'react';
import { Clock } from 'lucide-react';
import { TimeSlotConfig } from '../types';

interface TimeSlotEditModalProps {
  editingSlot: TimeSlotConfig | null;
  onClose: () => void;
  slotLabelInput: string;
  setSlotLabelInput: (val: string) => void;
  slotStartTimeInput: string;
  setSlotStartTimeInput: (val: string) => void;
  slotEndTimeInput: string;
  setSlotEndTimeInput: (val: string) => void;
  slotPeriodInput: 'Morning' | 'Afternoon' | 'Evening';
  setSlotPeriodInput: (val: 'Morning' | 'Afternoon' | 'Evening') => void;
  onSaveSlot: (e: React.FormEvent) => void;
}

export const TimeSlotEditModal: React.FC<TimeSlotEditModalProps> = ({
  editingSlot,
  onClose,
  slotLabelInput,
  setSlotLabelInput,
  slotStartTimeInput,
  setSlotStartTimeInput,
  slotEndTimeInput,
  setSlotEndTimeInput,
  slotPeriodInput,
  setSlotPeriodInput,
  onSaveSlot,
}) => {
  if (!editingSlot) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-5 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#990000]" />
            <h3 className="text-base font-bold text-slate-900">
              Edit Time Slot Timing ({editingSlot.id})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSaveSlot} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Display Header Label</label>
            <input
              type="text"
              required
              value={slotLabelInput}
              onChange={e => setSlotLabelInput(e.target.value)}
              placeholder="e.g. 8:00 - 9:20 am"
              className="w-full px-3 py-2 border border-slate-300 rounded font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Start Time</label>
              <input
                type="text"
                required
                value={slotStartTimeInput}
                onChange={e => setSlotStartTimeInput(e.target.value)}
                placeholder="e.g. 8:00 am"
                className="w-full px-3 py-2 border border-slate-300 rounded font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">End Time</label>
              <input
                type="text"
                required
                value={slotEndTimeInput}
                onChange={e => setSlotEndTimeInput(e.target.value)}
                placeholder="e.g. 9:20 am"
                className="w-full px-3 py-2 border border-slate-300 rounded font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Period Category</label>
            <select
              value={slotPeriodInput}
              onChange={e => setSlotPeriodInput(e.target.value as 'Morning' | 'Afternoon' | 'Evening')}
              className="w-full px-3 py-2 border border-slate-300 rounded font-semibold text-slate-900 focus:outline-none focus:border-[#990000] cursor-pointer"
            >
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Evening">Evening</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-bold shadow-sm cursor-pointer"
            >
              Save Time Slot
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
