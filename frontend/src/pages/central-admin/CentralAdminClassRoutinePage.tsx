import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ClassRoutineItem,
  getAdminClassRoutines,
  saveAdminClassRoutine,
  deleteAdminClassRoutine,
  resetAdminClassRoutinesToDefault,
  getAdminRooms,
  getAdminDepartments,
  getAdminTeachers,
  getAdminCourses,
  getAdminTimeSlots,
  updateAdminTimeSlot,
  TimeSlotConfig,
  TeacherFacultyItem,
} from '../../features/admin/adminEntityStore';
// ── Real API hooks for backend sync ──────────────────────────────────────────
import { useAppSelector } from '../../app/hooks';
import {
  useGetDepartmentSpreadsheetQuery,
  useUpsertClassSlotMutation,
} from '../../features/routine/routineApi';
import { useGetBatchesByDeptQuery, useGetRoomsQuery } from '../../features/infrastructure/infrastructureApi';

import {
  Plus,
  Edit3,
  Trash2,
  X,
  Printer,
  Download,
  RotateCcw,
  AlertTriangle,
  Clock,
  DoorOpen,
  UserCheck,
  Calendar,
  GraduationCap,
  Users,
  ChevronLeft,
  Check,
  Building,
  BookOpen,
  Sparkles,
  Copy,
} from 'lucide-react';

// Standard 7 days of the academic week
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

// Master Spreadsheet Room Rows exactly mirroring the user's paper sheet
export interface RoutineRoomRow {
  sl: number;
  floor: 'Level-1' | 'Level-2' | 'Level-3' | string;
  roomCode: string;
  building?: string;
}

