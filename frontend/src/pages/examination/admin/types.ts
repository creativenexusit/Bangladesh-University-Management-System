import { ExamRoutineSlotItem } from '../../../features/examination/examRoutineApi';

export type { ExamRoutineSlotItem };

export interface DateSheetMeta {
  dayNumber: string;
  date: string;
  dayOfWeek: string;
  items: ExamRoutineSlotItem[];
}

export type CellEditableField = 'courseCode' | 'batch' | 'invigilator' | 'roomCode' | 'studentCount';

export interface ActiveCellEdit {
  slotId: string;
  field: CellEditableField;
  timeSlot: string;
  currentValue: any;
  slot: ExamRoutineSlotItem;
}

export interface BatchSectionInfo {
  batchNumber: string;
  batchName?: string;
  sections: string[];
  studentCount?: number;
}

export interface MergeState {
  timeSlot: string;
  column: 'roomCode' | 'courseCode' | 'invigilator' | 'batch';
  selectedSlotIds: string[];
}

export const EXAM_COLOR_SWATCHES = [
  { hex: '#00c000', label: 'Classic Green' },
  { hex: '#10b981', label: 'Emerald' },
  { hex: '#3b82f6', label: 'Sky Blue' },
  { hex: '#8b5cf6', label: 'Purple' },
  { hex: '#f59e0b', label: 'Amber' },
  { hex: '#ec4899', label: 'Pink' },
  { hex: '#06b6d4', label: 'Cyan' },
  { hex: '#6366f1', label: 'Indigo' },
  { hex: '#f97316', label: 'Orange' },
  { hex: '#14b8a6', label: 'Teal' },
];

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

/** Calculate day of week automatically from any date string */
export const getDayOfWeekFromDate = (rawDate: string): string => {
  if (!rawDate) return '';
  const s = rawDate.trim();

  // Try YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    if (!isNaN(dateObj.getTime())) return DAYS[dateObj.getDay()];
  }

  // Try DD.MM.YYYY
  if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(s)) {
    const [d, m, y] = s.split('.').map(Number);
    const dateObj = new Date(y, m - 1, d);
    if (!isNaN(dateObj.getTime())) return DAYS[dateObj.getDay()];
  }

  // Try DD-MM-YYYY
  if (/^\d{1,2}-\d{1,2}-\d{4}$/.test(s)) {
    const [d, m, y] = s.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    if (!isNaN(dateObj.getTime())) return DAYS[dateObj.getDay()];
  }

  try {
    const d = new Date(s);
    if (!isNaN(d.getTime())) return DAYS[d.getDay()];
  } catch {}

  return '';
};

/** Convert any date format to YYYY-MM-DD for native HTML date picker */
export const toISODateString = (rawDate: string): string => {
  if (!rawDate) return '';
  const s = rawDate.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(s)) {
    const [d, m, y] = s.split('.');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  if (/^\d{1,2}-\d{1,2}-\d{4}$/.test(s)) {
    const [d, m, y] = s.split('-');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return s;
};

/** Clean Full Date Formatter (e.g. 07/11/2026) */
export const formatFullCleanDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const s = dateStr.trim();
  try {
    if (s.includes('.')) {
      const parts = s.split('.');
      if (parts.length === 3) return `${parts[0].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[2]}`;
      if (parts.length === 2) return `${parts[0].padStart(2, '0')}/${parts[1].padStart(2, '0')}`;
    }
    if (s.includes('-')) {
      const parts = s.split('-');
      if (parts.length === 3) return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0]}`;
    }
    const d = new Date(s);
    if (!isNaN(d.getTime())) {
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    }
  } catch {}
  return s;
};

/** Clean Day/Month formatter (e.g. 28/10 or 07/11) */
export const formatDayMonth = (dateStr: string): string => {
  if (!dateStr) return '';
  try {
    if (dateStr.includes('.')) {
      const parts = dateStr.split('.');
      if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
    }
    if (dateStr.includes('-')) {
      const parts = dateStr.split('-');
      if (parts.length === 3) return `${parts[2]}/${parts[1]}`;
    }
    if (dateStr.includes('/')) {
      const parts = dateStr.split('/');
      if (parts.length === 3) return `${parts[1]}/${parts[0]}`;
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    }
  } catch {}
  return dateStr;
};

