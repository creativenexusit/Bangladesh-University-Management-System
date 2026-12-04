import { RoutineRoomRow } from './types';
import { ClassRoutineItem } from '../../../features/admin/adminEntityStore';

// Standard 7 days of the academic week
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

// Master Spreadsheet Room Rows exactly mirroring the user's university routine sheet
export const DEFAULT_SHEET_ROOMS: RoutineRoomRow[] = [
  // --- LEVEL-1 (Rows 1-18) ---
  { sl: 1, floor: 'Level-1', roomCode: '1001 CSE' },
  { sl: 2, floor: 'Level-1', roomCode: '1002 CSE' },
  { sl: 3, floor: 'Level-1', roomCode: '1003 CSE' },
  { sl: 4, floor: 'Level-1', roomCode: '1004 CSE' },
  { sl: 5, floor: 'Level-1', roomCode: '1005 CSE' },
  { sl: 6, floor: 'Level-1', roomCode: '1006' },
  { sl: 7, floor: 'Level-1', roomCode: '1007' },
  { sl: 8, floor: 'Level-1', roomCode: '1008' },
  { sl: 9, floor: 'Level-1', roomCode: '1009' },
  { sl: 10, floor: 'Level-1', roomCode: '1010' },
  { sl: 11, floor: 'Level-1', roomCode: '1011' },
  { sl: 12, floor: 'Level-1', roomCode: '1012' },
  { sl: 13, floor: 'Level-1', roomCode: '1013' },
  { sl: 14, floor: 'Level-1', roomCode: 'P.Lab-02' },
  { sl: 15, floor: 'Level-1', roomCode: '1014' },
  { sl: 16, floor: 'Level-1', roomCode: 'P.Lab 06' },
  { sl: 17, floor: 'Level-1', roomCode: 'EEE L-1' },
  { sl: 18, floor: 'Level-1', roomCode: 'EEE L-2' },

  // --- LEVEL-2 (Rows 19-24) ---
  { sl: 19, floor: 'Level-2', roomCode: '101-BUS' },
  { sl: 20, floor: 'Level-2', roomCode: '102-BUS' },
  { sl: 21, floor: 'Level-2', roomCode: '103-BUS' },
  { sl: 22, floor: 'Level-2', roomCode: '104-BUS' },
  { sl: 23, floor: 'Level-2', roomCode: '105-BUS' },
  { sl: 24, floor: 'Level-2', roomCode: '106' },

  // --- LEVEL-3 (Rows 25-34) ---
  { sl: 25, floor: 'Level-3', roomCode: '201 Moot Court' },
  { sl: 26, floor: 'Level-3', roomCode: '202' },
  { sl: 27, floor: 'Level-3', roomCode: '203' },
  { sl: 28, floor: 'Level-3', roomCode: '204' },
  { sl: 29, floor: 'Level-3', roomCode: '205' },
  { sl: 30, floor: 'Level-3', roomCode: '206' },
  { sl: 31, floor: 'Level-3', roomCode: '207' },
  { sl: 32, floor: 'Level-3', roomCode: '208' },
  { sl: 33, floor: 'Level-3', roomCode: '209' },
  { sl: 34, floor: 'Level-3', roomCode: '210' },
];

// Color Theme definitions matching the physical routine sheet
export const DEPARTMENT_COLORS: Record<string, { bg: string; text: string; border: string; label: string }> = {
  CSE: { bg: '#00E676', text: '#000000', border: '#00C853', label: 'CSE (Emerald Green)' },
  PHARMACY: { bg: '#FF7043', text: '#000000', border: '#F4511E', label: 'Pharmacy (Coral Orange)' },
  SCIENCE: { bg: '#FF7043', text: '#000000', border: '#F4511E', label: 'Sciences (Coral Orange)' },
  EEE: { bg: '#FB8C00', text: '#000000', border: '#EF6C00', label: 'EEE (Warm Amber)' },
  ENG: { bg: '#D4E157', text: '#000000', border: '#C0CA33', label: 'English (Lime Olive)' },
  ECO: { bg: '#D4E157', text: '#000000', border: '#C0CA33', label: 'Economics (Lime Olive)' },
  SOC: { bg: '#FFFFFF', text: '#000000', border: '#CBD5E1', label: 'Sociology (Classic)' },
  BBA: { bg: '#81D4FA', text: '#000000', border: '#4FC3F7', label: 'BBA (Sky Blue)' },
  LAW: { bg: '#FFE082', text: '#000000', border: '#FFD54F', label: 'Law (Goldenrod)' },
  TEXTILE: { bg: '#CE93D8', text: '#000000', border: '#BA68C8', label: 'Textile (Lavender)' },
  CIVIL: { bg: '#B0BEC5', text: '#000000', border: '#90A4AE', label: 'Civil (Slate)' },
};

// Normalize string helper
export const norm = (s: string | undefined | null) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

// Map routine to slot id helper
export const getSlotIdForRoutine = (routine: ClassRoutineItem): string => {
  if (routine.slotId) return routine.slotId;
  const start = routine.startTime.toLowerCase();
  if (start.includes('8:00') || start.includes('08:00') || start.includes('8:30')) return 'slot_1';
  if (start.includes('9:20') || start.includes('09:20') || start.includes('9:00')) return 'slot_2';
  if (start.includes('10:40') || start.includes('10:00')) return 'slot_3';
  if (start.includes('12:00') || start.includes('11:30')) return 'slot_4';
  if (start.includes('1:20') || start.includes('01:20') || start.includes('13:20')) return 'slot_5';
  if (start.includes('2:40') || start.includes('02:40') || start.includes('14:40')) return 'slot_6';
  if (start.includes('6:00') || start.includes('06:00') || start.includes('18:00')) return 'slot_7';
  if (start.includes('7:30') || start.includes('07:30') || start.includes('19:30')) return 'slot_8';
  return 'slot_1';
};

