import React, { useState } from 'react';
import { Pencil, Check, X } from 'lucide-react';
import { DateSheetMeta, getDayOfWeekFromDate, toISODateString, formatDayMonth } from '../types';

interface ExamSheetHeaderProps {
  customExamTitle: string;
  deptShortCode: string;
  currentSheet?: DateSheetMeta;
  onUpdateSheetDate?: (newDateStr: string, newDayOfWeek: string) => void;
}

export const ExamSheetHeader: React.FC<ExamSheetHeaderProps> = ({
  customExamTitle,
  deptShortCode,
  currentSheet,
  onUpdateSheetDate,
}) => {
  const shortDept = (deptShortCode || 'CSE').toUpperCase();
  const dateStr = currentSheet?.date || '07.11.2026';
  const dayOfWeek = currentSheet?.dayOfWeek || getDayOfWeekFromDate(dateStr) || 'Saturday';

  const [isEditingDate, setIsEditingDate] = useState(false);
  const [editDateStr, setEditDateStr] = useState(toISODateString(dateStr));

  // Automatically calculated day name from selected date
  const autoCalculatedDay = getDayOfWeekFromDate(editDateStr) || dayOfWeek;
  // Just date (no year)
  const displayDate = formatDayMonth(dateStr) || dateStr;

  return (
    <div className="bg-gray-50 border-b border-gray-300 text-center select-none">
      {/* Row 1: Exam Title & Department in Short Form (2 rows only!) */}
      <div className="py-2.5 px-4 border-b border-gray-300">
        <h2 className="text-sm sm:text-base font-bold text-gray-900 tracking-wide uppercase">
          {customExamTitle} — {shortDept}, BU
        </h2>
      </div>

      {/* Row 2: Date & Day of Week (Editable on click with automatic day calculation) */}
      <div className="py-2 px-4 flex items-center justify-center gap-2">
        {isEditingDate ? (
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-400 text-xs font-mono shadow-xs flex-wrap justify-center">
            <span className="font-bold text-gray-700">Date:</span>

            {/* Native Date Picker */}
            <input
              type="date"
              value={editDateStr}
              onChange={(e) => setEditDateStr(e.target.value)}
              className="px-2.5 py-1 border border-gray-300 rounded font-bold text-gray-900 bg-white cursor-pointer text-xs"
              autoFocus
            />

            {/* Automatically Displayed Day Name (User NEVER has to select or type!) */}
            <span className="px-2.5 py-1 bg-[#8E040D]/10 text-[#8E040D] border border-[#8E040D]/30 rounded font-bold text-xs">
              {autoCalculatedDay}
            </span>

            {/* Save Button */}
            <button
              type="button"
              onClick={() => {
                if (onUpdateSheetDate && editDateStr) {
                  onUpdateSheetDate(editDateStr, autoCalculatedDay);
                }
                setIsEditingDate(false);
              }}
              className="p-1.5 rounded-md bg-[#8E040D] hover:bg-[#72030a] text-white cursor-pointer shadow-xs flex items-center gap-1 font-bold text-xs"
              title="Save Date & Auto Day"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>

            {/* Cancel Button */}
            <button
              type="button"
              onClick={() => setIsEditingDate(false)}
              className="p-1.5 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-700 cursor-pointer font-bold text-xs"
              title="Cancel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <h3 className="text-xs sm:text-sm font-bold text-gray-800 font-mono">
              Date: {displayDate}, {dayOfWeek}
            </h3>
            {onUpdateSheetDate && (
              <button
                type="button"
                onClick={() => {
                  setEditDateStr(toISODateString(dateStr));
                  setIsEditingDate(true);
                }}
                className="p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-900 cursor-pointer transition-colors print:hidden"
                title="Change date (Day of week updates automatically)"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
