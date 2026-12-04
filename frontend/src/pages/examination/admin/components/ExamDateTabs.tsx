import React from 'react';
import { Calendar, Trash2 } from 'lucide-react';
import { DateSheetMeta, formatDayMonth } from '../types';

interface ExamDateTabsProps {
  dayGroups: DateSheetMeta[];
  selectedDayTab: string;
  onSelectDayTab: (tabKey: string) => void;
  onRequestDeleteSheet: (dayNumber: string, dateStr: string, count: number) => void;
  onOpenAddDateModal: () => void;
}

export const ExamDateTabs: React.FC<ExamDateTabsProps> = ({
  dayGroups,
  selectedDayTab,
  onSelectDayTab,
  onRequestDeleteSheet,
  onOpenAddDateModal,
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pt-3 border-t border-slate-200 pb-1 scrollbar-thin">
      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1 shrink-0 flex items-center gap-1">
        <Calendar className="w-3.5 h-3.5 text-slate-400" />
        <span>Dates:</span>
      </span>

      {dayGroups.map((d) => {
        const active = selectedDayTab === d.dayNumber || selectedDayTab === d.date;
        // Just date (day and month, no year)
        const dateOnly = formatDayMonth(d.date) || d.date;

        return (
          <div
            key={d.dayNumber || d.date}
            className={`group inline-flex items-center rounded-lg border transition-all shrink-0 ${
              active
                ? 'bg-[#8E040D] text-white border-[#8E040D] shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            {/* Tab select trigger: ONLY DATE (no year, no day label, no count) */}
            <button
              type="button"
              onClick={() => onSelectDayTab(d.dayNumber)}
              className="px-3 py-1.5 text-xs font-mono font-bold tracking-tight cursor-pointer"
            >
              {dateOnly}
            </button>

            {/* Delete button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRequestDeleteSheet(d.dayNumber, d.date, d.items.length);
              }}
              title={`Delete ${dateOnly} sheet`}
              className={`p-1.5 mr-0.5 rounded-md transition-colors cursor-pointer ${
                active
                  ? 'text-white/70 hover:text-white hover:bg-white/20'
                  : 'text-slate-400 hover:text-red-600 hover:bg-red-50'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}

      {/* Add Date Sheet Button */}
      <button
        type="button"
        onClick={onOpenAddDateModal}
        className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#8E040D] hover:bg-[#72030a] text-white transition-all shadow-xs shrink-0 cursor-pointer ml-1"
      >
        Add Date Sheet
      </button>
    </div>
  );
};
