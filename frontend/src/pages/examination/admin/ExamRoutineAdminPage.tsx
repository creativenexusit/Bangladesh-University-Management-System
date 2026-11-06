import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams } from 'react-router-dom';
import {
  Calendar,
  Clock,
  DoorOpen,
  UserCheck,
  Plus,
  Trash2,
  Edit3,
  X,
  Search,
  Check,
  Save,
  Printer,
  Sparkles,
  Building2,
  CheckCircle2,
  Layers,
  Pencil,
  AlertTriangle,
  RotateCcw,
  BookOpen,
  Users,
} from 'lucide-react';
import {
  getAdminRooms,
  getAdminDepartments,
  getAdminTeachers,
  getAdminCourses,
} from '../../../features/admin/adminEntityStore';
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
  useSeedExcelExamRoutinesMutation,
  ExamRoutineSlotItem,
} from '../../../features/examination/examRoutineApi';
import excelExamData from '../../../features/admin/excelExamData.json';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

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

/** Clean Day/Month formatter (e.g. 28/10 or 07/11) */
export const formatDayMonth = (dateStr: string) => {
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
  const [sessionType, setSessionType] = useState<'Midterm' | 'Final'>('Midterm');
  const [selectedTerm, setSelectedTerm] = useState<string>('Fall 2026');
  const [searchQuery, setSearchQuery] = useState('');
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

  // Modal State for Slot Add / Edit
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<ExamRoutineSlotItem | null>(null);

  // Slot Form State
  const [formDeptCode, setFormDeptCode] = useState(initialDept);
  const [formInstitution, setFormInstitution] = useState('BU');
  const [formDayNumber, setFormDayNumber] = useState('Day 11');
  const [formExamDate, setFormExamDate] = useState('2026-11-07');
  const [formProgramType, setFormProgramType] = useState('Day Program');
  const [formTimeSlot, setFormTimeSlot] = useState('10:00 AM - 11:30 AM');
  const [formCourseCode, setFormCourseCode] = useState('CSE-1104');
  const [formCourseTitle, setFormCourseTitle] = useState('Discrete Mathematics');
  const [formBatch, setFormBatch] = useState('76');
  const [formSection, setFormSection] = useState('A');
  const [formRoomCode, setFormRoomCode] = useState('1009, 1010');
  const [formInvigilator, setFormInvigilator] = useState('Md. Nazrul Islam');
  const [formCoInvigilators, setFormCoInvigilators] = useState('Misbahuddin Hasib');
  const [formStudentCount, setFormStudentCount] = useState<number>(40);
  const [formColorTag, setFormColorTag] = useState<string>('#00c000');

  // Course Switch Mode in Modal: 'batch' vs 'all'
  const [courseSearchMode, setCourseSearchMode] = useState<'batch' | 'all'>('batch');
  const [courseSearchQuery, setCourseSearchQuery] = useState('');

  // Room search inside modal
  const [roomSearchQuery, setRoomSearchQuery] = useState('');
  const [isRoomDropdownOpen, setIsRoomDropdownOpen] = useState(false);

  // Teacher Search inside modal
  const [teacherSearch, setTeacherSearch] = useState('');
  const [isTeacherDropdownOpen, setIsTeacherDropdownOpen] = useState(false);
  const [coInvigilatorSearch, setCoInvigilatorSearch] = useState('');
  const [isCoTeacherDropdownOpen, setIsCoTeacherDropdownOpen] = useState(false);

  // ── BACKEND REAL DATA QUERIES ──────────────────────────────────────────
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
    // Real BU Departments List (10 Departments)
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
    rList.forEach((r: any) => {
      const code = r.roomCode || r.code || r.name;
      if (code) {
        map.set(code.trim(), {
          code: code.trim(),
          title: r.title || r.name || code.trim(),
          building: r.building || 'Main Campus',
          capacity: r.capacity || 40,
        });
      }
    });
    getAdminRooms().forEach((r) => {
      if (r.roomCode && !map.has(r.roomCode.trim())) {
        map.set(r.roomCode.trim(), {
          code: r.roomCode.trim(),
          title: r.title,
          building: r.building,
          capacity: r.capacity,
        });
      }
    });
    return Array.from(map.values());
  }, [apiRooms]);

  // Real Batches Available for Selected Department
  const availableBatches = useMemo(() => {
    const batchSet = new Set<string>();
    const bList = Array.isArray(apiBatches) ? apiBatches : (apiBatches as any)?.batches || [];
    bList.forEach((b: any) => {
      const deptMatch =
        !b.departmentId ||
        String(b.departmentId).toUpperCase().includes(formDeptCode) ||
        String(b.deptCode || '').toUpperCase() === formDeptCode;
      if (deptMatch && b.batchCode) batchSet.add(String(b.batchCode));
      if (deptMatch && b.batchName) batchSet.add(String(b.batchName).replace(/\D/g, '') || b.batchName);
    });
    exams.forEach((e) => {
      const d = (e.departmentCode || (e as any).deptCode || 'CSE').toUpperCase();
      if (d === formDeptCode && e.batch) batchSet.add(String(e.batch));
    });
    if (batchSet.size === 0) {
      ['76', '75', '74', '73', '72', '71', '70', '69', '68', '67'].forEach((b) => batchSet.add(b));
    }
    return Array.from(batchSet).sort((a, b) => {
      const numA = parseInt(a, 10);
      const numB = parseInt(b, 10);
      if (!isNaN(numA) && !isNaN(numB)) return numB - numA;
      return a.localeCompare(b);
    });
  }, [apiBatches, formDeptCode, exams]);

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

  // Courses specific to selected Dept and Batch
  const batchRelevantCourses = useMemo(() => {
    return allUniversityCourses.filter((c) => {
      const matchDept = !c.deptCode || c.deptCode.toUpperCase() === formDeptCode.toUpperCase();
      const matchBatch = !c.batch || c.batch === formBatch;
      return matchDept && matchBatch;
    });
  }, [allUniversityCourses, formDeptCode, formBatch]);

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
  const dayGroups = useMemo(() => {
    const map = new Map<string, { dayNumber: string; date: string; dayOfWeek: string; items: ExamRoutineSlotItem[] }>();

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

  // Group slots for the current sheet side-by-side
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

  // Compute Room Row Spans to merge consecutive cells with identical room
  const computeRoomSpans = (items: ExamRoutineSlotItem[]) => {
    const spans: { span: number; isHidden: boolean }[] = items.map(() => ({ span: 1, isHidden: false }));
    let i = 0;
    while (i < items.length) {
      const currentRoom = (items[i].roomCode || '').trim().toLowerCase();
      let count = 1;
      let j = i + 1;
      while (j < items.length && (items[j].roomCode || '').trim().toLowerCase() === currentRoom) {
        count++;
        j++;
      }
      if (count > 1) {
        spans[i].span = count;
        for (let k = i + 1; k < j; k++) {
          spans[k].isHidden = true;
        }
      }
      i = j;
    }
    return spans;
  };

  // Open modal to add slot
  const handleOpenAddSlot = (prefillTime?: string, prefillProgram?: string) => {
    setEditingSlot(null);
    setFormDeptCode(selectedDept);
    setFormInstitution('BU');
    setFormDayNumber(currentSheet?.dayNumber || 'Day 01');
    setFormExamDate(currentSheet?.date || '2026-11-07');
    setFormProgramType(prefillProgram || 'Day Program');
    setFormTimeSlot(prefillTime || '10:00 AM - 11:30 AM');
    setFormCourseCode('');
    setFormCourseTitle('');
    setFormBatch(availableBatches[0] || '72');
    setFormSection('A');
    setFormRoomCode(allUniversityRooms[0]?.code || '1009, 1010');
    setFormInvigilator('');
    setFormCoInvigilators('');
    setFormStudentCount(35);
    setFormColorTag('#00c000');
    setCourseSearchMode('batch');
    setCourseSearchQuery('');
    setRoomSearchQuery('');
    setTeacherSearch('');
    setCoInvigilatorSearch('');
    setIsSlotModalOpen(true);
  };

  // Open modal to edit existing slot
  const handleOpenEditSlot = (slot: ExamRoutineSlotItem) => {
    setEditingSlot(slot);
    setFormDeptCode(slot.departmentCode || (slot as any).deptCode || selectedDept);
    setFormInstitution(slot.institution || 'BU');
    setFormDayNumber(slot.dayNumber);
    setFormExamDate(slot.examDateStr || slot.examDate);
    setFormProgramType(slot.programType);
    setFormTimeSlot(slot.timeSlot);
    setFormCourseCode(slot.courseCode);
    setFormCourseTitle(slot.courseTitle);
    setFormBatch(slot.batch);
    setFormSection(slot.section || 'A');
    setFormRoomCode(slot.roomCode);
    setFormInvigilator(slot.invigilator);
    setFormCoInvigilators(slot.coInvigilators || '');
    setFormStudentCount(slot.studentCount || 35);
    setFormColorTag(slot.colorTag || '#00c000');
    setCourseSearchMode('batch');
    setCourseSearchQuery('');
    setRoomSearchQuery('');
    setTeacherSearch('');
    setCoInvigilatorSearch('');
    setIsSlotModalOpen(true);
  };

  // Handle Save Slot
  const handleSaveSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCourseCode.trim() || !formInvigilator.trim()) {
      alert('Please fill out course code and chief invigilator');
      return;
    }

    let dow = currentSheet?.dayOfWeek || 'Saturday';
    try {
      const d = new Date(formExamDate);
      if (!isNaN(d.getTime())) {
        dow = DAYS[d.getDay()];
      }
    } catch {}

    const payload: ExamRoutineSlotItem = {
      ...(editingSlot?.id ? { id: editingSlot.id } : {}),
      ...(editingSlot?._id ? { _id: editingSlot._id } : {}),
      examTitle: customExamTitle,
      departmentCode: formDeptCode,
      institution: formInstitution,
      term: selectedTerm,
      sessionType: sessionType,
      examType: sessionType === 'Final' ? 'FINAL' : 'MIDTERM',
      academicSystem: 'Trimester',
      dayNumber: formDayNumber,
      examDate: formExamDate,
      examDateStr: formExamDate,
      dayOfWeek: dow,
      programType: formProgramType,
      timeSlot: formTimeSlot,
      courseCode: formCourseCode.trim().toUpperCase(),
      courseTitle: formCourseTitle.trim() || formCourseCode.trim().toUpperCase(),
      batch: formBatch.trim(),
      section: formSection.trim() || 'A',
      roomCode: formRoomCode.trim(),
      invigilator: formInvigilator.trim(),
      coInvigilators: formCoInvigilators.trim(),
      studentCount: Number(formStudentCount) || 35,
      colorTag: formColorTag,
      status: 'PUBLISHED',
    };

    setExams((prev) => {
      const existingIdx = prev.findIndex((p) => (p.id || p._id) === (editingSlot?.id || editingSlot?._id));
      if (existingIdx !== -1) {
        const copy = [...prev];
        copy[existingIdx] = payload;
        return copy;
      }
      return [...prev, { ...payload, id: `slot_${Date.now()}` }];
    });

    try {
      await upsertSlotApi(payload).unwrap();
    } catch {}

    setIsSlotModalOpen(false);
    showToast(editingSlot ? 'Exam slot updated' : 'Exam slot scheduled');
  };

  // Handle Delete Slot
  const handleDeleteSlot = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this exam slot?')) return;
    setExams((prev) => prev.filter((p) => (p.id || p._id) !== id));
    try {
      await deleteSlotApi(id).unwrap();
    } catch {}
    setIsSlotModalOpen(false);
    showToast('Exam slot removed');
  };

  // Handle Delete Entire Date Sheet
  const handleDeleteDateSheet = (dayNumber: string, dateStr: string) => {
    const daySlotsCount = exams.filter(
      (e) => (e.dayNumber || e.examDateStr || e.examDate) === dayNumber || (e.examDateStr || e.examDate) === dateStr
    ).length;

    if (
      !window.confirm(
        `Are you sure you want to delete ${dayNumber} (${formatDayMonth(dateStr)}) sheet?\nThis will remove all ${daySlotsCount} scheduled exam slots for this day.`
      )
    ) {
      return;
    }

    const remainingExams = exams.filter(
      (e) => (e.dayNumber || e.examDateStr || e.examDate) !== dayNumber && (e.examDateStr || e.examDate) !== dateStr
    );
    setExams(remainingExams);

    const updatedCustom = customDateSheets.filter((cd) => cd.dayNumber !== dayNumber && cd.date !== dateStr);
    setCustomDateSheets(updatedCustom);
    try {
      localStorage.setItem('dailycampus_admin_custom_sheets', JSON.stringify(updatedCustom));
    } catch {}

    const remainingDays = dayGroups.filter((d) => d.dayNumber !== dayNumber && d.date !== dateStr);
    if (remainingDays.length > 0) {
      setSelectedDayTab(remainingDays[0].dayNumber);
    }

    showToast(`${dayNumber} sheet deleted.`);
  };

  // Create clean date sheet
  const handleCreateCleanDateSheet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDateVal) {
      alert('Please enter a valid date');
      return;
    }

    let dow = 'Saturday';
    try {
      const d = new Date(newDateVal);
      if (!isNaN(d.getTime())) {
        dow = DAYS[d.getDay()];
      }
    } catch {}

    const dayNum = newDayNumVal.trim() || `Day ${String(dayGroups.length + 1).padStart(2, '0')}`;
    const newSheet = { dayNumber: dayNum, date: newDateVal.trim(), dayOfWeek: dow };
    const updated = [...customDateSheets.filter((s) => s.dayNumber !== dayNum), newSheet];
    setCustomDateSheets(updated);
    try {
      localStorage.setItem('dailycampus_admin_custom_sheets', JSON.stringify(updated));
    } catch {}

    setIsAddDateModalOpen(false);
    setSelectedDayTab(dayNum);
    showToast(`Clean Sheet created for ${dayNum} (${formatDayMonth(newDateVal)})`);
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

      {/* ── TOP CONTROL BAR ────────────────────────────────────────────── */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#8E040D] text-white uppercase tracking-wider">
                Exam Management
              </span>

              {/* Department Dropdown (All 10 Real Departments from Backend DB) */}
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5">
                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-[11px] font-bold text-slate-500">Dept:</span>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="bg-transparent text-xs font-bold text-slate-900 border-none focus:outline-none cursor-pointer"
                >
                  {campusDepts.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>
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
                      } catch {}
                    }}
                    className="p-1 rounded bg-emerald-600 text-white"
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
                className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                  sessionType === 'Midterm' ? 'bg-[#8E040D] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Mid Term
              </button>
              <button
                type="button"
                onClick={() => setSessionType('Final')}
                className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                  sessionType === 'Final' ? 'bg-[#8E040D] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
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

            {/* Delete This Date Sheet Button */}
            {currentSheet && (
              <button
                type="button"
                onClick={() => handleDeleteDateSheet(currentSheet.dayNumber, currentSheet.date)}
                className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                title="Delete this date sheet and all its scheduled slots"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
                <span>Delete {currentSheet.dayNumber}</span>
              </button>
            )}

            {/* Add Exam Slot Button */}
            <button
              type="button"
              onClick={() => handleOpenAddSlot()}
              className="px-3.5 py-1.5 rounded-lg bg-[#8E040D] hover:bg-[#72030a] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Exam Slot</span>
            </button>
          </div>
        </div>

        {/* ── DAY / DATE TABS (CLEAN DAY/MONTH + COUNT + DELETE) ─────────── */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2.5 border-t border-slate-100 pb-1">
          <span className="text-xs font-bold text-slate-500 uppercase mr-1 shrink-0 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            Dates:
          </span>
          {dayGroups.map((d) => {
            const active = selectedDayTab === d.dayNumber;
            return (
              <div key={d.dayNumber} className="relative group shrink-0 flex items-center">
                <button
                  type="button"
                  onClick={() => setSelectedDayTab(d.dayNumber)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    active ? 'bg-[#8E040D] text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{d.dayNumber}</span>
                  <span className="text-[11px] opacity-85 font-mono">({formatDayMonth(d.date)})</span>
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                      active ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-800'
                    }`}
                  >
                    {d.items.length}
                  </span>
                </button>
              </div>
            );
          })}

          {/* + Add Date Sheet Button */}
          <button
            type="button"
            onClick={() => {
              setNewDayNumVal(`Day ${String(dayGroups.length + 1).padStart(2, '0')}`);
              setNewDateVal('');
              setIsAddDateModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-all shadow-xs flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Date Sheet</span>
          </button>
        </div>
      </div>

      {/* ── THE SIGNATURE OFFICIAL EXCEL SPREADSHEET (IMAGE REPLICA) ────── */}
      <div className="bg-white border-2 border-black shadow-sm overflow-x-auto" style={{ minWidth: '980px' }}>
        {/* Row 1: Exam Title (Light Blue #d9e1f2) */}
        <div className="bg-[#d9e1f2] border-b border-black py-2 px-4 text-center">
          <h2 className="text-base sm:text-lg font-black text-black tracking-wide uppercase">
            {customExamTitle}
          </h2>
        </div>

        {/* Row 2: Department, BU */}
        <div className="bg-[#d9e1f2] border-b border-black py-1.5 px-4 text-center">
          <h3 className="text-sm font-extrabold text-black tracking-wider uppercase">
            {selectedDept}, BU
          </h3>
        </div>

        {/* Row 3: Day, Date, Day of Week */}
        <div className="bg-[#d9e1f2] border-b-2 border-black py-1.5 px-4 text-center">
          <h4 className="text-xs sm:text-sm font-black text-black font-mono">
            {currentSheet?.dayNumber || selectedDayTab}, Date: {currentSheet?.date || '07.11.2026'},{' '}
            {currentSheet?.dayOfWeek || 'Saturday'}
          </h4>
        </div>

        {/* Multi-Slot Grid Layout (Exact Match with Image) */}
        {slotsGrouped.length === 0 ? (
          <div className="p-16 text-center space-y-3 bg-slate-50">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-700">
              Clean Sheet Ready for {currentSheet?.dayNumber || selectedDayTab}
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              There are no exam slots scheduled yet for this date. Click below to add the first exam course.
            </p>
            <button
              type="button"
              onClick={() => handleOpenAddSlot()}
              className="px-4 py-2 bg-[#8E040D] hover:bg-[#72030a] text-white rounded text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Exam Slot to {currentSheet?.dayNumber || selectedDayTab}</span>
            </button>
          </div>
        ) : (
          <div
            className="grid divide-x-2 divide-black"
            style={{ gridTemplateColumns: `repeat(${slotsGrouped.length}, minmax(0, 1fr))` }}
          >
            {slotsGrouped.map((grp, colIdx) => {
              const roomSpans = computeRoomSpans(grp.items);

              return (
                <div key={colIdx} className="flex flex-col justify-between">
                  {/* Slot Program Header (Bright Green #00c000) */}
                  <div className="bg-[#00c000] text-black font-extrabold text-center py-1.5 px-2 border-b border-black text-xs uppercase tracking-wide">
                    {grp.program}
                  </div>

                  {/* Slot Time Header (Bright Green #00c000) */}
                  <div className="bg-[#00c000] text-black font-black text-center py-1.5 px-2 border-b border-black text-xs font-mono">
                    {grp.timeSlot}
                  </div>

                  {/* Column Headers (Bright Green #00c000) */}
                  <div className="bg-[#00c000] text-black font-bold text-center border-b border-black grid grid-cols-12 text-[10px] uppercase">
                    <div className="col-span-3 py-1.5 px-1 border-r border-black font-bold">Course Code</div>
                    <div className="col-span-2 py-1.5 px-0.5 border-r border-black font-bold">Batch</div>
                    <div className="col-span-4 py-1.5 px-1 border-r border-black font-bold">Name of Invigilators</div>
                    <div className="col-span-2 py-1.5 px-1 border-r border-black font-bold">Room</div>
                    <div className="col-span-1 py-1.5 px-0.5 font-bold">No. of Student</div>
                  </div>

                  {/* Slot Data Rows — Taller & Clearer (row gula ektu boro hobe) */}
                  <div className="divide-y divide-black flex-1">
                    {grp.items.map((item, itemIdx) => {
                      const rSpan = roomSpans[itemIdx];

                      return (
                        <div
                          key={itemIdx}
                          className="grid grid-cols-12 text-xs bg-white hover:bg-amber-50/50 transition-colors group relative items-stretch min-h-[58px]"
                        >
                          {/* Course Code */}
                          <div
                            onClick={() => handleOpenEditSlot(item)}
                            className="col-span-3 py-3 px-1.5 border-r border-black font-mono font-black text-slate-900 text-center flex items-center justify-center cursor-pointer hover:bg-blue-50 text-xs sm:text-sm"
                            title="Click to edit slot"
                          >
                            <span>{item.courseCode}</span>
                          </div>

                          {/* Batch */}
                          <div
                            onClick={() => handleOpenEditSlot(item)}
                            className="col-span-2 py-3 px-1 border-r border-black font-black text-slate-900 text-center flex items-center justify-center cursor-pointer hover:bg-blue-50 text-xs sm:text-sm"
                          >
                            <span>{item.batch}</span>
                          </div>

                          {/* Invigilators: Primary in black, Co-Invigilators in BOLD RED */}
                          <div
                            onClick={() => handleOpenEditSlot(item)}
                            className="col-span-4 py-3 px-2 border-r border-black text-xs leading-tight flex flex-col justify-center cursor-pointer hover:bg-blue-50"
                          >
                            <span className="font-bold text-slate-900">{item.invigilator}</span>
                            {item.coInvigilators && (
                              <span className="text-[#cc0000] font-black text-xs mt-1">
                                {item.coInvigilators}
                              </span>
                            )}
                          </div>

                          {/* Room (Merged Across Grouped Spans if contiguous) */}
                          {!rSpan.isHidden ? (
                            <div
                              onClick={() => handleOpenEditSlot(item)}
                              style={{ gridRow: `span ${rSpan.span}` }}
                              className="col-span-2 py-3 px-1.5 border-r border-black font-black text-slate-900 text-center flex items-center justify-center text-xs cursor-pointer hover:bg-blue-50"
                            >
                              <span>{item.roomCode}</span>
                            </div>
                          ) : null}

                          {/* Student Count */}
                          <div
                            onClick={() => handleOpenEditSlot(item)}
                            className="col-span-1 py-3 px-0.5 font-black text-slate-900 text-center flex items-center justify-center font-mono cursor-pointer hover:bg-blue-50 text-xs"
                          >
                            <span>{item.studentCount}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Add Slot Button at bottom of column */}
                  <div className="p-1.5 bg-slate-50 border-t border-black text-center">
                    <button
                      type="button"
                      onClick={() => handleOpenAddSlot(grp.timeSlot, grp.program)}
                      className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 flex items-center justify-center gap-1 mx-auto py-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Course to this Shift</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── MODAL: SCHEDULE / EDIT EXAM SLOT ───────────────────────────── */}
      {isSlotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border border-slate-300 rounded-2xl max-w-2xl w-full p-6 shadow-2xl max-h-[94vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#8E040D] text-white uppercase tracking-wider">
                  {editingSlot ? 'Edit Exam Slot' : 'New Exam Slot'}
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  Examination Routine & Hall Allocation
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsSlotModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSlot} className="space-y-4 text-xs">
              {/* Department & Program */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Department *</label>
                  <select
                    value={formDeptCode}
                    onChange={(e) => setFormDeptCode(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-900 bg-white"
                  >
                    {campusDepts.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.code} - {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Shift / Program</label>
                  <select
                    value={formProgramType}
                    onChange={(e) => setFormProgramType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-900 bg-white"
                  >
                    <option value="Day Program">Day Program</option>
                    <option value="Evening Program">Evening Program</option>
                  </select>
                </div>
              </div>

              {/* Day & Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Day Tag *</label>
                  <input
                    type="text"
                    required
                    value={formDayNumber}
                    onChange={(e) => setFormDayNumber(e.target.value)}
                    placeholder="e.g. Day 08"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Exam Date *</label>
                  <input
                    type="date"
                    required
                    value={formExamDate}
                    onChange={(e) => setFormExamDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold font-mono text-slate-900 bg-white"
                  />
                </div>
              </div>

              {/* Time Slot */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Time Slot *</label>
                <select
                  value={formTimeSlot}
                  onChange={(e) => setFormTimeSlot(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-900 bg-white"
                >
                  <option value="10:00 AM - 11:30 AM">10:00 AM - 11:30 AM (Day Shift)</option>
                  <option value="02:30 PM - 04:00 PM">02:30 PM - 04:00 PM (Afternoon)</option>
                  <option value="3:30 PM - 5:00 PM">3:30 PM - 5:00 PM (Evening Early)</option>
                  <option value="6:00 PM - 7:30 PM">6:00 PM - 7:30 PM (Evening Late)</option>
                  <option value="10:00 AM - 01:00 PM">10:00 AM - 01:00 PM (Final 3hr)</option>
                  <option value="02:00 PM - 05:00 PM">02:00 PM - 05:00 PM (Final 3hr)</option>
                </select>
              </div>

              {/* Batch & Section */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Batch *</label>
                  <select
                    value={formBatch}
                    onChange={(e) => setFormBatch(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-black text-slate-900 bg-white text-center"
                  >
                    {availableBatches.map((b) => (
                      <option key={b} value={b}>
                        Batch {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Section</label>
                  <input
                    type="text"
                    value={formSection}
                    onChange={(e) => setFormSection(e.target.value.toUpperCase())}
                    placeholder="A"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-900 bg-white text-center"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">No. of Student</label>
                  <input
                    type="number"
                    min="1"
                    value={formStudentCount}
                    onChange={(e) => setFormStudentCount(parseInt(e.target.value, 10) || 30)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-900 bg-white text-center"
                  />
                </div>
              </div>

              {/* ── DYNAMIC COURSE SELECTOR WITH SWITCH ──────────────────── */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-900 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-[#8E040D]" />
                    <span>Course Selection *</span>
                  </label>

                  {/* Switch Toggle: Batch Courses vs All Subjects Search */}
                  <div className="inline-flex rounded-lg bg-slate-200 p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setCourseSearchMode('batch')}
                      className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                        courseSearchMode === 'batch' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      Batch Courses
                    </button>
                    <button
                      type="button"
                      onClick={() => setCourseSearchMode('all')}
                      className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                        courseSearchMode === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      All Subjects Search
                    </button>
                  </div>
                </div>

                {courseSearchMode === 'batch' ? (
                  /* Batch Courses View */
                  <div className="space-y-1.5">
                    <div className="text-[11px] text-slate-500 font-medium">
                      Recommended for {formDeptCode} Batch {formBatch}:
                    </div>
                    {batchRelevantCourses.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                        {batchRelevantCourses.map((c) => (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => {
                              setFormCourseCode(c.code);
                              setFormCourseTitle(c.title);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                              formCourseCode === c.code
                                ? 'bg-[#8E040D] text-white border-[#8E040D] shadow-xs'
                                : 'bg-white text-slate-800 border-slate-300 hover:border-slate-400'
                            }`}
                          >
                            <span>{c.code}</span>
                            <span className="text-[10px] font-sans font-normal opacity-85">({c.title})</span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 italic">No specific courses found for this batch. Switch to search.</p>
                    )}
                  </div>
                ) : (
                  /* All Subjects Search View */
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={courseSearchQuery}
                      onChange={(e) => setCourseSearchQuery(e.target.value)}
                      placeholder="Search any subject by code or title (e.g. CSE-2203, Database, Algorithm)..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:outline-none focus:border-[#8E040D]"
                    />
                    {courseSearchQuery.trim() && (
                      <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 bg-white shadow-xs">
                        {allUniversityCourses
                          .filter(
                            (c) =>
                              c.code.toLowerCase().includes(courseSearchQuery.toLowerCase()) ||
                              c.title.toLowerCase().includes(courseSearchQuery.toLowerCase())
                          )
                          .slice(0, 10)
                          .map((c) => (
                            <button
                              key={c.code}
                              type="button"
                              onClick={() => {
                                setFormCourseCode(c.code);
                                setFormCourseTitle(c.title);
                                setCourseSearchQuery('');
                              }}
                              className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center justify-between text-xs cursor-pointer"
                            >
                              <span className="font-mono font-bold text-slate-900">{c.code}</span>
                              <span className="text-slate-600 truncate ml-2 font-medium">{c.title}</span>
                              <span className="text-[10px] text-slate-400 uppercase ml-2">{c.deptCode}</span>
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Direct Course Code & Title Display */}
                <div className="grid grid-cols-3 gap-3 pt-1 border-t border-slate-200/60">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-0.5">Course Code *</label>
                    <input
                      type="text"
                      required
                      value={formCourseCode}
                      onChange={(e) => setFormCourseCode(e.target.value.toUpperCase())}
                      placeholder="e.g. CSE-2203"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono font-bold uppercase text-slate-900 bg-white"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600 mb-0.5">Course Title</label>
                    <input
                      type="text"
                      value={formCourseTitle}
                      onChange={(e) => setFormCourseTitle(e.target.value)}
                      placeholder="e.g. Database Management Systems"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-medium text-slate-900 bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* ── DYNAMIC CLASSROOM / HALL SELECTION FROM DB ─────────────── */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="block font-bold text-slate-900 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <DoorOpen className="w-4 h-4 text-[#8E040D]" />
                    <span>Exam Hall / Room * (From DB)</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">Search or click chips</span>
                </label>

                <div className="relative">
                  <input
                    type="text"
                    required
                    value={formRoomCode}
                    onChange={(e) => {
                      setFormRoomCode(e.target.value);
                      setRoomSearchQuery(e.target.value);
                      setIsRoomDropdownOpen(true);
                    }}
                    onFocus={() => setIsRoomDropdownOpen(true)}
                    placeholder="Type or search room (e.g. B Hall Room-1, 1009, 1010)..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-900 bg-white"
                  />

                  {isRoomDropdownOpen && roomSearchQuery.trim() && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-xl z-50 max-h-40 overflow-y-auto divide-y divide-slate-100">
                      {allUniversityRooms
                        .filter(
                          (r) =>
                            r.code.toLowerCase().includes(roomSearchQuery.toLowerCase()) ||
                            r.title.toLowerCase().includes(roomSearchQuery.toLowerCase())
                        )
                        .slice(0, 8)
                        .map((r) => (
                          <button
                            type="button"
                            key={r.code}
                            onClick={() => {
                              if (!formRoomCode.trim()) setFormRoomCode(r.code);
                              else if (!formRoomCode.includes(r.code)) setFormRoomCode(`${formRoomCode}, ${r.code}`);
                              setIsRoomDropdownOpen(false);
                            }}
                            className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center justify-between text-xs cursor-pointer"
                          >
                            <span className="font-bold text-slate-900">{r.code}</span>
                            <span className="text-[11px] text-slate-500">
                              {r.title} • Cap: {r.capacity} ({r.building})
                            </span>
                          </button>
                        ))}
                    </div>
                  )}
                </div>

                {/* Quick DB Room Chips */}
                <div className="flex flex-wrap gap-1.5 items-center pt-1">
                  <span className="text-[10px] text-slate-500 font-bold">DB Rooms:</span>
                  {allUniversityRooms.slice(0, 8).map((r) => (
                    <button
                      key={r.code}
                      type="button"
                      onClick={() => {
                        if (!formRoomCode.trim()) setFormRoomCode(r.code);
                        else if (!formRoomCode.includes(r.code)) setFormRoomCode(`${formRoomCode}, ${r.code}`);
                      }}
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer transition-all"
                    >
                      +{r.code}
                    </button>
                  ))}
                </div>
              </div>

              {/* ── TEACHER / INVIGILATORS SEARCH FROM DB ──────────────────── */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                {/* Chief Invigilator */}
                <div>
                  <label className="block font-bold text-slate-900 mb-1 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-[#8E040D]" />
                      <span>Chief Invigilator *</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-normal">Search from Teachers</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={teacherSearch || formInvigilator}
                      onChange={(e) => {
                        setTeacherSearch(e.target.value);
                        setFormInvigilator(e.target.value);
                        setIsTeacherDropdownOpen(true);
                      }}
                      onFocus={() => setIsTeacherDropdownOpen(true)}
                      placeholder="Search faculty name (e.g. Ibrahim Hosen Sojib)..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                    />

                    {isTeacherDropdownOpen && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-xl z-50 max-h-40 overflow-y-auto divide-y divide-slate-100">
                        {allUniversityTeachers
                          .filter((t) => !teacherSearch || t.name.toLowerCase().includes(teacherSearch.toLowerCase()))
                          .slice(0, 10)
                          .map((t) => (
                            <button
                              type="button"
                              key={t.id}
                              onClick={() => {
                                setFormInvigilator(t.name);
                                setTeacherSearch('');
                                setIsTeacherDropdownOpen(false);
                              }}
                              className="w-full text-left px-3 py-2 hover:bg-slate-100 text-slate-800 text-xs font-medium flex justify-between cursor-pointer"
                            >
                              <span>{t.name}</span>
                              <span className="text-[10px] font-mono text-slate-400">
                                {t.designation} ({t.dept})
                              </span>
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Co-Invigilators in BOLD RED */}
                <div>
                  <label className="block font-bold text-slate-900 mb-1 flex items-center justify-between">
                    <span>
                      Co-Invigilator(s) <span className="text-[#cc0000] font-black">(Shown in Bold Red)</span>
                    </span>
                    <span className="text-[10px] text-slate-400 font-normal">Type or pick faculty</span>
                  </label>
                  <input
                    type="text"
                    value={formCoInvigilators}
                    onChange={(e) => setFormCoInvigilators(e.target.value)}
                    placeholder="e.g. Rokeya Khatun, Tanvir Ahmed"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                  />
                  {/* Quick Teacher Chips for Co-Invigilators */}
                  <div className="flex flex-wrap gap-1.5 items-center mt-1.5">
                    <span className="text-[10px] text-slate-400 font-bold">Add:</span>
                    {allUniversityTeachers.slice(0, 6).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          if (!formCoInvigilators.trim()) setFormCoInvigilators(t.name);
                          else if (!formCoInvigilators.includes(t.name))
                            setFormCoInvigilators(`${formCoInvigilators}, ${t.name}`);
                        }}
                        className="px-2 py-0.5 rounded text-[10px] font-medium bg-white hover:bg-red-50 text-slate-700 border border-slate-200 cursor-pointer"
                      >
                        +{t.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 10 Visual Colors Palette */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                <label className="block font-bold text-slate-900 text-xs flex justify-between">
                  <span>Slot Visual Color Tag</span>
                  <span className="font-mono text-[10px] text-slate-500">{formColorTag}</span>
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {EXAM_COLOR_SWATCHES.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setFormColorTag(c.hex)}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        formColorTag === c.hex
                          ? 'ring-2 ring-offset-2 ring-slate-900 scale-110 shadow-sm'
                          : 'hover:scale-105 opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.label}
                    >
                      {formColorTag === c.hex && <Check className="w-4 h-4 text-white stroke-[3]" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                {editingSlot ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteSlot(editingSlot.id || (editingSlot as any)._id)}
                    className="px-3.5 py-2 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Slot</span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSlotModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#8E040D] hover:bg-[#72030a] text-white font-bold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: ADD DATE SHEET ───────────────────────────────────────── */}
      {isAddDateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border border-slate-300 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-600" />
                <span>Add Clean Date Sheet</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddDateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCleanDateSheet} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Day Tag *</label>
                <input
                  type="text"
                  required
                  value={newDayNumVal}
                  onChange={(e) => setNewDayNumVal(e.target.value)}
                  placeholder="e.g. Day 12"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Exam Date *</label>
                <input
                  type="date"
                  required
                  value={newDateVal}
                  onChange={(e) => setNewDateVal(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold font-mono text-slate-900 bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddDateModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-bold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold shadow-xs flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Clean Sheet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamRoutineAdminPage;