const DEFAULT_SHEET_ROOMS: RoutineRoomRow[] = [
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
const DEPARTMENT_COLORS: Record<string, { bg: string; text: string; border: string; label: string }> = {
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

// Normalize string comparison helper
const norm = (s: string | undefined | null) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

// Map routine to slot id
const getSlotIdForRoutine = (routine: ClassRoutineItem): string => {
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

export const CentralAdminClassRoutinePage: React.FC = () => {
  const [routines, setRoutines] = useState<ClassRoutineItem[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlotConfig[]>([]);
  const [selectedDay, setSelectedDay] = useState<string>('Sunday');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('ALL');

  // Navigation View Mode: 'master' (sheet), 'batch' (dedicated batch routine), 'teacher' (dedicated teacher routine)
  const [activeView, setActiveView] = useState<'master' | 'batch' | 'teacher'>('master');
  const [selectedBatchDept, setSelectedBatchDept] = useState<string>('CSE');
  const [selectedBatch, setSelectedBatch] = useState<string>('45');
  const [selectedBatchSection, setSelectedBatchSection] = useState<string>('A');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('AW');

  // Interactive Box Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ClassRoutineItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State (For Popover / Modal)
  const [formRoomCode, setFormRoomCode] = useState('1001 CSE');
  const [isRoomChangeOpen, setIsRoomChangeOpen] = useState(false);
  const [formSlotId, setFormSlotId] = useState('slot_1');
  const [formDayOfWeek, setFormDayOfWeek] = useState<ClassRoutineItem['dayOfWeek']>('Sunday');
  const [formDeptCode, setFormDeptCode] = useState('CSE');
  const [formBatch, setFormBatch] = useState('75');
  const [formSection, setFormSection] = useState('A');
  const [formCourseCode, setFormCourseCode] = useState('CSE-1204');
  const [formCourseTitle, setFormCourseTitle] = useState('Structured Programming Language');
  const [formTeacherName, setFormTeacherName] = useState('Prof. Anisul Wahed');
  const [formTeacherCode, setFormTeacherCode] = useState('AW');
  const [formColorTag, setFormColorTag] = useState('#00E676');

  // Teacher Search State inside Modal
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');
  const [isTeacherDropdownOpen, setIsTeacherDropdownOpen] = useState(false);

  // Time Slot Editing Modal State
  const [editingSlot, setEditingSlot] = useState<TimeSlotConfig | null>(null);
  const [slotLabelInput, setSlotLabelInput] = useState('');
  const [slotStartTimeInput, setSlotStartTimeInput] = useState('');
  const [slotEndTimeInput, setSlotEndTimeInput] = useState('');
  const [slotPeriodInput, setSlotPeriodInput] = useState<'Morning' | 'Afternoon' | 'Evening'>('Morning');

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

  // Data Stores
  const campusRooms = getAdminRooms();
  const campusDepts = getAdminDepartments();
  const campusTeachers = getAdminTeachers();
  const campusCourses = getAdminCourses();

  // ── Real API backend sync hooks ─────────────────────────────────────────────
  const auth = useAppSelector((state) => state.auth);
  const deptIdFromAuth = (auth.user?.departmentId as string) || '';

  const { data: apiRoutineData } = useGetDepartmentSpreadsheetQuery(deptIdFromAuth, {
    skip: !deptIdFromAuth,
  });
  const [upsertClassSlot] = useUpsertClassSlotMutation();
  // ───────────────────────────────────────────────────────────────────────────

  const loadData = () => {
    setRoutines(getAdminClassRoutines());
    setTimeSlots(getAdminTimeSlots());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('campus_admin_store_updated', handleUpdate);
    return () => window.removeEventListener('campus_admin_store_updated', handleUpdate);
  }, []);


  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  // Compile full set of spreadsheet rooms: preset rows + any extra campus rooms
  const allSheetRooms = useMemo<RoutineRoomRow[]>(() => {
    const list = [...DEFAULT_SHEET_ROOMS];
    const existingNorms = new Set(list.map(r => norm(r.roomCode)));

    let extraIndex = list.length + 1;
    campusRooms.forEach(cr => {
      if (!existingNorms.has(norm(cr.roomCode))) {
        list.push({
          sl: extraIndex++,
          floor: cr.floor ? `Level-${cr.floor}` : 'Level-1',
          roomCode: cr.roomCode,
          building: cr.building,
        });
        existingNorms.add(norm(cr.roomCode));
      }
    });

    return list;
  }, [campusRooms]);

  // Compute floor spans for merged Floor column headers
  const floorRowSpans = useMemo(() => {
    const spans: { [index: number]: number } = {};
    let currentIndex = 0;

    while (currentIndex < allSheetRooms.length) {
      const currentFloor = allSheetRooms[currentIndex].floor;
      let count = 1;
      while (
        currentIndex + count < allSheetRooms.length &&
        allSheetRooms[currentIndex + count].floor === currentFloor
      ) {
        count++;
      }
      spans[currentIndex] = count;
      currentIndex += count;
    }
    return spans;
  }, [allSheetRooms]);

  // Routines filtered for the active day tab
  const dayRoutines = useMemo(() => {
    return routines.filter(r => r.dayOfWeek.toLowerCase() === selectedDay.toLowerCase());
  }, [routines, selectedDay]);

  // Fast cell lookup map: key = `${norm(roomCode)}_${slotId}`
  const routineCellMap = useMemo(() => {
    const map = new Map<string, ClassRoutineItem>();
    dayRoutines.forEach(r => {
      const slot = getSlotIdForRoutine(r);
      const key = `${norm(r.roomCode)}_${slot}`;
      map.set(key, r);
    });
    return map;
  }, [dayRoutines]);

  // Distinct list of batches across all routines for batch view selector
  const allBatches = useMemo(() => {
    const set = new Set<string>();
    routines.forEach(r => {
      if (r.batch) set.add(r.batch.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [routines]);

  // Distinct list of teachers across all routines
  const allTeachersInRoutine = useMemo(() => {
    const map = new Map<string, { name: string; code: string; dept: string }>();
    routines.forEach(r => {
      const key = r.teacherCode || r.teacherName;
      if (!map.has(key)) {
        map.set(key, {
          name: r.teacherName,
          code: r.teacherCode || '',
          dept: r.deptCode,
        });
      }
    });
    return Array.from(map.entries()).map(([key, val]) => ({
      id: key,
      ...val,
    }));
  }, [routines]);

  // Teachers filtered by search inside modal
  const filteredTeachersForModal = useMemo(() => {
    if (!teacherSearchQuery.trim()) return campusTeachers;
    const q = teacherSearchQuery.toLowerCase();
    return campusTeachers.filter(t => {
      const initials = (t.name.match(/\b(\w)/g) || []).join('').toUpperCase();
      return (
        t.name.toLowerCase().includes(q) ||
        t.facultyCode.toLowerCase().includes(q) ||
        t.deptCode.toLowerCase().includes(q) ||
        initials.toLowerCase().includes(q)
      );
    });
  }, [campusTeachers, teacherSearchQuery]);

  // Conflict Detection for current modal form values
  const conflictWarnings = useMemo(() => {
    if (!isModalOpen) return { teacherConflict: null, roomConflict: null };

    const activeSlotObj = timeSlots.find(s => s.id === formSlotId);
    const timeLabel = activeSlotObj ? activeSlotObj.label : formSlotId;

    // 1. Check if Teacher is double-booked at the same Day & Slot
    const teacherConflict = routines.find(r => {
      if (editingItem && r.id === editingItem.id) return false;
      if (r.dayOfWeek !== formDayOfWeek) return false;
      const sId = getSlotIdForRoutine(r);
      if (sId !== formSlotId) return false;

      const sameName = norm(r.teacherName) === norm(formTeacherName) && formTeacherName.trim() !== '';
      const sameCode =
        formTeacherCode.trim() !== '' &&
        r.teacherCode &&
        norm(r.teacherCode) === norm(formTeacherCode);

      return (sameName || sameCode) && norm(r.roomCode) !== norm(formRoomCode);
    });

    // 2. Check if Room is already occupied by a different routine entry
    const roomConflict = routines.find(r => {
      if (editingItem && r.id === editingItem.id) return false;
      if (r.dayOfWeek !== formDayOfWeek) return false;
      const sId = getSlotIdForRoutine(r);
      return sId === formSlotId && norm(r.roomCode) === norm(formRoomCode);
    });

    return {
      teacherConflict: teacherConflict
        ? `${formTeacherName || formTeacherCode} is already scheduled in ${teacherConflict.roomCode} during ${timeLabel} on ${formDayOfWeek}`
        : null,
      roomConflict: roomConflict
        ? `Room ${formRoomCode} is already booked for ${roomConflict.courseCode} (${roomConflict.batch}${roomConflict.section ? ` Sec ${roomConflict.section}` : ''}) in this slot`
        : null,
    };
  }, [
    isModalOpen,
    routines,
    timeSlots,
    editingItem,
    formDayOfWeek,
    formSlotId,
    formTeacherName,
    formTeacherCode,
    formRoomCode,
  ]);

  // Open modal when user clicks ANY cell ("box") in the spreadsheet
  const handleCellClick = (roomCode: string, slotId: string, existingItem?: ClassRoutineItem) => {
    setIsRoomChangeOpen(false);
    if (existingItem) {
      setEditingItem(existingItem);
      setFormRoomCode(existingItem.roomCode);
      setFormSlotId(slotId);
      setFormDayOfWeek(existingItem.dayOfWeek);
      setFormDeptCode(existingItem.deptCode);
      setFormBatch(existingItem.batch);
      setFormSection(existingItem.section);
      setFormCourseCode(existingItem.courseCode);
      setFormCourseTitle(existingItem.courseTitle);
      setFormTeacherName(existingItem.teacherName);
      setFormTeacherCode(existingItem.teacherCode || (existingItem.teacherName.match(/\b(\w)/g) || []).join(''));
      setFormColorTag(
        existingItem.colorTag ||
        DEPARTMENT_COLORS[existingItem.deptCode]?.bg ||
        '#00E676'
      );
    } else {
      setEditingItem(null);
      setFormRoomCode(roomCode);
      setFormSlotId(slotId);
      setFormDayOfWeek(selectedDay as ClassRoutineItem['dayOfWeek']);

      let defaultDept = 'CSE';
      if (roomCode.includes('BUS')) defaultDept = 'BBA';
      else if (roomCode.includes('EEE')) defaultDept = 'EEE';
      else if (roomCode.includes('P.Lab') || roomCode === '1006') defaultDept = 'PHARMACY';
      else if (roomCode.includes('201') || roomCode.includes('Moot')) defaultDept = 'LAW';
      else if (['202', '203', '204', '106'].includes(roomCode)) defaultDept = 'ENG';

      setFormDeptCode(defaultDept);
      setFormBatch('75');
      setFormSection('A');
      setFormCourseCode(`${defaultDept}-1101`);
      setFormCourseTitle('Course Lecture');
      setFormTeacherName('');
      setFormTeacherCode('');
      setFormColorTag(DEPARTMENT_COLORS[defaultDept]?.bg || '#00E676');
    }

    setTeacherSearchQuery('');
    setIsTeacherDropdownOpen(false);
    setIsModalOpen(true);
  };

  // Open manual slot creation modal from top button
  const handleOpenAddRoutine = () => {
    handleCellClick('1001 CSE', 'slot_1');
  };

  // Select teacher from dropdown
  const handleSelectTeacher = (teacher: TeacherFacultyItem) => {
    setFormTeacherName(teacher.name);
    const initials = (teacher.name.replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Engr\.)\s*/i, '').match(/\b(\w)/g) || []).join('').toUpperCase();
    setFormTeacherCode(initials || teacher.facultyCode.replace('FAC-', ''));
    if (teacher.deptCode && DEPARTMENT_COLORS[teacher.deptCode]) {
      setFormDeptCode(teacher.deptCode);
      setFormColorTag(DEPARTMENT_COLORS[teacher.deptCode].bg);
    }
    setIsTeacherDropdownOpen(false);
  };

  // Form Submission for Routine Slot
  const handleSubmitRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCourseCode.trim() || !formTeacherName.trim()) {
      alert('Please fill out Course Code and Teacher Name.');
      return;
    }

    const slotObj = timeSlots.find(s => s.id === formSlotId) || timeSlots[0];
    const deptObj = campusDepts.find(d => d.code === formDeptCode);
    const departmentName = deptObj ? deptObj.name : formDeptCode;

    const matchedRoom = allSheetRooms.find(r => norm(r.roomCode) === norm(formRoomCode));
    const floor = matchedRoom ? matchedRoom.floor : 'Level-1';

    saveAdminClassRoutine({
      ...(editingItem ? { id: editingItem.id } : {}),
      deptCode: formDeptCode.toUpperCase(),
      department: departmentName,
      batch: formBatch.trim(),
      section: formSection.trim().toUpperCase(),
      courseCode: formCourseCode.trim().toUpperCase(),
      courseTitle: formCourseTitle.trim() || formCourseCode.trim(),
      teacherName: formTeacherName.trim(),
      teacherCode: formTeacherCode.trim().toUpperCase(),
      roomCode: formRoomCode.trim(),
      floor,
      dayOfWeek: formDayOfWeek,
      startTime: slotObj.startTime,
      endTime: slotObj.endTime,
      slotId: formSlotId,
      colorTag: formColorTag,
    });

    setIsModalOpen(false);
    showToast(editingItem ? 'Routine box updated successfully.' : 'Class assigned to routine grid!');
  };

  // Delete / Clear Slot
  const handleDeleteRoutine = (id: string) => {
    deleteAdminClassRoutine(id);
    setDeleteConfirmId(null);
    setIsModalOpen(false);
    showToast('Routine box cleared.');
  };

  // Reset to default Summer Semester - 2026 sheet
  const handleResetDemoSheet = () => {
    if (window.confirm('Reset schedule to the default Summer Semester 2026 Routine sheet?')) {
      resetAdminClassRoutinesToDefault();
      showToast('Summer Semester 2026 routine sheet restored.');
    }
  };

  // Open Edit Time Slot Header
  const handleOpenEditSlot = (slot: TimeSlotConfig) => {
    setEditingSlot(slot);
    setSlotLabelInput(slot.label);
    setSlotStartTimeInput(slot.startTime);
    setSlotEndTimeInput(slot.endTime);
    setSlotPeriodInput(slot.period);
  };

  // Save Time Slot changes (propagate automatically to all classes!)
  const handleSaveSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot) return;

    updateAdminTimeSlot(editingSlot.id, {
      label: slotLabelInput.trim(),
      startTime: slotStartTimeInput.trim(),
      endTime: slotEndTimeInput.trim(),
      period: slotPeriodInput,
    });

    setEditingSlot(null);
    showToast(`Time slot ${editingSlot.id} updated! All classes automatically updated.`);
  };

  // Export current day sheet to CSV
  const handleExportCSV = () => {
    const headers = ['Floor', 'Room No', ...timeSlots.slice(0, 4).map(s => s.label), 'BREAK', ...timeSlots.slice(4).map(s => s.label)];
    const rows: string[][] = [];

    allSheetRooms.forEach(room => {
      const rowData = [room.floor, room.roomCode];

      // First 4 slots
      timeSlots.slice(0, 4).forEach(slot => {
        const item = routineCellMap.get(`${norm(room.roomCode)}_${slot.id}`);
        if (item) {
          const sec = item.section ? `(${item.section})` : '';
          rowData.push(`"${item.courseCode} ${item.batch}${sec} ${item.teacherCode || item.teacherName}"`);
        } else {
          rowData.push('""');
        }
      });

      // Break column
      rowData.push('"BREAK"');

      // Remaining slots (slot 5-8)
      timeSlots.slice(4).forEach(slot => {
        const item = routineCellMap.get(`${norm(room.roomCode)}_${slot.id}`);
        if (item) {
          const sec = item.section ? `(${item.section})` : '';
          rowData.push(`"${item.courseCode} ${item.batch}${sec} ${item.teacherCode || item.teacherName}"`);
        } else {
          rowData.push('""');
        }
      });

      rows.push(rowData);
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [`"Class Routine of Summer Semester - 2026 (${selectedDay})"`, headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Class_Routine_Summer_2026_${selectedDay}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy Table HTML to Clipboard
  const handleCopyTable = (tableContainerId: string) => {
    const el = document.getElementById(tableContainerId);
    if (!el) return;
    const range = document.createRange();
    range.selectNode(el);
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        document.execCommand('copy');
        selection.removeAllRanges();
        showToast('Table copied to clipboard! You can paste directly into Excel or Google Sheets.');
      } catch {
        showToast('Unable to copy table.');
      }
    }
  };

  // Download ONLY the printable routine sheet as formatted Excel (.xls)
  const handleDownloadExcelTable = (tableContainerId: string, filename: string) => {
    const el = document.getElementById(tableContainerId);
    if (!el) return;

    // Clone to remove any interactive elements before generating Excel content
    const clone = el.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('button, .no-print').forEach(node => node.remove());

    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Routine</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          body { font-family: Calibri, 'Segoe UI', Arial, sans-serif; margin: 15px; }
          h2 { text-align: center; font-size: 15pt; font-weight: bold; margin: 10px 0 15px 0; }
          table { border-collapse: collapse; width: 100%; border: 1px solid #000; }
          th { border: 1px solid #000; padding: 6px 12px; font-weight: bold; background-color: #f8fafc; font-size: 10.5pt; text-align: left; }
          td { border: 1px solid #000; padding: 6px 12px; font-size: 10pt; vertical-align: middle; }
        </style>
      </head>
      <body>
        ${clone.innerHTML}
      </body>
      </html>
    `;
    const blob = new Blob([excelHtml], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Routine table downloaded as Excel (.xls)');
  };

  // Export Batch Routine to CSV (Matching columns: Day, Course code, course title, Teacher, Time start, Time end, Room)
  const handleExportBatchCSV = (title: string, batchItems: ClassRoutineItem[]) => {
    const headers = ['Day', 'Course code', 'course title', 'Teacher', 'Time start', 'Time end', 'Room'];
    const rows: string[][] = [];

    DAYS.forEach(day => {
      const dayClasses = batchItems.filter(r => r.dayOfWeek.toLowerCase() === day.toLowerCase());
      if (dayClasses.length > 0) {
        dayClasses.forEach(item => {
          rows.push([
            day,
            item.courseCode,
            `"${item.courseTitle.replace(/"/g, '""')}"`,
            `"${item.teacherName} (${item.teacherCode || ''})"`,
            item.startTime,
            item.endTime,
            item.roomCode,
          ]);
        });
      }
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [`"${title}"`, '', headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${title.replace(/[\s-]+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Batch routine downloaded as CSV');
  };

  // Export Teacher Routine to CSV (Matching columns: Day, Course code, course title, Batch & Sec, Time start, Time end, Room)
  const handleExportTeacherCSV = (title: string, teacherItems: ClassRoutineItem[]) => {
    const headers = ['Day', 'Course code', 'course title', 'Batch & Sec', 'Time start', 'Time end', 'Room'];
    const rows: string[][] = [];

    DAYS.forEach(day => {
      const dayClasses = teacherItems.filter(r => r.dayOfWeek.toLowerCase() === day.toLowerCase());
      if (dayClasses.length > 0) {
        dayClasses.forEach(item => {
          rows.push([
            day,
            item.courseCode,
            `"${item.courseTitle.replace(/"/g, '""')}"`,
            `"Batch ${item.batch} (${item.section || ''})"`,
            item.startTime,
            item.endTime,
            item.roomCode,
          ]);
        });
      }
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [`"${title}"`, '', headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${title.replace(/[\s-]+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Teacher routine downloaded as CSV');
  };

  // Routine items for the currently selected Batch view (filtered by batch & optional section/dept)
  const activeBatchRoutines = useMemo(() => {
    const directMatches = routines.filter(r => {
      const matchBatch = r.batch && r.batch.trim() === selectedBatch.trim();
      const matchDept = !selectedBatchDept || selectedBatchDept === 'ALL' || r.deptCode.toUpperCase() === selectedBatchDept.toUpperCase();
      const matchSec = !selectedBatchSection || selectedBatchSection === 'ALL' || r.section.toUpperCase() === selectedBatchSection.toUpperCase();
      return matchBatch && matchDept && matchSec;
    });

    // If exact section has no items, fallback to any section of that batch
    if (directMatches.length === 0) {
      return routines.filter(r => r.batch && r.batch.trim() === selectedBatch.trim());
    }
    return directMatches;
  }, [routines, selectedBatch, selectedBatchDept, selectedBatchSection]);

  // Routine items for the currently selected Teacher view
  const activeTeacherRoutines = useMemo(() => {
    if (!selectedTeacherId) return [];
    return routines.filter(r => {
      const matchCode = r.teacherCode && r.teacherCode.toUpperCase() === selectedTeacherId.toUpperCase();
      const matchName = r.teacherName && r.teacherName.toLowerCase() === selectedTeacherId.toLowerCase();
      return matchCode || matchName;
    });
  }, [routines, selectedTeacherId]);

  // Dedicated Teacher Object & Title for Teacher Routine Sheet (e.g. CSE - teacher - AW)
  const selectedTeacherObj = useMemo(() => {
    if (!selectedTeacherId) return null;
    return (
      campusTeachers.find(
        t =>
          (t.facultyCode && t.facultyCode.toUpperCase() === selectedTeacherId.toUpperCase()) ||
          t.name.toLowerCase() === selectedTeacherId.toLowerCase()
      ) ||
      allTeachersInRoutine.find(
        t =>
          t.code.toUpperCase() === selectedTeacherId.toUpperCase() ||
          t.name.toLowerCase() === selectedTeacherId.toLowerCase()
      )
    );
  }, [campusTeachers, allTeachersInRoutine, selectedTeacherId]);

  const teacherSheetTitle = useMemo(() => {
    const dept = selectedTeacherObj
      ? (selectedTeacherObj as any).department || (selectedTeacherObj as any).dept || 'CSE'
      : 'CSE';
    const code = selectedTeacherObj
      ? (selectedTeacherObj as any).facultyCode || (selectedTeacherObj as any).code || selectedTeacherId
      : selectedTeacherId;
    return `${dept} - teacher - ${code}`;
  }, [selectedTeacherObj, selectedTeacherId]);

  return (
    <div className="space-y-4">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded shadow-lg text-xs font-semibold border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-200 rounded p-4 shadow-sm print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-[#990000] text-white">
              SUMMER 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">Academic Routine Management</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2">
            {activeView === 'master' && 'Master Class Routine Sheet'}
            {activeView === 'batch' && `Batch Routine Schedule • Batch ${selectedBatch}`}
            {activeView === 'teacher' && `Faculty Teaching Routine • ${selectedTeacherId || 'Select Teacher'}`}
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            {activeView === 'master' && 'Full university spreadsheet schedule • Click any box to assign or edit teacher & time'}
            {activeView === 'batch' && 'Weekly classes for this batch across all 7 days with table export'}
            {activeView === 'teacher' && 'Weekly assigned lectures, rooms and batches for faculty with table export'}
          </p>
        </div>

        {/* Action Controls: Batch Routine, Teacher Routine, Add Class */}
        <div className="flex items-center gap-2 flex-wrap">
          {activeView !== 'master' ? (
            <button
              onClick={() => setActiveView('master')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold shadow-sm transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Master Sheet</span>
            </button>
          ) : (
            <>
              {/* Batch Routine Button */}
              <button
                onClick={() => {
                  if (allBatches.length > 0 && !selectedBatch) setSelectedBatch(allBatches[0]);
                  setActiveView('batch');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 rounded text-xs font-bold shadow-xs transition-colors"
                title="View individual batch routine"
              >
                <GraduationCap className="w-4 h-4 text-[#990000]" />
                <span>Batch Routine</span>
              </button>

              {/* Teacher Routine Button */}
              <button
                onClick={() => {
                  if (allTeachersInRoutine.length > 0 && !selectedTeacherId) {
                    setSelectedTeacherId(allTeachersInRoutine[0].code || allTeachersInRoutine[0].name);
                  }
                  setActiveView('teacher');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 rounded text-xs font-bold shadow-xs transition-colors"
                title="View individual faculty routine"
              >
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span>Teacher Routine</span>
              </button>

              {/* Add Class Button */}
              <button
                onClick={handleOpenAddRoutine}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-bold shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Class</span>
              </button>

              {/* Print Button */}
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                title="Print Routine"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Print</span>
              </button>

              {/* Export CSV */}
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                title="Export CSV"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">CSV</span>
              </button>

              {/* Reset Summer 2026 Button */}
              <button
                onClick={handleResetDemoSheet}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                title="Reset Summer 2026 Sheet"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* --- VIEW 1: MASTER SPREADSHEET ROUTINE (Default) --- */}
      {activeView === 'master' && (
        <div className="space-y-3">
          {/* Day Selector Tabs Bar & Highlight Line */}
          <div className="bg-white border border-slate-200 rounded p-3 shadow-sm print:hidden space-y-2.5">
            {/* Line 1: Day Selector Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {DAYS.map(day => {
                const count = routines.filter(r => r.dayOfWeek.toLowerCase() === day.toLowerCase()).length;
                const isActive = selectedDay.toLowerCase() === day.toLowerCase();
                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all shrink-0 ${
                      isActive
                        ? 'bg-[#990000] text-white shadow-sm ring-2 ring-red-200'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 bg-slate-50 border border-slate-200'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{day}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        isActive ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Line 2: Highlight Department Line (Moved to next line as requested) */}
            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 mr-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Highlight Department:</span>
                </span>
                <button
                  onClick={() => setSelectedDeptFilter('ALL')}
                  className={`px-2.5 py-1 rounded text-xs font-bold border transition-colors ${
                    selectedDeptFilter === 'ALL'
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Show All
                </button>
                {['CSE', 'PHARMACY', 'EEE', 'ENG', 'ECO', 'BBA', 'LAW', 'SCIENCE'].map(dept => {
                  const col = DEPARTMENT_COLORS[dept];
                  if (!col) return null;
                  const isSelected = selectedDeptFilter === dept;
                  return (
                    <button
                      key={dept}
                      onClick={() => setSelectedDeptFilter(isSelected ? 'ALL' : dept)}
                      className={`px-2.5 py-1 rounded text-xs font-bold border transition-all flex items-center gap-1.5 ${
                        isSelected ? 'ring-2 ring-slate-900 scale-105 shadow-sm' : 'hover:opacity-90'
                      }`}
                      style={{
                        backgroundColor: col.bg,
                        color: col.text,
                        borderColor: col.border,
                      }}
                    >
                      <span className="w-2 h-2 rounded-full border border-black/30" style={{ backgroundColor: col.bg }} />
                      <span>{dept}</span>
                    </button>
                  );
                })}
              </div>

              {/* Drag / Touch pan hint */}
              <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded border border-slate-200">
                <span>🖱️ Click & drag anywhere with mouse or touch swipe to pan sheet</span>
              </div>
            </div>
          </div>

          {/* Master Spreadsheet Table (Extra Width + 4 Class pore BREAK column + Editable Time Slot Headers) */}
          <div className="bg-white border-2 border-black rounded shadow-sm overflow-hidden print:border-none print:shadow-none">
            {/* Sheet Banner (Matching Screenshot) */}
            <div className="text-center py-2.5 border-b border-black bg-white">
              <div className="text-xs font-bold text-slate-600 uppercase tracking-widest">
                Daily Campus Central Academic Matrix
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-black tracking-tight font-serif">
                Class Routine of Summer Semester - 2026
              </h2>
              <div className="text-xs font-bold text-black mt-0.5">
                Day: <span className="underline decoration-[#990000] underline-offset-2">{selectedDay}</span> • 8 Standard Class Slots + Lunch Break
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
                            onClick={() => handleOpenEditSlot(slot)}
                            className="p-1 rounded hover:bg-slate-300 text-slate-600 opacity-60 group-hover:opacity-100 transition-opacity"
                            title="Click to edit time slot timing (auto-updates across all classes)"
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
                            onClick={() => handleOpenEditSlot(slot)}
                            className="p-1 rounded hover:bg-slate-300 text-slate-600 opacity-60 group-hover:opacity-100 transition-opacity"
                            title="Click to edit time slot timing (auto-updates across all classes)"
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
                                if (hasMovedDuringDrag) return;
                                handleCellClick(room.roomCode, slot.id, routineItem);
                              }}
                              className={`p-1 text-center cursor-pointer relative group transition-all border-r border-black/40 ${
                                !isDeptMatch && routineItem ? 'opacity-30' : ''
                              }`}
                              title={
                                routineItem
                                  ? `${routineItem.courseCode}: ${routineItem.courseTitle}\nTeacher: ${routineItem.teacherName} (${routineItem.teacherCode || ''})\nBatch: ${routineItem.batch} (${routineItem.section})\nClick to Edit`
                                  : `Assign class to ${room.roomCode} at ${slot.label}`
                              }
                            >
                              {routineItem ? (
                                <div
                                  className="w-full h-full min-h-[40px] px-2 py-1 flex flex-col justify-center items-center rounded-sm font-bold text-black border border-black/30 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)] hover:brightness-95 hover:shadow-md transition-all"
                                  style={{
                                    backgroundColor: cellBg,
                                    color: cellTextColor,
                                  }}
                                >
                                  {/* Line 1: Course Code */}
                                  <div className="font-extrabold text-[12px] leading-tight tracking-tight uppercase truncate max-w-[160px]">
                                    {routineItem.courseCode}
                                  </div>

                                  {/* Line 2: Batch (Section) & Teacher Initials/Code */}
                                  <div className="text-[11px] leading-tight font-extrabold tracking-tight mt-0.5 truncate max-w-[160px] flex items-center justify-center gap-1">
                                    <span
                                      onClick={e => {
                                        e.stopPropagation();
                                        setSelectedBatchDept(routineItem.deptCode);
                                        setSelectedBatch(routineItem.batch);
                                        setSelectedBatchSection(routineItem.section || 'A');
                                        setActiveView('batch');
                                      }}
                                      className="hover:underline hover:text-red-900 cursor-pointer"
                                      title={`View Batch ${routineItem.batch} routine`}
                                    >
                                      {routineItem.batch}
                                      {routineItem.section ? `(${routineItem.section})` : ''}
                                    </span>
                                    <span>•</span>
                                    <span
                                      onClick={e => {
                                        e.stopPropagation();
                                        setSelectedTeacherId(routineItem.teacherCode || routineItem.teacherName);
                                        setActiveView('teacher');
                                      }}
                                      className="underline decoration-black/50 hover:text-red-900 cursor-pointer"
                                      title={`View Teacher ${routineItem.teacherName} routine`}
                                    >
                                      {routineItem.teacherCode || routineItem.teacherName}
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <div className="w-full h-full min-h-[40px] flex items-center justify-center text-slate-300 hover:text-slate-600 hover:bg-red-50/50 border border-transparent hover:border-dashed hover:border-red-300 rounded-sm transition-all">
                                  <Plus className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-[#990000]" />
                                </div>
                              )}
                            </td>
                          );
                        })}

                        {/* BREAK COLUMN (Empty with 'BREAK' watermark) */}
                        <td className="p-0 text-center bg-amber-50/40 border-r-2 border-black font-mono font-bold text-[10px] text-amber-800/60 select-none">
                          <span className="tracking-widest">BREAK</span>
                        </td>

                        {/* Remaining Slots (Slot 5-8) */}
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
                                if (hasMovedDuringDrag) return;
                                handleCellClick(room.roomCode, slot.id, routineItem);
                              }}
                              className={`p-1 text-center cursor-pointer relative group transition-all border-r border-black/40 ${
                                !isDeptMatch && routineItem ? 'opacity-30' : ''
                              }`}
                              title={
                                routineItem
                                  ? `${routineItem.courseCode}: ${routineItem.courseTitle}\nTeacher: ${routineItem.teacherName} (${routineItem.teacherCode || ''})\nBatch: ${routineItem.batch} (${routineItem.section})\nClick to Edit`
                                  : `Assign class to ${room.roomCode} at ${slot.label}`
                              }
                            >
                              {routineItem ? (
                                <div
                                  className="w-full h-full min-h-[40px] px-2 py-1 flex flex-col justify-center items-center rounded-sm font-bold text-black border border-black/30 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)] hover:brightness-95 hover:shadow-md transition-all"
                                  style={{
                                    backgroundColor: cellBg,
                                    color: cellTextColor,
                                  }}
                                >
                                  {/* Line 1: Course Code */}
                                  <div className="font-extrabold text-[12px] leading-tight tracking-tight uppercase truncate max-w-[160px]">
                                    {routineItem.courseCode}
                                  </div>

                                  {/* Line 2: Batch (Section) & Teacher Initials/Code */}
                                  <div className="text-[11px] leading-tight font-extrabold tracking-tight mt-0.5 truncate max-w-[160px] flex items-center justify-center gap-1">
                                    <span
                                      onClick={e => {
                                        e.stopPropagation();
                                        setSelectedBatchDept(routineItem.deptCode);
                                        setSelectedBatch(routineItem.batch);
                                        setSelectedBatchSection(routineItem.section || 'A');
                                        setActiveView('batch');
                                      }}
                                      className="hover:underline hover:text-red-900 cursor-pointer"
                                      title={`View Batch ${routineItem.batch} routine`}
                                    >
                                      {routineItem.batch}
                                      {routineItem.section ? `(${routineItem.section})` : ''}
                                    </span>
                                    <span>•</span>
                                    <span
                                      onClick={e => {
                                        e.stopPropagation();
                                        setSelectedTeacherId(routineItem.teacherCode || routineItem.teacherName);
                                        setActiveView('teacher');
                                      }}
                                      className="underline decoration-black/50 hover:text-red-900 cursor-pointer"
                                      title={`View Teacher ${routineItem.teacherName} routine`}
                                    >
                                      {routineItem.teacherCode || routineItem.teacherName}
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <div className="w-full h-full min-h-[40px] flex items-center justify-center text-slate-300 hover:text-slate-600 hover:bg-red-50/50 border border-transparent hover:border-dashed hover:border-red-300 rounded-sm transition-all">
                                  <Plus className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-[#990000]" />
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

            {/* Sheet Footer Info */}
            <div className="p-3 bg-slate-50 border-t border-black text-center text-xs text-slate-700 flex flex-col sm:flex-row items-center justify-between gap-2">
              <span className="font-bold">
                Total Classes on {selectedDay}: <strong className="text-black">{dayRoutines.length} classes</strong> across {allSheetRooms.length} rooms
              </span>
              <span className="text-[11px] text-slate-500">
                Tip: Click any time slot header (e.g. 8:00 am - 9:20 am) to modify timing globally for the entire university routine.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* --- VIEW 2: DEDICATED BATCH ROUTINE VIEW (Matching Screenshot) --- */}
      {activeView === 'batch' && (
        <div className="space-y-4">
          {/* Print Isolation Style: ONLY #printable-routine-sheet is printed / exported */}
          <style>{`
            @media print {
              @page {
                size: landscape;
                margin: 10mm;
              }
              body {
                background: white !important;
                color: black !important;
              }
              body * {
                visibility: hidden !important;
              }
              #printable-routine-sheet, #printable-routine-sheet * {
                visibility: visible !important;
              }
              #printable-routine-sheet {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 12px !important;
                background: white !important;
                box-shadow: none !important;
                border: none !important;
                z-index: 999999 !important;
              }
            }
          `}</style>

          {/* Top Controls Bar (hidden during print) */}
          <div className="bg-white border border-slate-200 rounded p-4 shadow-sm print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              {/* Department */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Department</label>
                <select
                  value={selectedBatchDept}
                  onChange={e => setSelectedBatchDept(e.target.value)}
                  className="px-3 py-1.5 border border-slate-300 rounded text-xs font-bold text-slate-800 bg-white"
                >
                  {campusDepts.map(d => (
                    <option key={d.code} value={d.code}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                  <option value="ALL">All Departments</option>
                </select>
              </div>

              {/* Batch */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Batch</label>
                <input
                  type="text"
                  value={selectedBatch}
                  onChange={e => setSelectedBatch(e.target.value)}
                  placeholder="e.g. 45 or 75"
                  className="w-24 px-3 py-1.5 border border-slate-300 rounded text-xs font-extrabold text-slate-900 bg-white"
                />
              </div>

              {/* Section */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Section</label>
                <select
                  value={selectedBatchSection}
                  onChange={e => setSelectedBatchSection(e.target.value)}
                  className="px-3 py-1.5 border border-slate-300 rounded text-xs font-bold text-slate-800 bg-white"
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                  <option value="D">Section D</option>
                  <option value="ALL">All Sections</option>
                </select>
              </div>

              {/* Quick Batch Presets */}
              <div className="hidden lg:flex items-center gap-1.5 pt-4">
                <span className="text-[10px] text-slate-400 font-bold">Quick:</span>
                {['45', '75', '74', '73', '69'].map(b => (
                  <button
                    key={b}
                    onClick={() => {
                      setSelectedBatch(b);
                      setSelectedBatchSection('A');
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
                      selectedBatch === b
                        ? 'bg-[#990000] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    B-{b}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons: Download Excel (.xls), Print / PDF, CSV, Copy Table */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() =>
                  handleDownloadExcelTable(
                    'printable-routine-sheet',
                    `${selectedBatchDept}_batch_${selectedBatch}_section_${selectedBatchSection}`
                  )
                }
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-bold shadow-xs transition-colors"
                title="Download only this routine sheet as an Excel file (.xls)"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Excel (.xls)</span>
              </button>

              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold shadow-xs transition-colors"
                title="Print or Save as PDF (only this routine table is printed)"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save PDF</span>
              </button>

              <button
                onClick={() =>
                  handleExportBatchCSV(
                    `${selectedBatchDept} - batch -${selectedBatch} section - ${selectedBatchSection}`,
                    activeBatchRoutines
                  )
                }
                className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-800 hover:bg-slate-50 rounded text-xs font-bold transition-colors"
                title="Download CSV"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>

              <button
                onClick={() => handleCopyTable('printable-routine-sheet')}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-800 hover:bg-slate-50 rounded text-xs font-bold transition-colors"
                title="Copy formatted table to clipboard"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Table</span>
              </button>
            </div>
          </div>

          {/* THE PURE ROUTINE SHEET (Exactly matches user screenshot: Title + Table) */}
          <div
            id="printable-routine-sheet"
            className="bg-white border border-slate-400 p-8 shadow-sm overflow-x-auto print:border-none print:p-0 print:shadow-none mx-auto max-w-6xl"
            style={{ minWidth: '850px' }}
          >
            {/* Centered Title (Exact format: CSE - batch -45 section - A) */}
            <div className="text-center mb-5 pt-1">
              <h2 className="text-base sm:text-lg font-bold text-black font-sans tracking-tight">
                {selectedBatchDept} - batch -{selectedBatch} section - {selectedBatchSection}
              </h2>
            </div>

            {/* Table matching user screenshot */}
            <table
              className="w-full border-collapse text-left text-xs text-black font-sans"
              style={{ border: '1px solid #94a3b8' }}
            >
              <thead>
                <tr className="bg-white font-bold text-black">
                  <th className="py-2 px-3 border border-slate-400 w-28 text-left font-bold" style={{ border: '1px solid #94a3b8' }}>Day</th>
                  <th className="py-2 px-3 border border-slate-400 w-36 text-left font-bold" style={{ border: '1px solid #94a3b8' }}>Course code</th>
                  <th className="py-2 px-3 border border-slate-400 font-bold text-left" style={{ border: '1px solid #94a3b8' }}>course title</th>
                  <th className="py-2 px-3 border border-slate-400 w-44 text-left font-bold" style={{ border: '1px solid #94a3b8' }}>Teacher</th>
                  <th className="py-2 px-3 border border-slate-400 w-24 text-left font-bold" style={{ border: '1px solid #94a3b8' }}>Time start</th>
                  <th className="py-2 px-3 border border-slate-400 w-24 text-left font-bold" style={{ border: '1px solid #94a3b8' }}>Time end</th>
                  <th className="py-2 px-3 border border-slate-400 w-24 text-left font-bold" style={{ border: '1px solid #94a3b8' }}>Room</th>
                  <th className="py-2 px-2 border border-slate-400 w-16" style={{ border: '1px solid #94a3b8' }} />
                  <th className="py-2 px-2 border border-slate-400 w-16" style={{ border: '1px solid #94a3b8' }} />
                  <th className="py-2 px-2 border border-slate-400 w-16" style={{ border: '1px solid #94a3b8' }} />
                </tr>
              </thead>
              <tbody>
                {DAYS.map(day => {
                  const dayClasses = activeBatchRoutines.filter(
                    r => r.dayOfWeek.toLowerCase() === day.toLowerCase()
                  );
                  // Render 5 rows per day matching reference image
                  const rowCount = Math.max(5, dayClasses.length);
                  const rowIndices = Array.from({ length: rowCount }, (_, i) => i);

                  return (
                    <React.Fragment key={day}>
                      {rowIndices.map(rowIdx => {
                        const item = dayClasses[rowIdx];
                        return (
                          <tr key={`${day}_${rowIdx}`} className="h-8 hover:bg-slate-50/50">
                            {rowIdx === 0 && (
                              <td
                                rowSpan={rowCount}
                                className="py-2 px-3 border border-slate-400 font-normal text-black text-left align-middle bg-white"
                                style={{ verticalAlign: 'middle', border: '1px solid #94a3b8' }}
                              >
                                {day}
                              </td>
                            )}
                            <td className="py-1 px-3 border border-slate-400 font-sans" style={{ border: '1px solid #94a3b8' }}>
                              {item ? item.courseCode : ''}
                            </td>
                            <td className="py-1 px-3 border border-slate-400 font-sans" style={{ border: '1px solid #94a3b8' }}>
                              {item ? item.courseTitle : ''}
                            </td>
                            <td className="py-1 px-3 border border-slate-400 font-sans" style={{ border: '1px solid #94a3b8' }}>
                              {item ? `${item.teacherName} ${item.teacherCode ? `(${item.teacherCode})` : ''}` : ''}
                            </td>
                            <td className="py-1 px-3 border border-slate-400 font-sans text-center" style={{ border: '1px solid #94a3b8' }}>
                              {item ? item.startTime : ''}
                            </td>
                            <td className="py-1 px-3 border border-slate-400 font-sans text-center" style={{ border: '1px solid #94a3b8' }}>
                              {item ? item.endTime : ''}
                            </td>
                            <td className="py-1 px-3 border border-slate-400 font-sans text-center" style={{ border: '1px solid #94a3b8' }}>
                              {item ? item.roomCode : ''}
                            </td>
                            <td className="py-1 px-2 border border-slate-400" style={{ border: '1px solid #94a3b8' }} />
                            <td className="py-1 px-2 border border-slate-400" style={{ border: '1px solid #94a3b8' }} />
                            <td className="py-1 px-2 border border-slate-400" style={{ border: '1px solid #94a3b8' }} />
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- VIEW 3: DEDICATED TEACHER ROUTINE VIEW (Matching Screenshot) --- */}
      {activeView === 'teacher' && (
        <div className="space-y-4">
          {/* Print Isolation Style */}
          <style>{`
            @media print {
              @page {
                size: landscape;
                margin: 10mm;
              }
              body {
                background: white !important;
                color: black !important;
              }
              body * {
                visibility: hidden !important;
              }
              #printable-routine-sheet, #printable-routine-sheet * {
                visibility: visible !important;
              }
              #printable-routine-sheet {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 12px !important;
                background: white !important;
                box-shadow: none !important;
                border: none !important;
                z-index: 999999 !important;
              }
            }
          `}</style>

          {/* Top Controls Bar (hidden during print) */}
          <div className="bg-white border border-slate-200 rounded p-4 shadow-sm print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <label className="font-bold text-xs text-slate-700 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span>Select Faculty Member:</span>
              </label>
              <select
                value={selectedTeacherId}
                onChange={e => setSelectedTeacherId(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded font-bold text-xs text-slate-900 bg-white"
              >
                {allTeachersInRoutine.map(t => (
                  <option key={t.id} value={t.code || t.name}>
                    {t.name} {t.code ? `(${t.code})` : ''} - {t.dept}
                  </option>
                ))}
              </select>

              {/* Quick Teacher Presets */}
              <div className="hidden lg:flex items-center gap-1.5">
                <span className="text-[10px] text-slate-400 font-bold">Quick:</span>
                {['AW', 'MH', 'ARK', 'AS', 'IHS'].map(tc => (
                  <button
                    key={tc}
                    onClick={() => setSelectedTeacherId(tc)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
                      selectedTeacherId.toUpperCase() === tc
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {tc}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons: Download Excel (.xls), Print / PDF, CSV, Copy Table */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() =>
                  handleDownloadExcelTable(
                    'printable-routine-sheet',
                    `Teacher_Routine_${selectedTeacherId.replace(/[\s-]+/g, '_')}`
                  )
                }
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-bold shadow-xs transition-colors"
                title="Download only this routine sheet as an Excel file (.xls)"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Excel (.xls)</span>
              </button>

              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold shadow-xs transition-colors"
                title="Print or Save as PDF (only this routine table is printed)"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save PDF</span>
              </button>

              <button
                onClick={() =>
                  handleExportTeacherCSV(
                    teacherSheetTitle,
                    activeTeacherRoutines
                  )
                }
                className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-800 hover:bg-slate-50 rounded text-xs font-bold transition-colors"
                title="Download CSV"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>

              <button
                onClick={() => handleCopyTable('printable-routine-sheet')}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-800 hover:bg-slate-50 rounded text-xs font-bold transition-colors"
                title="Copy table to clipboard"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Table</span>
              </button>
            </div>
          </div>

          {/* THE PURE ROUTINE SHEET (Matches user photo, ONLY this part is printed / downloaded!) */}
          <div
            id="printable-routine-sheet"
            className="bg-white border border-slate-400 p-8 shadow-sm overflow-x-auto print:border-none print:p-0 print:shadow-none mx-auto max-w-6xl"
            style={{ minWidth: '850px' }}
          >
            {/* Centered Title (Exact format: CSE - teacher - AW) */}
            <div className="text-center mb-5 pt-1">
              <h2 className="text-base sm:text-lg font-bold text-black font-sans tracking-tight">
                {teacherSheetTitle}
              </h2>
            </div>

            {/* Table matching user screenshot */}
            <table
              className="w-full border-collapse text-left text-xs text-black font-sans"
              style={{ border: '1px solid #94a3b8' }}
            >
              <thead>
                <tr className="bg-white font-bold text-black">
                  <th className="py-2 px-3 border border-slate-400 w-28 text-left font-bold" style={{ border: '1px solid #94a3b8' }}>Day</th>
                  <th className="py-2 px-3 border border-slate-400 w-36 text-left font-bold" style={{ border: '1px solid #94a3b8' }}>Course code</th>
                  <th className="py-2 px-3 border border-slate-400 font-bold text-left" style={{ border: '1px solid #94a3b8' }}>course title</th>
                  <th className="py-2 px-3 border border-slate-400 w-44 text-left font-bold" style={{ border: '1px solid #94a3b8' }}>Batch & Sec</th>
                  <th className="py-2 px-3 border border-slate-400 w-24 text-left font-bold" style={{ border: '1px solid #94a3b8' }}>Time start</th>
                  <th className="py-2 px-3 border border-slate-400 w-24 text-left font-bold" style={{ border: '1px solid #94a3b8' }}>Time end</th>
                  <th className="py-2 px-3 border border-slate-400 w-24 text-left font-bold" style={{ border: '1px solid #94a3b8' }}>Room</th>
                  <th className="py-2 px-2 border border-slate-400 w-16" style={{ border: '1px solid #94a3b8' }} />
                  <th className="py-2 px-2 border border-slate-400 w-16" style={{ border: '1px solid #94a3b8' }} />
                  <th className="py-2 px-2 border border-slate-400 w-16" style={{ border: '1px solid #94a3b8' }} />
                </tr>
              </thead>
              <tbody>
                {DAYS.map(day => {
                  const dayClasses = activeTeacherRoutines.filter(
                    r => r.dayOfWeek.toLowerCase() === day.toLowerCase()
                  );
                  // Render 5 rows per day matching reference image
                  const rowCount = Math.max(5, dayClasses.length);
                  const rowIndices = Array.from({ length: rowCount }, (_, i) => i);

                  return (
                    <React.Fragment key={day}>
                      {rowIndices.map(rowIdx => {
                        const item = dayClasses[rowIdx];
                        return (
                          <tr key={`${day}_${rowIdx}`} className="h-8 hover:bg-slate-50/50">
                            {rowIdx === 0 && (
                              <td
                                rowSpan={rowCount}
                                className="py-2 px-3 border border-slate-400 font-normal text-black text-left align-middle bg-white"
                                style={{ verticalAlign: 'middle', border: '1px solid #94a3b8' }}
                              >
                                {day}
                              </td>
                            )}
                            <td className="py-1 px-3 border border-slate-400 font-sans" style={{ border: '1px solid #94a3b8' }}>
                              {item ? item.courseCode : ''}
                            </td>
                            <td className="py-1 px-3 border border-slate-400 font-sans" style={{ border: '1px solid #94a3b8' }}>
                              {item ? item.courseTitle : ''}
                            </td>
                            <td className="py-1 px-3 border border-slate-400 font-sans" style={{ border: '1px solid #94a3b8' }}>
                              {item ? `Batch ${item.batch} ${item.section ? `(${item.section})` : ''}` : ''}
                            </td>
                            <td className="py-1 px-3 border border-slate-400 font-sans text-center" style={{ border: '1px solid #94a3b8' }}>
                              {item ? item.startTime : ''}
                            </td>
                            <td className="py-1 px-3 border border-slate-400 font-sans text-center" style={{ border: '1px solid #94a3b8' }}>
                              {item ? item.endTime : ''}
                            </td>
                            <td className="py-1 px-3 border border-slate-400 font-sans text-center" style={{ border: '1px solid #94a3b8' }}>
                              {item ? item.roomCode : ''}
                            </td>
                            <td className="py-1 px-2 border border-slate-400" style={{ border: '1px solid #94a3b8' }} />
                            <td className="py-1 px-2 border border-slate-400" style={{ border: '1px solid #94a3b8' }} />
                            <td className="py-1 px-2 border border-slate-400" style={{ border: '1px solid #94a3b8' }} />
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- CELL CLICK MODAL / POPUP (Fast Room Locking + Searchable Teacher Picker) --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border border-slate-300 rounded-lg max-w-xl w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#990000] text-white uppercase">
                    {editingItem ? 'Edit Routine Slot' : 'Assign Routine Slot'}
                  </span>
                  <span className="text-xs font-bold text-slate-500">{formDayOfWeek}</span>
                </div>
                <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  Set Teacher, Batch, Dept & Time
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Room is locked from clicked cell (with optional Change Room toggle) */}
            <div className="mt-3.5 p-3 rounded bg-slate-100 border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DoorOpen className="w-4 h-4 text-[#990000]" />
                <span className="text-xs font-bold text-slate-700">Allocated Room:</span>
                <span className="px-2.5 py-1 bg-white border border-slate-300 rounded text-xs font-extrabold text-slate-900">
                  {formRoomCode}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsRoomChangeOpen(!isRoomChangeOpen)}
                className="text-xs font-bold text-[#990000] hover:underline"
              >
                {isRoomChangeOpen ? 'Keep Room' : 'Change Room'}
              </button>
            </div>

            {/* Expandable Room Selector if user chooses to change */}
            {isRoomChangeOpen && (
              <div className="p-3 bg-red-50/50 border border-red-200 rounded text-xs space-y-1">
                <label className="block font-bold text-slate-800">Select Different Room:</label>
                <select
                  value={formRoomCode}
                  onChange={e => setFormRoomCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 focus:outline-none focus:border-[#990000] bg-white"
                >
                  <optgroup label="Level-1 Rooms">
                    {allSheetRooms
                      .filter(r => r.floor === 'Level-1')
                      .map(r => (
                        <option key={r.roomCode} value={r.roomCode}>
                          {r.roomCode}
                        </option>
                      ))}
                  </optgroup>
                  <optgroup label="Level-2 Rooms">
                    {allSheetRooms
                      .filter(r => r.floor === 'Level-2')
                      .map(r => (
                        <option key={r.roomCode} value={r.roomCode}>
                          {r.roomCode}
                        </option>
                      ))}
                  </optgroup>
                  <optgroup label="Level-3 Rooms">
                    {allSheetRooms
                      .filter(r => r.floor === 'Level-3')
                      .map(r => (
                        <option key={r.roomCode} value={r.roomCode}>
                          {r.roomCode}
                        </option>
                      ))}
                  </optgroup>
                </select>
              </div>
            )}

            {/* Conflict Warnings */}
            {(conflictWarnings.teacherConflict || conflictWarnings.roomConflict) && (
              <div className="mt-3 p-3 rounded bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-amber-800">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Routine Schedule Conflict Alert</span>
                </div>
                {conflictWarnings.teacherConflict && (
                  <p className="ml-5 text-[11px] font-medium leading-relaxed">
                    • {conflictWarnings.teacherConflict}
                  </p>
                )}
                {conflictWarnings.roomConflict && (
                  <p className="ml-5 text-[11px] font-medium leading-relaxed">
                    • {conflictWarnings.roomConflict}
                  </p>
                )}
              </div>
            )}

            <form onSubmit={handleSubmitRoutine} className="mt-4 space-y-4 text-xs">
              {/* 1. TEACHER SELECTION WITH SEARCH */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-slate-900 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-[#990000]" />
                    <span>Select Teacher / Faculty Member *</span>
                  </label>
                  <span className="text-[10px] text-slate-500">Live searchable</span>
                </div>

                <div className="relative">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={teacherSearchQuery || formTeacherName}
                        onChange={e => {
                          setTeacherSearchQuery(e.target.value);
                          setFormTeacherName(e.target.value);
                          setIsTeacherDropdownOpen(true);
                        }}
                        onFocus={() => setIsTeacherDropdownOpen(true)}
                        placeholder="Search teacher by name or initials (e.g. AW, MH, ARK, IHS, PSC)..."
                        className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-semibold focus:outline-none focus:border-[#990000] bg-white"
                      />
                    </div>

                    <div className="w-24">
                      <input
                        type="text"
                        value={formTeacherCode}
                        onChange={e => setFormTeacherCode(e.target.value.toUpperCase())}
                        placeholder="Code (AW)"
                        className="w-full px-2.5 py-2 border border-slate-300 rounded text-xs font-extrabold text-center uppercase tracking-wider focus:outline-none focus:border-[#990000] bg-white"
                        title="Teacher Initials displayed in routine box"
                      />
                    </div>
                  </div>

                  {/* Dropdown */}
                  {isTeacherDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-300 rounded shadow-xl z-50 max-h-48 overflow-y-auto divide-y divide-slate-100">
                      {filteredTeachersForModal.length > 0 ? (
                        filteredTeachersForModal.map(t => {
                          const initials = (t.name.replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Engr\.)\s*/i, '').match(/\b(\w)/g) || []).join('').toUpperCase();
                          return (
                            <button
                              type="button"
                              key={t.id}
                              onClick={() => handleSelectTeacher(t)}
                              className="w-full text-left px-3 py-2 hover:bg-red-50/70 transition-colors flex items-center justify-between group"
                            >
                              <div>
                                <div className="font-bold text-slate-900 group-hover:text-[#990000] flex items-center gap-1.5">
                                  <span>{t.name}</span>
                                  <span className="px-1.5 py-0.2 rounded bg-slate-200 text-slate-800 text-[10px] font-mono font-bold">
                                    {initials || t.facultyCode}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {t.designation} • {t.department}
                                </div>
                              </div>
                              <span className="text-[10px] font-bold text-[#990000] opacity-0 group-hover:opacity-100 transition-opacity">
                                Select
                              </span>
                            </button>
                          );
                        })
                      ) : (
                        <div className="p-3 text-center text-slate-500 text-xs">
                          No registered faculty matching &quot;{teacherSearchQuery}&quot;. You can use custom name and initials!
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* 2. TIME SLOT & DAY SETTINGS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Time Slot *</span>
                  </label>
                  <select
                    value={formSlotId}
                    onChange={e => setFormSlotId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 focus:outline-none focus:border-[#990000] bg-white"
                  >
                    {timeSlots.map(slot => (
                      <option key={slot.id} value={slot.id}>
                        {slot.label} ({slot.period})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Day of Week</span>
                  </label>
                  <select
                    value={formDayOfWeek}
                    onChange={e => setFormDayOfWeek(e.target.value as ClassRoutineItem['dayOfWeek'])}
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 focus:outline-none focus:border-[#990000] bg-white"
                  >
                    {DAYS.map(day => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 3. DEPARTMENT, BATCH & SECTION */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Department *</label>
                  <select
                    value={formDeptCode}
                    onChange={e => {
                      const newDept = e.target.value;
                      setFormDeptCode(newDept);
                      if (DEPARTMENT_COLORS[newDept]) {
                        setFormColorTag(DEPARTMENT_COLORS[newDept].bg);
                      }
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 focus:outline-none focus:border-[#990000] bg-white"
                  >
                    {campusDepts.map(d => (
                      <option key={d.code} value={d.code}>
                        {d.code} - {d.name}
                      </option>
                    ))}
                    <option value="PHARMACY">PHARMACY - Pharmacy</option>
                    <option value="ENG">ENG - English</option>
                    <option value="ECO">ECO - Economics</option>
                    <option value="SOC">SOC - Sociology</option>
                    <option value="LAW">LAW - Law & Justice</option>
                    <option value="SCIENCE">SCIENCE - Basic Sciences</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Batch *</label>
                  <input
                    type="text"
                    required
                    value={formBatch}
                    onChange={e => setFormBatch(e.target.value)}
                    placeholder="e.g. 75 or 42th"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-semibold text-slate-900 focus:outline-none focus:border-[#990000] bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Section</label>
                  <input
                    type="text"
                    value={formSection}
                    onChange={e => setFormSection(e.target.value.toUpperCase())}
                    placeholder="e.g. A or 60B"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-semibold text-slate-900 focus:outline-none focus:border-[#990000] bg-white uppercase"
                  />
                </div>
              </div>

              {/* 4. COURSE DETAILS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Course Code *</label>
                  <input
                    type="text"
                    required
                    value={formCourseCode}
                    onChange={e => setFormCourseCode(e.target.value.toUpperCase())}
                    placeholder="e.g. CSE-1204"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-mono font-bold text-slate-900 uppercase focus:outline-none focus:border-[#990000] bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Course Title</label>
                  <input
                    type="text"
                    value={formCourseTitle}
                    onChange={e => setFormCourseTitle(e.target.value)}
                    placeholder="e.g. Structured Programming Language"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-medium text-slate-900 focus:outline-none focus:border-[#990000] bg-white"
                  />
                </div>
              </div>

              {/* 5. COLOR PREVIEW & LIVE BOX MOCKUP */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Box Display Color:</span>
                  <div className="flex items-center gap-1.5">
                    {['#00E676', '#FF7043', '#D4E157', '#FB8C00', '#81D4FA', '#FFFFFF'].map(c => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setFormColorTag(c)}
                        className={`w-6 h-6 rounded-full border-2 transition-all ${
                          formColorTag === c ? 'border-slate-900 scale-110 shadow-sm' : 'border-black/20'
                        }`}
                        style={{ backgroundColor: c }}
                        title={c}
                      />
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-medium">Sheet Preview:</span>
                  <div
                    className="px-4 py-1.5 rounded text-center border border-black/40 shadow-sm"
                    style={{ backgroundColor: formColorTag, color: '#000000' }}
                  >
                    <div className="font-extrabold text-[12px] leading-tight">
                      {formCourseCode || 'CSE-XXXX'}
                    </div>
                    <div className="font-extrabold text-[10px] leading-tight">
                      {formBatch || '75'}
                      {formSection ? `(${formSection})` : ''} {formTeacherCode || 'AW'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200 gap-2">
                {editingItem ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteRoutine(editingItem.id)}
                    className="px-3.5 py-2 border border-red-200 text-red-700 hover:bg-red-50 rounded text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear Cell</span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-slate-300 rounded text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>{editingItem ? 'Update Routine Box' : 'Set Routine Box'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- TIME SLOT EDITING MODAL (Edit once, auto-updates for everyone!) --- */}
      {editingSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border border-slate-300 rounded-lg max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#990000]" />
                <h3 className="text-base font-extrabold text-slate-900">
                  Edit Time Slot Timing ({editingSlot.id})
                </h3>
              </div>
              <button
                onClick={() => setEditingSlot(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 mt-2">
              Editing this time slot will <strong>automatically update all classes and rows</strong> in the routine sheet!
            </p>

            <form onSubmit={handleSaveSlot} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Slot Header Label *</label>
                <input
                  type="text"
                  required
                  value={slotLabelInput}
                  onChange={e => setSlotLabelInput(e.target.value)}
                  placeholder="e.g. 8:00 am - 9:20 am"
                  className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 focus:outline-none focus:border-[#990000]"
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
                  className="w-full px-3 py-2 border border-slate-300 rounded font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
                >
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingSlot(null)}
                  className="px-4 py-2 border border-slate-300 rounded text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-bold shadow-sm"
                >
                  Save Time Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentralAdminClassRoutinePage;
