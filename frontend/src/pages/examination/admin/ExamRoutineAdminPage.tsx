import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Layers,
  Pencil,
  Printer,
  Sparkles,
  X,
} from 'lucide-react';
import {
  useGetDepartmentsQuery,
  useGetRoomsQuery,
  useGetAllBatchesQuery,
  useGetAllCoursesQuery,
} from '../../../features/infrastructure/infrastructureApi';
import { useGetTeachersQuery } from '../../../features/identity/identityApi';
import {
  useGetExamRoutinesQuery,
  useUpsertExamRoutineSlotMutation,
  useDeleteExamRoutineSlotMutation,
} from '../../../features/examination/examRoutineApi';
import { getAdminRooms, getAdminTeachers, getAdminCourses, getDepartmentBatches } from '../../../features/admin/adminEntityStore';
import excelExamData from '../../../features/admin/excelExamData.json';

import {
  ActiveCellEdit,
  BatchSectionInfo,
  CellEditableField,
  DateSheetMeta,
  DAYS,
  ExamRoutineSlotItem,
  formatDayMonth,
  formatFullCleanDate,
  getDayOfWeekFromDate,
} from './types';
import { ExamSheetHeader } from './components/ExamSheetHeader';
import { ExamDateTabs } from './components/ExamDateTabs';
import { ExamDeleteConfirmModal } from './components/ExamDeleteConfirmModal';
import { ExamCellPopover } from './components/ExamCellPopover';
import { ExamShiftTable } from './components/ExamShiftTable';
import { ExamTimePickerModal } from './components/ExamTimePickerModal';

export const ExamRoutineAdminPage: React.FC = () => {
  const { deptmentshort, deptCode } = useParams<{ deptmentshort?: string; deptCode?: string }>();
  const initialDept = (deptmentshort || deptCode || 'CSE').toUpperCase();

  // Primary Routine Data (Normalized)
  const [exams, setExams] = useState<ExamRoutineSlotItem[]>(() => {
    return (excelExamData as any[]).map((item) => ({
      ...item,
      departmentCode: item.departmentCode || item.deptCode || 'CSE',
    })) as unknown as ExamRoutineSlotItem[];
  });

  const [selectedDept, setSelectedDept] = useState<string>(initialDept);

  // Sync selectedDept when URL parameter changes (e.g. /deptment/bba/exam-routine)
  useEffect(() => {
    const nextDept = (deptmentshort || deptCode || '').toUpperCase();
    if (nextDept && nextDept !== selectedDept) {
      setSelectedDept(nextDept);
    }
  }, [deptmentshort, deptCode, selectedDept]);
  const [sessionType, setSessionType] = useState<'Midterm' | 'Final'>('Midterm');
  const [selectedTerm, setSelectedTerm] = useState<string>('Fall 2026');
  const [selectedDayTab, setSelectedDayTab] = useState<string>('Day 11');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Custom Exam Title
  const [customExamTitle, setCustomExamTitle] = useState<string>(() => {
    try {
      return localStorage.getItem('dailycampus_admin_exam_title') || 'Mid Term Exam Routine, Fall 2026';
    } catch {
      return 'Mid Term Exam Routine, Fall 2026';
    }
  });
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  // Dynamic Clean Date Sheets
  const [customDateSheets, setCustomDateSheets] = useState<{ dayNumber: string; date: string; dayOfWeek: string }[]>(() => {
    try {
      const saved = localStorage.getItem('dailycampus_admin_custom_sheets');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modal State for New Date Sheet
  const [isAddDateModalOpen, setIsAddDateModalOpen] = useState(false);
  const [newDateVal, setNewDateVal] = useState('');
  const [newDayNumVal, setNewDayNumVal] = useState('');

  // Modal State for New Section (Shift)
  const [isAddSectionModalOpen, setIsAddSectionModalOpen] = useState(false);
  const [newSectionProgram, setNewSectionProgram] = useState('Day Program');
  const [newSectionTimeSlot, setNewSectionTimeSlot] = useState('10:00 AM - 11:30 AM');
  const [isSectionClockOpen, setIsSectionClockOpen] = useState(false);

  // Delete Confirmation Modal State
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    dayNumber: string;
    dateStr: string;
    slotsCount: number;
  }>({
    isOpen: false,
    dayNumber: '',
    dateStr: '',
    slotsCount: 0,
  });

  // Active Field Popover for Focused Editing
  const [activeCellEdit, setActiveCellEdit] = useState<ActiveCellEdit | null>(null);

  // ── BACKEND REAL DATA HOOKS ────────────────────────────────────────────
  const { data: apiData } = useGetExamRoutinesQuery();
  const { data: apiDepts } = useGetDepartmentsQuery();
  const { data: apiRooms } = useGetRoomsQuery();
  const { data: apiBatches } = useGetAllBatchesQuery();
  const { data: apiCourses } = useGetAllCoursesQuery();
  const { data: apiTeachers } = useGetTeachersQuery();

  const [upsertSlotApi] = useUpsertExamRoutineSlotMutation();
  const [deleteSlotApi] = useDeleteExamRoutineSlotMutation();

  // 10 Real Departments from Backend & Store
  const campusDepts: { code: string; name: string }[] = useMemo(() => {
    const list = Array.isArray(apiDepts) ? apiDepts : (apiDepts as any)?.departments || [];
    if (list.length > 0) {
      return list.map((d: any) => ({
        code: (d.shortCode || d.code || 'CSE').toUpperCase(),
        name: d.name || 'Department',
      }));
    }
    return [
      { code: 'CSE', name: 'Department of Computer Science & Engineering' },
      { code: 'EEE', name: 'Department of Electrical & Electronic Engineering' },
      { code: 'BBA', name: 'Department of Business Administration' },
      { code: 'CE', name: 'Department of Civil Engineering' },
      { code: 'TE', name: 'Department of Textile Engineering' },
      { code: 'ARCH', name: 'Department of Architecture' },
      { code: 'ENG', name: 'Department of English' },
      { code: 'LAW', name: 'Department of Law' },
      { code: 'PHARM', name: 'Department of Pharmacy' },
      { code: 'MATH', name: 'Department of Mathematics' },
    ];
  }, [apiDepts]);

  // Real Rooms from Backend & Store
  const allUniversityRooms = useMemo(() => {
    const rList = Array.isArray(apiRooms) ? apiRooms : (apiRooms as any)?.rooms || [];
    const map = new Map<string, { code: string; title: string; building?: string; capacity?: number }>();
    
    // 1. Backend DB Rooms (from /infrastructure/rooms)
    rList.forEach((r: any) => {
      const code = r.roomNumber || r.roomCode || r.code || r.name;
      if (code) {
        map.set(String(code).trim(), {
          code: String(code).trim(),
          title: r.title || r.name || String(code).trim(),
          building: r.building || r.buildingName || 'Main Academic Building',
          capacity: r.capacity || 40,
        });
      }
    });

    // 2. Department entity store rooms
    getAdminRooms().forEach((r) => {
      const code = r.roomCode || (r as any).roomNumber;
      if (code && !map.has(String(code).trim())) {
        map.set(String(code).trim(), {
          code: String(code).trim(),
          title: r.title,
          building: r.building || 'Main Campus',
          capacity: r.capacity,
        });
      }
    });

    // 3. Existing Excel exam rooms (e.g. 1004, 1009, 1010, B Hall Room-1, B Hall Room-2)
    (excelExamData as any[]).forEach((item: any) => {
      if (item.roomCode) {
        item.roomCode.split(',').forEach((singleRoom: string) => {
          const trimmed = singleRoom.trim();
          if (trimmed && !map.has(trimmed)) {
            map.set(trimmed, {
              code: trimmed,
              title: trimmed,
              building: 'Campus Exam Hall',
              capacity: 45,
            });
          }
        });
      }
    });

    // Sort: CSE & common exam rooms first, then numeric
    return Array.from(map.values()).sort((a, b) => {
      const aIsCse = a.code.toLowerCase().includes('cse') || ['1009', '1010', '1004', '1005', 'b hall'].some(k => a.code.toLowerCase().includes(k)) ? 1 : 0;
      const bIsCse = b.code.toLowerCase().includes('cse') || ['1009', '1010', '1004', '1005', 'b hall'].some(k => b.code.toLowerCase().includes(k)) ? 1 : 0;
      if (aIsCse !== bIsCse) return bIsCse - aIsCse;
      return a.code.localeCompare(b.code, undefined, { numeric: true });
    });
  }, [apiRooms]);

  // Real Batches & their Sections from Backend DB & Store
  const allBatchesWithSections = useMemo<BatchSectionInfo[]>(() => {
    const map = new Map<string, BatchSectionInfo>();

    // 1. Backend API batches (from /infrastructure/batches)
    const bList = Array.isArray(apiBatches) ? apiBatches : (apiBatches as any)?.batches || [];
    bList.forEach((b: any) => {
      const deptShort = b.departmentId?.shortCode || b.deptCode || '';
      const deptMatch = !deptShort || deptShort.toUpperCase() === selectedDept.toUpperCase();
      if (deptMatch) {
        const rawCode = String(b.batchCode || b.batchName || '').trim();
        const cleanNum = rawCode.replace(/^(batch|cse|bba|eee|ce|eng)\s*-?/i, '').trim();
        const batchKey = cleanNum || rawCode;
        if (batchKey) {
          const secs = Array.isArray(b.sections) && b.sections.length > 0 ? b.sections : ['A'];
          const existing = map.get(batchKey);
          map.set(batchKey, {
            batchNumber: batchKey,
            batchName: b.batchName || `Batch ${batchKey}`,
            sections: existing ? Array.from(new Set([...existing.sections, ...secs])) : secs,
            studentCount: b.studentCount || existing?.studentCount,
          });
        }
      }
    });

    // 2. Department entity store batches
    try {
      getDepartmentBatches(selectedDept).forEach((b) => {
        const batchKey = String(b.batchNumber).trim();
        if (batchKey) {
          const secs = Array.isArray(b.sections) && b.sections.length > 0 ? b.sections : ['A'];
          const existing = map.get(batchKey);
          map.set(batchKey, {
            batchNumber: batchKey,
            batchName: `Batch ${batchKey}`,
            sections: existing ? Array.from(new Set([...existing.sections, ...secs])) : secs,
            studentCount: b.studentCount || existing?.studentCount,
          });
        }
      });
    } catch {}

    // 3. Existing exams in routine & Excel seed data
    exams.forEach((e) => {
      const d = (e.departmentCode || (e as any).deptCode || 'CSE').toUpperCase();
      if (d === selectedDept && e.batch) {
        const batchKey = String(e.batch).trim();
        const sec = (e.section || 'A').trim().toUpperCase();
        const existing = map.get(batchKey);
        if (existing) {
          if (!existing.sections.includes(sec)) existing.sections.push(sec);
        } else {
          map.set(batchKey, {
            batchNumber: batchKey,
            batchName: `Batch ${batchKey}`,
            sections: [sec, 'B'],
          });
        }
      }
    });

    // 4. Default university batches if none found
    if (map.size === 0) {
      ['76', '75', '74', '73', '72', '71', '70', '69', '68', '67', '66', '65', '60', '58', '57', '56'].forEach((b) => {
        map.set(b, {
          batchNumber: b,
          batchName: `Batch ${b}`,
          sections: ['A', 'B'],
        });
      });
    }

    // Sort batches numerically descending
    return Array.from(map.values()).sort((a, b) => {
      const numA = parseInt(a.batchNumber, 10);
      const numB = parseInt(b.batchNumber, 10);
      if (!isNaN(numA) && !isNaN(numB)) return numB - numA;
      return a.batchNumber.localeCompare(b.batchNumber);
    });
  }, [apiBatches, selectedDept, exams]);

  // Batch numbers list for quick matching
  const availableBatches = useMemo(() => {
    return allBatchesWithSections.map((b) => b.batchNumber);
  }, [allBatchesWithSections]);

  // Real University Courses from Backend & Store
  const allUniversityCourses = useMemo(() => {
    const cList = Array.isArray(apiCourses) ? apiCourses : (apiCourses as any)?.courses || [];
    const map = new Map<string, { code: string; title: string; deptCode?: string; batch?: string }>();
    cList.forEach((c: any) => {
      if (c.code) {
        map.set(c.code.toUpperCase(), {
          code: c.code.toUpperCase(),
          title: c.title || c.code,
          deptCode: c.deptCode || c.departmentId?.shortCode || 'CSE',
        });
      }
    });
    (excelExamData as any[]).forEach((item: any) => {
      if (item.courseCode && !map.has(item.courseCode.toUpperCase())) {
        map.set(item.courseCode.toUpperCase(), {
          code: item.courseCode.toUpperCase(),
          title: item.courseTitle || item.courseCode,
          deptCode: item.deptCode || item.departmentCode || 'CSE',
          batch: String(item.batch || ''),
        });
      }
    });
    getAdminCourses().forEach((c) => {
      const code = c.courseCode;
      if (code && !map.has(code.toUpperCase())) {
        map.set(code.toUpperCase(), {
          code: code.toUpperCase(),
          title: c.title,
          deptCode: c.deptCode || 'CSE',
        });
      }
    });
    return Array.from(map.values());
  }, [apiCourses]);

  // Real Teachers from Backend & Store
  const allUniversityTeachers = useMemo(() => {
    const tList = Array.isArray(apiTeachers) ? apiTeachers : (apiTeachers as any)?.teachers || [];
    const map = new Map<string, { id: string; name: string; facultyCode?: string; designation?: string; dept?: string }>();
    tList.forEach((t: any) => {
      const name = t.name || t.userId?.name || t.fullName;
      if (name) {
        map.set(name.trim(), {
          id: t._id || t.id || name,
          name: name.trim(),
          facultyCode: t.facultyCode || t.initials || '',
          designation: t.designation || 'Faculty',
          dept: t.deptCode || t.department || 'CSE',
        });
      }
    });
    getAdminTeachers().forEach((t) => {
      if (t.name && !map.has(t.name.trim())) {
        map.set(t.name.trim(), {
          id: t.id,
          name: t.name.trim(),
          facultyCode: t.facultyCode,
          designation: t.designation,
          dept: t.deptCode,
        });
      }
    });
    return Array.from(map.values());
  }, [apiTeachers]);

  // Load Real Data from API or Excel
  useEffect(() => {
    if (apiData?.exams && apiData.exams.length > 0) {
      const normalized = apiData.exams.map((item) => ({
        ...item,
        departmentCode: item.departmentCode || (item as any).deptCode || 'CSE',
      }));
      setExams(normalized);
    } else {
      const normalized = (excelExamData as any[]).map((item) => ({
        ...item,
        departmentCode: item.departmentCode || item.deptCode || 'CSE',
      }));
      setExams(normalized as unknown as ExamRoutineSlotItem[]);
    }
  }, [apiData]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Distinct Days for Tab Navigation
  const dayGroups: DateSheetMeta[] = useMemo(() => {
    const map = new Map<string, DateSheetMeta>();

    exams.forEach((e) => {
      const dept = (e.departmentCode || (e as any).deptCode || 'CSE').toUpperCase();
      const targetDept = (selectedDept || 'CSE').toUpperCase();
      const matchDept = selectedDept === 'ALL' || dept === targetDept;
      const matchSession = (e.sessionType || 'Midterm').toLowerCase() === (sessionType || 'Midterm').toLowerCase();
      if (!matchDept || !matchSession) return;

      const key = e.dayNumber || e.examDateStr || e.examDate || 'General';
      if (!map.has(key)) {
        map.set(key, {
          dayNumber: e.dayNumber || 'Day',
          date: e.examDateStr || e.examDate || '',
          dayOfWeek: e.dayOfWeek || 'Saturday',
          items: [],
        });
      }
      map.get(key)!.items.push(e);
    });

    customDateSheets.forEach((cd) => {
      if (!map.has(cd.dayNumber)) {
        map.set(cd.dayNumber, {
          dayNumber: cd.dayNumber,
          date: cd.date,
          dayOfWeek: cd.dayOfWeek || 'Saturday',
          items: [],
        });
      }
    });

    return Array.from(map.values()).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  }, [exams, selectedDept, sessionType, customDateSheets]);

  // Set default active tab
  useEffect(() => {
    if (dayGroups.length > 0 && !dayGroups.some((d) => d.dayNumber === selectedDayTab)) {
      setSelectedDayTab(dayGroups[0].dayNumber);
    }
  }, [dayGroups, selectedDayTab]);

  // Active sheet data
  const currentSheet = dayGroups.find((d) => d.dayNumber === selectedDayTab) || dayGroups[0];

  // Group slots for the current sheet side-by-side / vertically
  const slotsGrouped = useMemo(() => {
    if (!currentSheet) return [];
    const map = new Map<string, { timeSlot: string; program: string; items: ExamRoutineSlotItem[] }>();

    currentSheet.items.forEach((slot) => {
      const key = (slot.timeSlot || 'General Time').trim();
      if (!map.has(key)) {
        map.set(key, {
          timeSlot: slot.timeSlot || 'General Time',
          program: slot.programType || 'Day Program',
          items: [],
        });
      }
      map.get(key)!.items.push(slot);
    });

    return Array.from(map.values()).sort((a, b) => (a.timeSlot || '').localeCompare(b.timeSlot || ''));
  }, [currentSheet]);

  // ── FIELD-LEVEL EDIT TRIGGER ──────────────────────────────────────────
  const handleCellClick = (slot: ExamRoutineSlotItem, field: CellEditableField) => {
    setActiveCellEdit({
      slotId: slot.id || (slot as any)._id,
      field,
      timeSlot: slot.timeSlot,
      currentValue: (slot as any)[field],
      slot,
    });
  };

  // ── UPDATE SPECIFIC FIELD ON A SLOT (Instant Save) ────────────────────
  const handleUpdateSlotField = async (slotId: string, updates: Partial<ExamRoutineSlotItem>) => {
    const target = exams.find((s) => (s.id || (s as any)._id) === slotId);
    if (!target) return;

    const updatedSlot = { ...target, ...updates };

    setExams((prev) =>
      prev.map((s) => ((s.id || (s as any)._id) === slotId ? updatedSlot : s))
    );

    try {
      await upsertSlotApi(updatedSlot).unwrap();
    } catch (err) {
      console.error('Failed to persist slot update:', err);
    }
    showToast('Cell updated');
  };

  // ── ROW INCREASE (Add Row to this Shift, RED, NO + SIGN) ─────────────
  const handleAddRow = async (timeSlot: string, program: string) => {
    const newSlot: ExamRoutineSlotItem = {
      id: `slot_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      examTitle: customExamTitle,
      departmentCode: selectedDept,
      institution: 'BU',
      term: selectedTerm,
      sessionType,
      examType: sessionType === 'Final' ? 'FINAL' : 'MIDTERM',
      academicSystem: 'Trimester',
      dayNumber: currentSheet?.dayNumber || selectedDayTab,
      examDate: currentSheet?.date || '2026-11-07',
      examDateStr: currentSheet?.date || '2026-11-07',
      dayOfWeek: currentSheet?.dayOfWeek || 'Saturday',
      programType: program || 'Day Program',
      timeSlot,
      courseCode: '',
      courseTitle: '',
      batch: '',
      section: '',
      roomCode: '',
      invigilator: '',
      coInvigilators: '',
      studentCount: 0,
      colorTag: '#00c000',
      status: 'PUBLISHED',
    };

    setExams((prev) => [...prev, newSlot]);

    try {
      await upsertSlotApi(newSlot).unwrap();
    } catch { }

    showToast('Clean row added');
  };

  // ── CREATE NEW SECTION (Shift Table) ─────────────────────────────────
  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionTimeSlot.trim()) {
      alert('Please enter a valid time slot');
      return;
    }

    const newSlot: ExamRoutineSlotItem = {
      id: `slot_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      examTitle: customExamTitle,
      departmentCode: selectedDept,
      institution: 'BU',
      term: selectedTerm,
      sessionType,
      examType: sessionType === 'Final' ? 'FINAL' : 'MIDTERM',
      academicSystem: 'Trimester',
      dayNumber: currentSheet?.dayNumber || selectedDayTab,
      examDate: currentSheet?.date || '2026-11-07',
      examDateStr: currentSheet?.date || '2026-11-07',
      dayOfWeek: currentSheet?.dayOfWeek || 'Saturday',
      programType: newSectionProgram || 'Day Program',
      timeSlot: newSectionTimeSlot.trim(),
      courseCode: '',
      courseTitle: '',
      batch: '',
      section: '',
      roomCode: '',
      invigilator: '',
      coInvigilators: '',
      studentCount: 0,
      colorTag: '#00c000',
      status: 'PUBLISHED',
    };

    setExams((prev) => [...prev, newSlot]);

    try {
      await upsertSlotApi(newSlot).unwrap();
    } catch { }

    setIsAddSectionModalOpen(false);
    showToast(`New section added: ${newSectionTimeSlot}`);
  };

  // ── UPDATE SHIFT HEADER (Change Time or Program) ──────────────────────
  const handleUpdateShiftHeader = async (oldTimeSlot: string, newTimeSlot: string, newProgram: string) => {
    const dayNum = currentSheet?.dayNumber || selectedDayTab;
    const slotsToUpdate: ExamRoutineSlotItem[] = [];

    const updated = exams.map((s) => {
      if (s.timeSlot === oldTimeSlot && s.dayNumber === dayNum) {
        const u = { ...s, timeSlot: newTimeSlot, programType: newProgram };
        slotsToUpdate.push(u);
        return u;
      }
      return s;
    });

    setExams(updated);

    // Persist all updated slots to DB
    for (const slot of slotsToUpdate) {
      try {
        await upsertSlotApi(slot).unwrap();
      } catch (err) {
        console.error('Failed to update shift slot in DB:', err);
      }
    }

    showToast(`Section updated to ${newTimeSlot}`);
  };

  // ── UPDATE SHEET DATE & DAY OF WEEK ───────────────────────────────────
  const handleUpdateSheetDate = async (newDateStr: string, newDayOfWeek: string) => {
    const dayNum = currentSheet?.dayNumber || selectedDayTab;
    const slotsToUpdate: ExamRoutineSlotItem[] = [];

    const updated = exams.map((s) => {
      if (s.dayNumber === dayNum) {
        const u = { ...s, examDateStr: newDateStr, examDate: newDateStr, dayOfWeek: newDayOfWeek };
        slotsToUpdate.push(u);
        return u;
      }
      return s;
    });

    setExams(updated);

    const updatedSheets = customDateSheets.map((cs) => {
      if (cs.dayNumber === dayNum) {
        return { ...cs, date: newDateStr, dayOfWeek: newDayOfWeek };
      }
      return cs;
    });
    setCustomDateSheets(updatedSheets);
    try {
      localStorage.setItem('dailycampus_admin_custom_sheets', JSON.stringify(updatedSheets));
    } catch { }

    // Persist all date changes to DB slots so students & public see updated date
    for (const slot of slotsToUpdate) {
      try {
        await upsertSlotApi(slot).unwrap();
      } catch (err) {
        console.error('Failed to update sheet date in DB:', err);
      }
    }

    showToast(`Date updated to ${newDateStr} (${newDayOfWeek})`);
  };

  // ── ROW DELETION ──────────────────────────────────────────────────────
  const handleDeleteRow = async (slotId: string) => {
    setExams((prev) => prev.filter((s) => (s.id || (s as any)._id) !== slotId));
    try {
      await deleteSlotApi(slotId).unwrap();
    } catch { }
    showToast('Row removed');
  };

  // ── COLUMN ROW MERGING (ANY COLUMN: roomCode, courseCode, invigilator, batch) ──
  const handleMergeCells = async (
    timeSlot: string,
    column: 'roomCode' | 'courseCode' | 'invigilator' | 'batch',
    slotIds: string[]
  ) => {
    if (slotIds.length < 2) return;

    const firstSlot = exams.find((s) => (s.id || (s as any)._id) === slotIds[0]);
    if (!firstSlot) return;

    const valueToMerge = (firstSlot as any)[column] || '';
    const slotsToUpdate: ExamRoutineSlotItem[] = [];

    setExams((prev) => {
      return prev.map((s) => {
        const sid = s.id || (s as any)._id;
        if (slotIds.includes(sid)) {
          const u = { ...s, [column]: valueToMerge };
          slotsToUpdate.push(u);
          return u;
        }
        return s;
      });
    });

    // Persist merged slots to DB
    for (const slot of slotsToUpdate) {
      try {
        await upsertSlotApi(slot).unwrap();
      } catch (err) {
        console.error('Failed to persist merged cell in DB:', err);
      }
    }

    showToast(`Merged ${slotIds.length} rows in ${column}`);
  };

  const handleUnmergeCells = async (
    timeSlot: string,
    column: 'roomCode' | 'courseCode' | 'invigilator' | 'batch',
    slotIds: string[]
  ) => {
    const slotsToUpdate: ExamRoutineSlotItem[] = [];

    setExams((prev) => {
      return prev.map((s, idx) => {
        const sid = s.id || (s as any)._id;
        if (slotIds.includes(sid)) {
          const u = { ...s, [column]: idx === 0 ? (s as any)[column] : '' };
          slotsToUpdate.push(u);
          return u;
        }
        return s;
      });
    });

    // Persist unmerged slots to DB
    for (const slot of slotsToUpdate) {
      try {
        await upsertSlotApi(slot).unwrap();
      } catch (err) {
        console.error('Failed to persist unmerged cell in DB:', err);
      }
    }

    showToast('Unmerged rows');
  };

  // ── CONFIRM DATE SHEET DELETION ───────────────────────────────────────
  const handleRequestDeleteSheet = (dayNumber: string, dateStr: string, count: number) => {
    setDeleteModalState({
      isOpen: true,
      dayNumber,
      dateStr,
      slotsCount: count,
    });
  };

  const handleConfirmDeleteSheet = () => {
    const { dayNumber, dateStr } = deleteModalState;

    const remainingExams = exams.filter(
      (e) => (e.dayNumber || e.examDateStr || e.examDate) !== dayNumber && (e.examDateStr || e.examDate) !== dateStr
    );
    setExams(remainingExams);

    const updatedCustom = customDateSheets.filter((cd) => cd.dayNumber !== dayNumber && cd.date !== dateStr);
    setCustomDateSheets(updatedCustom);
    try {
      localStorage.setItem('dailycampus_admin_custom_sheets', JSON.stringify(updatedCustom));
    } catch { }

    const remainingDays = dayGroups.filter((d) => d.dayNumber !== dayNumber && d.date !== dateStr);
    if (remainingDays.length > 0) {
      setSelectedDayTab(remainingDays[0].dayNumber);
    }

    setDeleteModalState({ isOpen: false, dayNumber: '', dateStr: '', slotsCount: 0 });
    const cleanFormatted = formatFullCleanDate(dateStr) || dateStr;
    showToast(`${cleanFormatted} sheet deleted successfully.`);
  };

  // ── CREATE CLEAN DATE SHEET ───────────────────────────────────────────
  const handleCreateCleanDateSheet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDateVal) {
      alert('Please enter a valid date');
      return;
    }

    const dow = getDayOfWeekFromDate(newDateVal) || 'Saturday';
    const cleanFormatted = formatFullCleanDate(newDateVal) || newDateVal;
    const dayNum = newDateVal.trim();
    const newSheet = { dayNumber: dayNum, date: newDateVal.trim(), dayOfWeek: dow };
    const updated = [...customDateSheets.filter((s) => s.date !== newDateVal.trim()), newSheet];
    setCustomDateSheets(updated);
    try {
      localStorage.setItem('dailycampus_admin_custom_sheets', JSON.stringify(updated));
    } catch { }

    setIsAddDateModalOpen(false);
    setSelectedDayTab(dayNum);
    showToast(`Clean Sheet created for ${cleanFormatted} (${dow})`);
  };

  return (
    <div className="space-y-4 font-sans text-slate-900 pb-20">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-xl text-xs font-semibold border border-slate-700 animate-in fade-in flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── TOP CONTROL BAR (Hidden during Print) ───────────────────────── */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3.5 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Department Short-Form Selector (All 10 Real Departments from Backend DB) */}
              <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-1">
                <Building2 className="w-3.5 h-3.5 text-slate-600" />
                <span className="text-xs font-bold text-slate-700">Dept:</span>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="bg-transparent text-xs font-black text-slate-900 border-none focus:outline-none cursor-pointer"
                >
                  {campusDepts.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.code}
                    </option>
                  ))}
                </select>
              </div>

              {/* Add Section Quick Button */}
              <button
                type="button"
                onClick={() => setIsAddSectionModalOpen(true)}
                className="px-3 py-1 rounded-lg bg-[#8E040D] hover:bg-[#72030a] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                Add Section
              </button>
            </div>

            {/* Editable Title */}
            <div className="flex items-center gap-2 mt-1.5">
              {isEditingTitle ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={customExamTitle}
                    onChange={(e) => setCustomExamTitle(e.target.value)}
                    className="px-2.5 py-1 text-sm font-bold border border-slate-300 rounded focus:border-[#8E040D] focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      setIsEditingTitle(false);
                      try {
                        localStorage.setItem('dailycampus_admin_exam_title', customExamTitle);
                      } catch { }
                    }}
                    className="p-1 rounded bg-[#8E040D] text-white cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <h1 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                  <span>{customExamTitle}</span>
                  <button
                    onClick={() => setIsEditingTitle(true)}
                    className="text-slate-400 hover:text-slate-700 p-0.5 rounded cursor-pointer"
                    title="Edit exam title"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </h1>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Midterm vs Final */}
            <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setSessionType('Midterm')}
                className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${sessionType === 'Midterm' ? 'bg-[#8E040D] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                Mid Term
              </button>
              <button
                type="button"
                onClick={() => setSessionType('Final')}
                className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${sessionType === 'Final' ? 'bg-[#8E040D] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                Final Term
              </button>
            </div>

            {/* Print Sheet */}
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Sheet</span>
            </button>
          </div>
        </div>

        {/* ── DATE TABS (Clean minimal date pills) ── */}
        <ExamDateTabs
          dayGroups={dayGroups}
          selectedDayTab={selectedDayTab}
          onSelectDayTab={setSelectedDayTab}
          onRequestDeleteSheet={handleRequestDeleteSheet}
          onOpenAddDateModal={() => {
            setNewDateVal('');
            setIsAddDateModalOpen(true);
          }}
        />
      </div>

      {/* ── THE SIGNATURE SPREADSHEET (Full width, modern web design) ── */}
      <div className="bg-white border border-gray-300 rounded-xl shadow-xs overflow-x-auto print:border-none print:shadow-none print:m-0 print:p-0 print:overflow-visible" style={{ minWidth: '980px' }}>
        {/* Print Styles for landscape official university timetable */}
        <style>{`
          @media print {
            @page {
              size: landscape;
              margin: 8mm;
            }
            body {
              background: white !important;
              color: black !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            aside, nav, header, footer, .sidebar, .no-print {
              display: none !important;
            }
            table {
              border-collapse: collapse !important;
              width: 100% !important;
            }
          }
        `}</style>
        {/* Header: Exactly 2 rows with editable Date and Day */}
        <ExamSheetHeader
          customExamTitle={customExamTitle}
          deptShortCode={selectedDept}
          currentSheet={currentSheet}
          onUpdateSheetDate={handleUpdateSheetDate}
        />

        {/* Shift Grid: Full Width Vertically Stacked with Native rowSpan on ANY Column */}
        <ExamShiftTable
          slotsGrouped={slotsGrouped}
          onCellClick={handleCellClick}
          onAddRow={handleAddRow}
          onDeleteRow={handleDeleteRow}
          onMergeCells={handleMergeCells}
          onUnmergeCells={handleUnmergeCells}
          onUpdateShiftHeader={handleUpdateShiftHeader}
          onOpenAddSectionModal={() => setIsAddSectionModalOpen(true)}
        />
      </div>

      {/* ── FIELD-SPECIFIC CELL POPOVER ──────────────────────────────────── */}
      <ExamCellPopover
        activeEdit={activeCellEdit}
        onClose={() => setActiveCellEdit(null)}
        onUpdateSlotField={handleUpdateSlotField}
        allRooms={allUniversityRooms}
        allTeachers={allUniversityTeachers}
        allCourses={allUniversityCourses}
        availableBatches={availableBatches}
        batchesWithSections={allBatchesWithSections}
        deptCode={selectedDept}
      />

      {/* ── CONFIRM DATE SHEET DELETION POPUP ─────────────────────────────── */}
      <ExamDeleteConfirmModal
        isOpen={deleteModalState.isOpen}
        targetTitle={formatFullCleanDate(deleteModalState.dateStr) || deleteModalState.dateStr}
        slotsCount={deleteModalState.slotsCount}
        onConfirm={handleConfirmDeleteSheet}
        onCancel={() => setDeleteModalState({ isOpen: false, dayNumber: '', dateStr: '', slotsCount: 0 })}
      />

      {/* ── MODAL: ADD SECTION (NEW TABLE SECTION) ───────────────────────── */}
      {isAddSectionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border border-gray-300 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-200">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#8E040D]" />
                <span>Add Section</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddSectionModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSection} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Shift / Program Name *</label>
                <select
                  value={newSectionProgram}
                  onChange={(e) => setNewSectionProgram(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold text-gray-900 bg-white focus:outline-none focus:border-[#8E040D]"
                >
                  <option value="Day Program">Day Program</option>
                  <option value="Evening Program">Evening Program</option>
                  <option value="Friday Special Program">Friday Special Program</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Time Slot *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newSectionTimeSlot}
                    onChange={(e) => setNewSectionTimeSlot(e.target.value)}
                    placeholder="e.g. 10:00 AM - 11:30 AM"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg font-bold font-mono text-gray-900 bg-white focus:outline-none focus:border-[#8E040D]"
                  />
                  <button
                    type="button"
                    onClick={() => setIsSectionClockOpen(true)}
                    className="px-3.5 py-2 bg-[#8E040D] hover:bg-[#72030a] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
                    title="Open Time Picker"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Picker</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsAddSectionModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg border border-gray-300 text-gray-700 font-bold hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#8E040D] hover:bg-[#72030a] text-white font-bold shadow-xs cursor-pointer"
                >
                  Create Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: ADD DATE SHEET ───────────────────────────────────────── */}
      {isAddDateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border border-slate-300 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#8E040D]" />
                <span>Add Date Sheet</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddDateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCleanDateSheet} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Exam Date *</label>
                <input
                  type="date"
                  required
                  value={newDateVal}
                  onChange={(e) => setNewDateVal(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold font-mono text-slate-900 bg-white"
                  autoFocus
                />
                {newDateVal && (
                  <p className="mt-1.5 text-[11px] font-bold text-[#8E040D] flex items-center gap-1.5">
                    <span>Day of Week:</span>
                    <span className="px-2 py-0.5 bg-red-50 border border-red-200 rounded font-black text-xs">
                      {getDayOfWeekFromDate(newDateVal)}
                    </span>
                    <span className="text-slate-400 font-normal">(Auto calculated)</span>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddDateModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#8E040D] hover:bg-[#72030a] text-white font-bold shadow-xs cursor-pointer"
                >
                  Create Sheet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ── CLOCK TIME PICKER MODAL FOR NEW SECTION ────────────────────── */}
      <ExamTimePickerModal
        isOpen={isSectionClockOpen}
        currentTimeSlot={newSectionTimeSlot}
        onSave={(newSlot) => {
          setNewSectionTimeSlot(newSlot);
          setIsSectionClockOpen(false);
        }}
        onClose={() => setIsSectionClockOpen(false)}
      />
    </div>
  );
};

export default ExamRoutineAdminPage;
