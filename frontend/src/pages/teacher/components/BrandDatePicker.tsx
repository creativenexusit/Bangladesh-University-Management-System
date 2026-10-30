import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight, ChevronDown, Clock, Check } from 'lucide-react';

export const getTodayDateString = (): string => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_NAMES = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

interface BrandDatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (dateStr: string) => void;
  label?: string;
  align?: 'left' | 'right';
  compact?: boolean;
}

export const BrandDatePicker: React.FC<BrandDatePickerProps> = ({
  value,
  onChange,
  label = 'Lecture Date',
  align = 'right',
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [popupCoords, setPopupCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const todayStr = useMemo(() => getTodayDateString(), []);

  // Parse initial view year and month from value (or today)
  const initialDate = useMemo(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y, m, d] = value.split('-').map(Number);
      return new Date(y, m - 1, d);
    }
    return new Date();
  }, [value]);

  const [viewYear, setViewYear] = useState<number>(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initialDate.getMonth());

  // Keep view aligned when value changes from outside
  useEffect(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y, m] = value.split('-').map(Number);
      setViewYear(y);
      setViewMonth(m - 1);
    }
  }, [value]);

  // Compute fixed coordinates relative to viewport
  const updatePopupPosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const popupWidth = 280;
    const popupHeight = 310;

    // Prefer opening downwards
    let top = rect.bottom + 6;
    if (top + popupHeight > window.innerHeight && rect.top - popupHeight > 0) {
      top = rect.top - popupHeight - 6;
    }

    // Horizontal placement:
    let left = rect.left;
    if (align === 'right' || left + popupWidth > window.innerWidth - 8) {
      left = rect.right - popupWidth;
    }
    // Clamp inside viewport
    left = Math.max(8, Math.min(left, window.innerWidth - popupWidth - 8));

    setPopupCoords({ top, left });
  }, [align]);

  const toggleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isOpen) {
      updatePopupPosition();
    }
    setIsOpen(prev => !prev);
  };

  // Keep positioned when scrolling or resizing
  useEffect(() => {
    if (isOpen) {
      updatePopupPosition();
      const handleScrollOrResize = () => updatePopupPosition();
      window.addEventListener('resize', handleScrollOrResize);
      window.addEventListener('scroll', handleScrollOrResize, true);
      return () => {
        window.removeEventListener('resize', handleScrollOrResize);
        window.removeEventListener('scroll', handleScrollOrResize, true);
      };
    }
  }, [isOpen, updatePopupPosition]);

  // Escape key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Month Navigation
  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const handleNextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const handleSelectToday = (e: React.MouseEvent) => {
    e.stopPropagation();
    const today = new Date();
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    onChange(todayStr);
    setIsOpen(false);
  };

  const handleSelectDay = (day: number) => {
    const m = String(viewMonth + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    const formatted = `${viewYear}-${m}-${d}`;
    onChange(formatted);
    setIsOpen(false);
  };

  // Calendar days grid calculations
  const daysInMonth = useMemo(() => {
    return new Date(viewYear, viewMonth + 1, 0).getDate();
  }, [viewYear, viewMonth]);

  const firstDayOfWeek = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).getDay();
  }, [viewYear, viewMonth]);

  // Formatted display date for trigger (e.g. "26 Oct")
  const displayInfo = useMemo(() => {
    const isToday = value === todayStr;
    const targetVal = value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : todayStr;
    const parts = targetVal.split('-').map(Number);
    if (parts.length === 3) {
      const monthShort = MONTH_NAMES[parts[1] - 1]?.slice(0, 3) || '';
      return {
        formatted: `${parts[2]} ${monthShort}`,
        raw: targetVal,
        isToday,
      };
    }
    return {
      formatted: targetVal,
      raw: targetVal,
      isToday,
    };
  }, [value, todayStr]);

  return (
    <div className="relative inline-block text-left select-none">
      {/* Trigger Button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleOpen}
        className={`inline-flex items-center gap-1.5 rounded bg-white border transition-all cursor-pointer font-sans shadow-2xs ${
          isOpen
            ? 'border-[#990000] ring-1 ring-[#990000]/20'
            : 'border-slate-300 hover:border-[#990000]/70'
        } ${compact ? 'px-2 py-1 text-xs' : 'px-2.5 py-1 text-xs'}`}
        title="Click to select lecture date"
        aria-expanded={isOpen}
      >
        <Calendar className="w-3.5 h-3.5 text-[#990000] shrink-0" />
        
        <div className="flex items-center min-w-0">
          <span className="font-mono font-bold text-xs text-slate-900 whitespace-nowrap">
            {displayInfo.formatted}
          </span>
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#990000]' : ''
          }`}
        />
      </button>

      {/* Popover Calendar via Portal to prevent clipping from parent overflow containers */}
      {isOpen &&
        createPortal(
          <div className="fixed inset-0 z-[99999] select-none" style={{ pointerEvents: 'auto' }}>
            {/* Transparent backdrop for outside clicks / touches */}
            <div
              className="fixed inset-0 bg-transparent"
              onClick={e => {
                e.stopPropagation();
                setIsOpen(false);
              }}
              onTouchStart={e => {
                e.stopPropagation();
                setIsOpen(false);
              }}
            />

            {/* Popover Card */}
            <div
              style={{
                position: 'fixed',
                top: `${popupCoords.top}px`,
                left: `${popupCoords.left}px`,
              }}
              className="z-10 bg-white rounded-lg shadow-2xl border border-slate-200 p-3 w-[280px] animate-fadeIn"
              onClick={e => e.stopPropagation()}
              onTouchStart={e => e.stopPropagation()}
            >
              {/* Calendar Header: Month, Year, Prev/Next, Today Shortcut */}
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="p-1 rounded hover:bg-red-50 text-slate-600 hover:text-[#990000] transition-colors cursor-pointer"
                    title="Previous Month"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <span className="font-bold text-xs text-slate-900 font-sans tracking-tight">
                    {MONTH_NAMES[viewMonth]} {viewYear}
                  </span>

                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-1 rounded hover:bg-red-50 text-slate-600 hover:text-[#990000] transition-colors cursor-pointer"
                    title="Next Month"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSelectToday}
                  className="text-[11px] font-bold text-[#990000] hover:text-[#7a0000] px-2 py-0.5 rounded bg-red-50 hover:bg-red-100/70 border border-red-200/60 transition-colors cursor-pointer font-sans"
                  title="Jump to Today's Date"
                >
                  Today
                </button>
              </div>

              {/* Weekday Names */}
              <div className="grid grid-cols-7 gap-1 pt-2 pb-1 text-center font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {WEEKDAY_NAMES.map((name, i) => (
                  <span key={i} className={i === 5 || i === 6 ? 'text-red-400' : ''}>
                    {name}
                  </span>
                ))}
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-1 text-xs font-mono">
                {/* Blank leading slots */}
                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                  <div key={`blank-${i}`} className="w-8 h-8" />
                ))}

                {/* Days in Month */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const m = String(viewMonth + 1).padStart(2, '0');
                  const d = String(day).padStart(2, '0');
                  const currentDayStr = `${viewYear}-${m}-${d}`;
                  const isSelected = currentDayStr === value;
                  const isCurrentDayToday = currentDayStr === todayStr;

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleSelectDay(day)}
                      className={`w-8 h-8 rounded-md text-xs font-mono font-semibold flex items-center justify-center transition-all cursor-pointer relative ${
                        isSelected
                          ? 'bg-[#990000] text-white font-bold shadow-xs'
                          : isCurrentDayToday
                          ? 'border border-[#990000] text-[#990000] font-bold bg-red-50/50 hover:bg-red-100/60'
                          : 'text-slate-700 hover:bg-red-50 hover:text-[#990000]'
                      }`}
                      title={isCurrentDayToday ? `${currentDayStr} (Today)` : currentDayStr}
                    >
                      <span>{day}</span>
                      {/* Subtle dot on today if not selected */}
                      {isCurrentDayToday && !isSelected && (
                        <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#990000]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Popover Footer */}
              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-sans">
                <span className="truncate">
                  Selected: <strong className="font-mono text-slate-800">{value}</strong>
                </span>
                {value !== todayStr && (
                  <button
                    type="button"
                    onClick={handleSelectToday}
                    className="text-[#990000] hover:underline font-semibold cursor-pointer shrink-0 ml-1"
                  >
                    Reset to Today
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default BrandDatePicker;
