import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ExamRoutineItem,
  getAdminExamRoutines,
  saveAdminExamRoutine,
  deleteAdminExamRoutine,
  resetAdminExamRoutinesToDefault,
  getAdminRooms,
  getAdminDepartments,
  getAdminTeachers,
  getAdminCourses,
} from '../../features/admin/adminEntityStore';
// ── Real API hooks for backend sync ──────────────────────────────────────
import { useAppSelector } from '../../app/hooks';
import {
  useUpsertExamSlotMutation,
  useDeleteExamSlotMutation,
  useGetDeptExamScheduleQuery,
  useBulkPublishExamsMutation,
} from '../../features/routine/routineApi';
import { useGetBatchesByDeptQuery, useGetRoomsQuery } from '../../features/infrastructure/infrastructureApi';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  LayoutGrid,
  Table as TableIcon,
  Printer,
  Download,
  Copy,
  Calendar,
  Clock,
  DoorOpen,
  UserCheck,
  GraduationCap,
  RotateCcw,
  AlertTriangle,
  ChevronLeft,
  Sparkles,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  Layers,
  Pencil,
  Users,
  Check,
  HelpCircle,
  SlidersHorizontal,
} from 'lucide-react';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

// Helper to format YYYY-MM-DD or DD.MM.YYYY into standard formats
const formatExamDateWithDay = (dateStr: string, dayOfWeek?: string): { displayDate: string; day: string; officialDate: string } => {
  if (!dateStr) return { displayDate: 'TBA', day: 'TBA', officialDate: 'TBA' };
  try {
    if (dateStr.includes('.') && dateStr.split('.').length === 3) {
      const parts = dateStr.split('.');
      const d = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
      const day = dayOfWeek || DAYS[d.getDay()] || 'Sunday';
      return {
        displayDate: `${parts[0]}-${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]}-${parts[2]}`,
        day,
        officialDate: `${parts[0]}.${parts[1]}.${parts[2]}`,
      };
    }

    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return { displayDate: dateStr, day: dayOfWeek || '', officialDate: dateStr };
    const day = dayOfWeek || DAYS[d.getDay()] || '';
    const dayNum = String(d.getDate()).padStart(2, '0');
    const monthNum = String(d.getMonth() + 1).padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return {
      displayDate: `${dayNum}-${month}-${year}`,
      day,
      officialDate: `${dayNum}.${monthNum}.${year}`,
    };
  } catch {
    return { displayDate: dateStr, day: dayOfWeek || '', officialDate: dateStr };
  }
};

// Batch to Semester/Trimester mapping helper
const getAcademicLevel = (batchStr: string, system: 'Trimester' | 'Semester'): string => {
  const b = parseInt(batchStr.replace(/\D/g, ''), 10);
  if (isNaN(b)) return batchStr;

  const offset = 76 - b;
  if (system === 'Trimester') {
    const trim = offset + 1;
    if (trim <= 0) return 'Incoming';
    if (trim === 1) return '1st Trimester';
    if (trim === 2) return '2nd Trimester';
    if (trim === 3) return '3rd Trimester';
    if (trim > 12) return 'Graduated';
    return `${trim}th Trimester`;
  } else {
    const sem = Math.floor(offset / 1.5) + 1;
    if (sem <= 0) return 'Incoming';
    if (sem === 1) return '1st Semester';
    if (sem === 2) return '2nd Semester';
    if (sem === 3) return '3rd Semester';
    if (sem > 8) return 'Graduated';
    return `${sem}th Semester`;
  }
};

// Compute contiguous room row spans to replicate official university spreadsheet layout
const computeRoomSpans = (items: ExamRoutineItem[]) => {
  const spans: { span: number; isHidden: boolean }[] = items.map(() => ({ span: 1, isHidden: false }));
  let i = 0;
  while (i < items.length) {
    const currentRoom = items[i].roomCode.trim().toLowerCase();
    let count = 1;
    let j = i + 1;
    while (j < items.length && items[j].roomCode.trim().toLowerCase() === currentRoom) {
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

type CellField = 'course' | 'batch' | 'invigilator' | 'room' | 'studentCount' | 'slot' | 'header';

interface ActiveCellEdit {
  item: ExamRoutineItem;
  field: CellField;
  siblingsInRoom?: ExamRoutineItem[];
}

export const CentralAdminExamRoutinePage: React.FC = () => {
  const [exams, setExams] = useState<ExamRoutineItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Core System & Exam Type Controls
  const [academicSystem, setAcademicSystem] = useState<'Trimester' | 'Semester'>('Trimester');
  const [examTypeFilter, setExamTypeFilter] = useState<'Midterm' | 'Final' | 'ALL'>('Midterm');
  const [selectedTerm, setSelectedTerm] = useState<string>('Fall 2026');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('CSE');
  const [selectedProgram, setSelectedProgram] = useState<string>('ALL');

  // Navigation View Modes
  const [activeView, setActiveView] = useState<'official' | 'batch' | 'teacher' | 'room' | 'table'>('official');

  // Sub-filtering within views
  const [officialDayFilter, setOfficialDayFilter] = useState<string>('ALL');
  const [selectedBatch, setSelectedBatch] = useState<string>('70');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('Umme Salma');
  const [selectedRoomId, setSelectedRoomId] = useState<string>('B Hall Room-1');

  // Interactive Quick Cell Edit Pop-Up State
  const [cellEdit, setCellEdit] = useState<ActiveCellEdit | null>(null);
  const [cellInputCourseCode, setCellInputCourseCode] = useState('');
  const [cellInputCourseTitle, setCellInputCourseTitle] = useState('');
  const [cellInputBatch, setCellInputBatch] = useState('');
  const [cellInputSection, setCellInputSection] = useState('');
  const [cellInputInvigilator, setCellInputInvigilator] = useState('');
  const [cellInputInvigilatorCode, setCellInputInvigilatorCode] = useState('');
  const [cellInputCoInvigilators, setCellInputCoInvigilators] = useState('');
  const [cellInputRoomCode, setCellInputRoomCode] = useState('');
  const [cellApplyRoomToGroup, setCellApplyRoomToGroup] = useState(true);
  const [cellInputStudentCount, setCellInputStudentCount] = useState<number>(30);
  const [cellInputTimeSlot, setCellInputTimeSlot] = useState('');
  const [cellInputProgramType, setCellInputProgramType] = useState('Day Program');
  const [cellInputDayNumber, setCellInputDayNumber] = useState('Day 05');
  const [cellInputExamDate, setCellInputExamDate] = useState('2026-11-01');

  const cellInputRef = useRef<HTMLInputElement>(null);

  // Full Modal State (for comprehensive adding/editing)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExamRoutineItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form State for Add / Edit
  const [formDeptCode, setFormDeptCode] = useState('CSE');
  const [formInstitution, setFormInstitution] = useState('BU');
  const [formTerm, setFormTerm] = useState('Fall 2026');
  const [formDayNumber, setFormDayNumber] = useState('Day 05');
  const [formExamDate, setFormExamDate] = useState('2026-11-01');
  const [formProgramType, setFormProgramType] = useState('Day Program');
  const [formTimeSlot, setFormTimeSlot] = useState('10:00 AM - 11:30 AM');
  const [formCourseCode, setFormCourseCode] = useState('CSE-3106');
  const [formCourseTitle, setFormCourseTitle] = useState('Software Engineering Lab');
  const [formBatch, setFormBatch] = useState('70');
  const [formSection, setFormSection] = useState('A');
  const [formRoomCode, setFormRoomCode] = useState('1004, 1009, 1010');
  const [formInvigilator, setFormInvigilator] = useState('Mahmud Naeem');
  const [formInvigilatorCode, setFormInvigilatorCode] = useState('MN');
  const [formCoInvigilators, setFormCoInvigilators] = useState('');
  const [formStudentCount, setFormStudentCount] = useState<number>(30);
  const [formAcademicSystem, setFormAcademicSystem] = useState<'Trimester' | 'Semester'>('Trimester');
  const [formSessionType, setFormSessionType] = useState<ExamRoutineItem['sessionType']>('Midterm');
  const [formStatus, setFormStatus] = useState<ExamRoutineItem['status']>('Scheduled');
  const [formColorTag, setFormColorTag] = useState<string>('#3b82f6');

  // Custom Exam Routine Title
  const [customExamTitle, setCustomExamTitle] = useState<string>(() => {
    try {
      return localStorage.getItem('dailycampus_admin_exam_title') || '';
    } catch {
      return '';
    }
  });
  const [isEditingCustomTitle, setIsEditingCustomTitle] = useState(false);

  // Clean Date Sheets created dynamically
  const [customDateSheets, setCustomDateSheets] = useState<{ dayNumber: string; date: string; dayOfWeek: string }[]>(() => {
    try {
      const saved = localStorage.getItem('dailycampus_custom_date_sheets');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modal for adding a new clean date sheet
  const [isAddDateModalOpen, setIsAddDateModalOpen] = useState(false);
  const [newDateSheetDate, setNewDateSheetDate] = useState('');
  const [newDateSheetDayNumber, setNewDateSheetDayNumber] = useState('');

  // Teacher search dropdown inside modal
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');
  const [isTeacherDropdownOpen, setIsTeacherDropdownOpen] = useState(false);

  // Stores
  const campusRooms = getAdminRooms();
  const campusDepts = getAdminDepartments();
  const campusTeachers = getAdminTeachers();
  const campusCourses = getAdminCourses();

  // ── Real API: Backend exam data (overlaid on localStorage exams) ─────────
  const auth = useAppSelector((state) => state.auth);
  const deptIdFromAuth = (auth.user?.departmentId as string) || '';

  const { data: apiExamData } = useGetDeptExamScheduleQuery(
    { departmentId: deptIdFromAuth, status: undefined },
    { skip: !deptIdFromAuth }
  );

  // RTK Query mutations — used for real backend sync
  const [upsertExamSlot] = useUpsertExamSlotMutation();
  const [deleteExamSlotApi] = useDeleteExamSlotMutation();
  const [bulkPublishExams] = useBulkPublishExamsMutation();

  const loadData = () => {
    setExams(getAdminExamRoutines());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('campus_admin_store_updated', handleUpdate);
    return () => window.removeEventListener('campus_admin_store_updated', handleUpdate);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Distinct Batches across all exams
  const allBatches = useMemo(() => {
    const set = new Set<string>();
    exams.forEach(e => {
      if (e.batch) set.add(e.batch.trim());
    });
    return Array.from(set).sort((a, b) => {
      const numA = parseInt(a, 10);
      const numB = parseInt(b, 10);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return a.localeCompare(b);
    });
  }, [exams]);

  // Distinct Invigilators across all exams (Chief and Co-invigilators)
  const allInvigilators = useMemo(() => {
    const map = new Map<string, { name: string; code: string; dept: string; count: number }>();

    exams.forEach(e => {
      if (e.invigilator) {
        const key = e.invigilator.trim();
        const existing = map.get(key) || {
          name: key,
          code: e.invigilatorCode || '',
          dept: e.deptCode || 'CSE',
          count: 0,
        };
        existing.count += 1;
        if (!existing.code && e.invigilatorCode) existing.code = e.invigilatorCode;
        map.set(key, existing);
      }

      if (e.coInvigilators) {
        e.coInvigilators.split(',').forEach(co => {
          const coTrim = co.trim();
          if (coTrim) {
            const existing = map.get(coTrim) || {
              name: coTrim,
              code: '',
              dept: e.deptCode || 'CSE',
              count: 0,
            };
            existing.count += 1;
            map.set(coTrim, existing);
          }
        });
      }
    });

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [exams]);

  // Distinct Rooms across all exams
  const allExamRooms = useMemo(() => {
    const set = new Set<string>();
    exams.forEach(e => {
      if (e.roomCode) set.add(e.roomCode.trim());
    });
    return Array.from(set).sort();
  }, [exams]);

  // Filtered Exams
  const filteredExams = useMemo(() => {
    return exams.filter(e => {
      if (examTypeFilter !== 'ALL') {
        const itemType = e.sessionType || 'Final';
        if (itemType.toLowerCase() !== examTypeFilter.toLowerCase()) return false;
      }

      if (selectedDeptFilter !== 'ALL' && e.deptCode.toUpperCase() !== selectedDeptFilter.toUpperCase()) {
        return false;
      }

      if (selectedProgram !== 'ALL' && e.programType && e.programType.toLowerCase() !== selectedProgram.toLowerCase()) {
        return false;
      }

      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchCourse = e.courseCode.toLowerCase().includes(q) || e.courseTitle.toLowerCase().includes(q);
        const matchBatch = e.batch.toLowerCase().includes(q);
        const matchRoom = e.roomCode.toLowerCase().includes(q);
        const matchInvigilator =
          e.invigilator.toLowerCase().includes(q) ||
          (e.invigilatorCode && e.invigilatorCode.toLowerCase().includes(q)) ||
          (e.coInvigilators && e.coInvigilators.toLowerCase().includes(q));
        const matchDay = (e.dayNumber && e.dayNumber.toLowerCase().includes(q)) || (e.dayOfWeek && e.dayOfWeek.toLowerCase().includes(q));
        if (!matchCourse && !matchBatch && !matchRoom && !matchInvigilator && !matchDay) {
          return false;
        }
      }

      return true;
    });
  }, [exams, examTypeFilter, selectedDeptFilter, selectedProgram, searchQuery]);

  // Group filtered exams by Day (Day 05, Day 06, etc.)
  const dayGroups = useMemo(() => {
    const map = new Map<string, { dayNumber: string; date: string; dayOfWeek: string; items: ExamRoutineItem[] }>();

    filteredExams.forEach(e => {
      const dayKey = e.dayNumber || e.examDate || 'General';
      if (!map.has(dayKey)) {
        map.set(dayKey, {
          dayNumber: e.dayNumber || 'Day',
          date: e.examDate,
          dayOfWeek: e.dayOfWeek || 'Sunday',
          items: [],
        });
      }
      map.get(dayKey)!.items.push(e);
    });

    // Also include dynamically created clean date sheets
    customDateSheets.forEach(cd => {
      if (!map.has(cd.dayNumber)) {
        map.set(cd.dayNumber, {
          dayNumber: cd.dayNumber,
          date: cd.date,
          dayOfWeek: cd.dayOfWeek || 'Sunday',
          items: [],
        });
      }
    });

    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredExams, customDateSheets]);

  // Distinct Days for Quick Tab Navigation
  const availableDays = useMemo(() => {
    return dayGroups.map(d => ({
      key: d.dayNumber,
      label: `${d.dayNumber} (${formatExamDateWithDay(d.date).officialDate})`,
      dayOfWeek: d.dayOfWeek,
      count: d.items.length,
    }));
  }, [dayGroups]);

  // Active Batch Exams
  const activeBatchExams = useMemo(() => {
    return exams
      .filter(e => {
        const matchBatch = e.batch && e.batch.trim() === selectedBatch.trim();
        const matchDept = !selectedDeptFilter || selectedDeptFilter === 'ALL' || e.deptCode.toUpperCase() === selectedDeptFilter.toUpperCase();
        const matchType = examTypeFilter === 'ALL' || (e.sessionType && e.sessionType.toLowerCase() === examTypeFilter.toLowerCase());
        return matchBatch && matchDept && matchType;
      })
      .sort((a, b) => a.examDate.localeCompare(b.examDate));
  }, [exams, selectedBatch, selectedDeptFilter, examTypeFilter]);

  // Active Teacher Duties
  const activeTeacherExams = useMemo(() => {
    if (!selectedTeacherId) return [];
    const q = selectedTeacherId.toLowerCase();
    return exams
      .filter(e => {
        const matchPrimary = e.invigilator.toLowerCase().includes(q) || (e.invigilatorCode && e.invigilatorCode.toLowerCase() === q);
        const matchCo = e.coInvigilators && e.coInvigilators.toLowerCase().includes(q);
        const matchType = examTypeFilter === 'ALL' || (e.sessionType && e.sessionType.toLowerCase() === examTypeFilter.toLowerCase());
        return (matchPrimary || matchCo) && matchType;
      })
      .sort((a, b) => a.examDate.localeCompare(b.examDate));
  }, [exams, selectedTeacherId, examTypeFilter]);

  // Active Room Allocation
  const activeRoomExams = useMemo(() => {
    if (!selectedRoomId) return [];
    return exams
      .filter(e => {
        const matchRoom = e.roomCode.toLowerCase().includes(selectedRoomId.toLowerCase());
        const matchType = examTypeFilter === 'ALL' || (e.sessionType && e.sessionType.toLowerCase() === examTypeFilter.toLowerCase());
        return matchRoom && matchType;
      })
      .sort((a, b) => a.examDate.localeCompare(b.examDate));
  }, [exams, selectedRoomId, examTypeFilter]);

  // Real-time Conflict Detection for Scheduling
  const conflictWarnings = useMemo(() => {
    if (!isModalOpen) return { invigilatorConflict: null, roomConflict: null };

    const invigilatorConflict = exams.find(e => {
      if (editingItem && e.id === editingItem.id) return false;
      if (e.examDate !== formExamDate) return false;
      if (e.timeSlot.trim().toLowerCase() !== formTimeSlot.trim().toLowerCase()) return false;

      const sameName = e.invigilator.trim().toLowerCase() === formInvigilator.trim().toLowerCase() && formInvigilator.trim() !== '';
      const sameCode =
        formInvigilatorCode.trim() !== '' &&
        e.invigilatorCode &&
        e.invigilatorCode.trim().toLowerCase() === formInvigilatorCode.trim().toLowerCase();
      const inCoInvigilator =
        e.coInvigilators &&
        formInvigilator.trim() !== '' &&
        e.coInvigilators.toLowerCase().includes(formInvigilator.trim().toLowerCase());

      return sameName || sameCode || inCoInvigilator;
    });

    const roomConflict = exams.find(e => {
      if (editingItem && e.id === editingItem.id) return false;
      if (e.examDate !== formExamDate) return false;
      if (e.timeSlot.trim().toLowerCase() !== formTimeSlot.trim().toLowerCase()) return false;

      const formRooms = formRoomCode.split(',').map(r => r.trim().toLowerCase());
      const existingRooms = e.roomCode.split(',').map(r => r.trim().toLowerCase());
      const overlaps = formRooms.some(fr => existingRooms.includes(fr));

      return overlaps;
    });

    return {
      invigilatorConflict: invigilatorConflict
        ? `${formInvigilator} is already assigned to invigilate ${invigilatorConflict.courseCode} in ${invigilatorConflict.roomCode} on ${formExamDate} during ${formTimeSlot}`
        : null,
      roomConflict: roomConflict
        ? `Hall / Room ${formRoomCode} is already booked for ${roomConflict.courseCode} (Batch ${roomConflict.batch}) on ${formExamDate} during ${formTimeSlot}`
        : null,
    };
  }, [
    isModalOpen,
    exams,
    editingItem,
    formExamDate,
    formTimeSlot,
    formInvigilator,
    formInvigilatorCode,
    formRoomCode,
  ]);

  // =========================================================================
  // CELL CLICK POPUP HANDLERS
  // =========================================================================
  const handleOpenCellEdit = (
    item: ExamRoutineItem,
    field: CellField,
    siblingsInRoom?: ExamRoutineItem[]
  ) => {
    setCellEdit({ item, field, siblingsInRoom });
    setCellInputCourseCode(item.courseCode);
    setCellInputCourseTitle(item.courseTitle);
    setCellInputBatch(item.batch);
    setCellInputSection(item.section || 'A');
    setCellInputInvigilator(item.invigilator);
    setCellInputInvigilatorCode(item.invigilatorCode || '');
    setCellInputCoInvigilators(item.coInvigilators || '');
    setCellInputRoomCode(item.roomCode);
    setCellApplyRoomToGroup(true);
    setCellInputStudentCount(item.studentCount || 30);
    setCellInputTimeSlot(item.timeSlot);
    setCellInputProgramType(item.programType || 'Day Program');
    setCellInputDayNumber(item.dayNumber || 'Day 05');
    setCellInputExamDate(item.examDate);

    setTimeout(() => {
      cellInputRef.current?.focus();
    }, 60);
  };

  const handleSaveCellEdit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!cellEdit) return;

    const { item, field, siblingsInRoom } = cellEdit;

    if (field === 'course') {
      saveAdminExamRoutine({
        ...item,
        courseCode: cellInputCourseCode.trim().toUpperCase(),
        courseTitle: cellInputCourseTitle.trim() || item.courseTitle,
      });
      showToast(`Course updated to ${cellInputCourseCode.trim().toUpperCase()}`);
    } else if (field === 'batch') {
      saveAdminExamRoutine({
        ...item,
        batch: cellInputBatch.trim(),
        section: cellInputSection.trim() || item.section,
        semesterOrTrimester: getAcademicLevel(cellInputBatch.trim(), item.academicSystem || academicSystem),
      });
      showToast(`Batch updated to Batch ${cellInputBatch.trim()}`);
    } else if (field === 'invigilator') {
      saveAdminExamRoutine({
        ...item,
        invigilator: cellInputInvigilator.trim(),
        invigilatorCode: cellInputInvigilatorCode.trim().toUpperCase(),
        coInvigilators: cellInputCoInvigilators.trim(),
      });
      showToast(`Invigilators updated for ${item.courseCode}`);
    } else if (field === 'room') {
      const newRoom = cellInputRoomCode.trim();
      if (cellApplyRoomToGroup && siblingsInRoom && siblingsInRoom.length > 1) {
        siblingsInRoom.forEach(sib => {
          saveAdminExamRoutine({
            ...sib,
            roomCode: newRoom,
          });
        });
        showToast(`Room updated to "${newRoom}" for all ${siblingsInRoom.length} courses in this cluster`);
      } else {
        saveAdminExamRoutine({
          ...item,
          roomCode: newRoom,
        });
        showToast(`Room updated to "${newRoom}" for ${item.courseCode}`);
      }
    } else if (field === 'studentCount') {
      saveAdminExamRoutine({
        ...item,
        studentCount: Number(cellInputStudentCount) || 30,
      });
      showToast(`Student headcount updated to ${cellInputStudentCount}`);
    } else if (field === 'slot' || field === 'header') {
      let dayOfWeek = item.dayOfWeek || 'Sunday';
      try {
        const d = new Date(cellInputExamDate);
        if (!isNaN(d.getTime())) dayOfWeek = DAYS[d.getDay()];
      } catch {
        dayOfWeek = 'Sunday';
      }

      saveAdminExamRoutine({
        ...item,
        timeSlot: cellInputTimeSlot.trim() || item.timeSlot,
        programType: cellInputProgramType,
        dayNumber: cellInputDayNumber.trim() || item.dayNumber,
        examDate: cellInputExamDate.trim() || item.examDate,
        dayOfWeek,
      });
      showToast(`Schedule time and session updated for ${item.courseCode}`);
    }

    setCellEdit(null);
  };

  // Keyboard shortcut listener for cell popup
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!cellEdit) return;
      if (e.key === 'Escape') {
        setCellEdit(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cellEdit]);

  // Copy Table to Clipboard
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
        showToast('Official Exam Routine copied to clipboard! You can paste into Excel, Word, or Google Sheets.');
      } catch {
        showToast('Unable to copy table.');
      }
    }
  };

  // Download Formatted Excel (.xls)
  const handleDownloadExcelTable = (tableContainerId: string, filename: string) => {
    const el = document.getElementById(tableContainerId);
    if (!el) return;

    const clone = el.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('button, .no-print, .edit-indicator').forEach(node => node.remove());

    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>ExamRoutine</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          body { font-family: Calibri, Arial, sans-serif; margin: 15px; }
          table { border-collapse: collapse; width: 100%; border: 1.5px solid #000; margin-bottom: 25px; }
          th, td { border: 1px solid #000; padding: 6px 10px; font-size: 10pt; vertical-align: middle; }
          .header-title { font-size: 14pt; font-weight: bold; text-align: center; }
          .header-dept { font-size: 12pt; font-weight: bold; text-align: center; }
          .header-day { font-size: 11pt; font-weight: bold; text-align: center; }
          .green-slot { background-color: #00c000; color: #000; font-weight: bold; text-align: center; }
          .yellow-batch { background-color: #ffff00; font-weight: bold; text-align: center; }
          .co-invigilator { color: #cc0000; font-weight: bold; }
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
    showToast('Exam routine downloaded as Excel spreadsheet (.xls)');
  };

  // Open Modal to Schedule New Exam Slot
  const handleOpenCreateModal = (prefill?: { dayNumber?: string; examDate?: string; timeSlot?: string; programType?: string; dayOfWeek?: string; colorTag?: string }) => {
    setEditingItem(null);
    setFormDeptCode(selectedDeptFilter === 'ALL' ? 'CSE' : selectedDeptFilter);
    setFormInstitution('BU');
    setFormTerm(selectedTerm);
    setFormDayNumber(prefill?.dayNumber || 'Day 05');
    setFormExamDate(prefill?.examDate || '2026-11-01');
    setFormProgramType(prefill?.programType || 'Day Program');
    setFormTimeSlot(prefill?.timeSlot || (examTypeFilter === 'Midterm' ? '10:00 AM - 11:30 AM' : '10:00 AM - 01:00 PM'));
    setFormCourseCode('CSE-3106');
    setFormCourseTitle('Software Engineering Lab');
    setFormBatch('70');
    setFormSection('A');
    setFormRoomCode(campusRooms[0]?.roomCode || '1004, 1009, 1010');
    setFormInvigilator('Mahmud Naeem');
    setFormInvigilatorCode('MN');
    setFormCoInvigilators('');
    setFormStudentCount(30);
    setFormAcademicSystem(academicSystem);
    setFormSessionType(examTypeFilter === 'ALL' ? 'Midterm' : examTypeFilter);
    setFormStatus('Scheduled');
    setFormColorTag(prefill?.colorTag || '#3b82f6');
    setTeacherSearchQuery('');
    setIsTeacherDropdownOpen(false);
    setIsModalOpen(true);
  };

  // Open Modal to Edit Existing Exam
  const handleOpenEditModal = (item: ExamRoutineItem) => {
    setEditingItem(item);
    setFormDeptCode(item.deptCode);
    setFormInstitution(item.institution || 'BU');
    setFormTerm(item.term || selectedTerm);
    setFormDayNumber(item.dayNumber || 'Day 05');
    setFormExamDate(item.examDate);
    setFormProgramType(item.programType || 'Day Program');
    setFormTimeSlot(item.timeSlot);
    setFormCourseCode(item.courseCode);
    setFormCourseTitle(item.courseTitle);
    setFormBatch(item.batch);
    setFormSection(item.section || 'A');
    setFormRoomCode(item.roomCode);
    setFormInvigilator(item.invigilator);
    setFormInvigilatorCode(item.invigilatorCode || '');
    setFormCoInvigilators(item.coInvigilators || '');
    setFormStudentCount(item.studentCount || 30);
    setFormAcademicSystem(item.academicSystem || academicSystem);
    setFormSessionType(item.sessionType || 'Midterm');
    setFormStatus(item.status);
    setFormColorTag(item.colorTag || '#3b82f6');
    setTeacherSearchQuery('');
    setIsTeacherDropdownOpen(false);
    setIsModalOpen(true);
  };

  const handleSelectTeacher = (teacher: any) => {
    setFormInvigilator(teacher.name);
    const initials =
      teacher.facultyCode ||
      (teacher.name.replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Engr\.)\s*/i, '').match(/\b(\w)/g) || []).join('').toUpperCase();
    setFormInvigilatorCode(initials);
    setTeacherSearchQuery('');
    setIsTeacherDropdownOpen(false);
  };

  const handleCreateDateSheet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDateSheetDate) {
      alert('Please enter a valid exam date');
      return;
    }

    let dow = 'Sunday';
    try {
      const d = new Date(newDateSheetDate);
      if (!isNaN(d.getTime())) {
        dow = DAYS[d.getDay()];
      }
    } catch {}

    const dayNum = newDateSheetDayNumber.trim() || `Day ${String(availableDays.length + 1).padStart(2, '0')}`;
    const newSheet = {
      dayNumber: dayNum,
      date: newDateSheetDate.trim(),
      dayOfWeek: dow,
    };

    const updated = [...customDateSheets.filter(s => s.dayNumber !== dayNum), newSheet];
    setCustomDateSheets(updated);
    try {
      localStorage.setItem('dailycampus_custom_date_sheets', JSON.stringify(updated));
    } catch {}

    setIsAddDateModalOpen(false);
    setOfficialDayFilter(dayNum);
    showToast(`Clean date sheet created for ${dayNum} (${newDateSheetDate})`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCourseCode.trim() || !formCourseTitle.trim() || !formInvigilator.trim()) {
      alert('Please fill out all required fields.');
      return;
    }

    let dayOfWeek = 'Sunday';
    try {
      const d = new Date(formExamDate);
      if (!isNaN(d.getTime())) {
        dayOfWeek = DAYS[d.getDay()];
      }
    } catch {
      dayOfWeek = 'Sunday';
    }

    const payloadItem = {
      ...(editingItem ? { id: editingItem.id } : {}),
      examTitle: customExamTitle || routineHeadline.title,
      deptCode: formDeptCode,
      institution: formInstitution,
      term: formTerm,
      dayNumber: formDayNumber,
      academicSystem: formAcademicSystem,
      semesterOrTrimester: getAcademicLevel(formBatch, formAcademicSystem),
      batch: formBatch.trim(),
      section: formSection.trim() || 'A',
      courseCode: formCourseCode.trim().toUpperCase(),
      courseTitle: formCourseTitle.trim(),
      examDate: formExamDate.trim(),
      dayOfWeek,
      programType: formProgramType,
      timeSlot: formTimeSlot.trim(),
      roomCode: formRoomCode.trim(),
      invigilator: formInvigilator.trim(),
      invigilatorCode: formInvigilatorCode.trim().toUpperCase(),
      coInvigilators: formCoInvigilators.trim(),
      studentCount: Number(formStudentCount) || 30,
      colorTag: formColorTag,
      sessionType: formSessionType,
      status: formStatus,
    };

    saveAdminExamRoutine(payloadItem);

    // Sync to backend API
    try {
      upsertExamSlot({
        id: editingItem?.id,
        departmentCode: formDeptCode,
        examTitle: customExamTitle || routineHeadline.title,
        term: formTerm,
        academicSystem: formAcademicSystem,
        dayNumber: formDayNumber,
        examDate: formExamDate.trim(),
        dayOfWeek,
        programType: formProgramType,
        timeSlot: formTimeSlot.trim(),
        roomCode: formRoomCode.trim(),
        batch: formBatch.trim(),
        section: formSection.trim() || 'A',
        courseCode: formCourseCode.trim().toUpperCase(),
        courseTitle: formCourseTitle.trim(),
        invigilator: formInvigilator.trim(),
        invigilatorCode: formInvigilatorCode.trim().toUpperCase(),
        coInvigilators: formCoInvigilators.trim(),
        studentCount: Number(formStudentCount) || 30,
        colorTag: formColorTag,
        sessionType: formSessionType,
        status: formStatus === 'Scheduled' ? 'PUBLISHED' : 'DRAFT',
      }).unwrap().catch(() => {});
    } catch {}

    setIsModalOpen(false);
    showToast(editingItem ? 'Exam schedule updated.' : 'Exam routine slot scheduled successfully.');
  };

  const handleDelete = (id: string) => {
    deleteAdminExamRoutine(id);
    setDeleteConfirmId(null);
    showToast('Exam routine entry removed.');
  };

  const handleResetOfficialRoutine = () => {
    if (window.confirm('Reset all exam routines to the official Fall 2026 Examination Schedule (Day 05 to Day 09 from Department of CSE, BU)?')) {
      resetAdminExamRoutinesToDefault();
      showToast('Official Fall 2026 examination routine restored successfully.');
    }
  };

  const isMatch = (item: ExamRoutineItem): boolean => {
    if (!searchQuery.trim()) return false;
    const q = searchQuery.toLowerCase();
    return Boolean(
      item.courseCode.toLowerCase().includes(q) ||
      item.courseTitle.toLowerCase().includes(q) ||
      item.batch.toLowerCase().includes(q) ||
      item.roomCode.toLowerCase().includes(q) ||
      item.invigilator.toLowerCase().includes(q) ||
      (item.coInvigilators && item.coInvigilators.toLowerCase().includes(q))
    );
  };

  const totalStudents = useMemo(() => {
    return filteredExams.reduce((sum, e) => sum + (e.studentCount || 0), 0);
  }, [filteredExams]);

  const routineHeadline = useMemo(() => {
    const typeLabel = examTypeFilter === 'Midterm' ? 'Mid Term Exam Routine' : examTypeFilter === 'Final' ? 'Final Exam Routine' : 'Comprehensive Exam Routine';
    const deptLabel = selectedDeptFilter === 'ALL' ? 'Combined Departments' : `${selectedDeptFilter}, BU`;
    return {
      title: `${typeLabel}, ${selectedTerm}`,
      institution: deptLabel,
    };
  }, [examTypeFilter, selectedTerm, selectedDeptFilter]);

  return (
    <div className="space-y-4">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded shadow-lg text-xs font-semibold border border-slate-700 animate-in fade-in slide-in-from-top-2 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Global Print Styles */}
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
          body * {
            visibility: hidden !important;
          }
          #printable-official-routine, #printable-official-routine * {
            visibility: visible !important;
          }
          #printable-official-routine {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 4px !important;
            background: white !important;
            box-shadow: none !important;
            border: none !important;
            z-index: 999999 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* =========================================================================
          TOP COMMAND DECK (Admin Controls & View Switchers)
          ========================================================================= */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs print:hidden space-y-4">
        {/* Row 1: Header Title & Main Action Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-extrabold bg-[#009900] text-white tracking-wide uppercase shadow-2xs">
                {academicSystem.toUpperCase()} SYSTEM
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-[#990000] text-white">
                {selectedTerm}
              </span>
              <span className="text-xs text-slate-500 font-semibold">• Official University Examination Schedule Publisher</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2">
              <span>{routineHeadline.title}</span>
              <span className="text-slate-400 font-normal">|</span>
              <span className="text-[#990000]">{routineHeadline.institution}</span>
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Multi-slot day-by-day examination timetable combining semester and trimester programs. <strong>Click any cell</strong> to edit data directly!
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => handleDownloadExcelTable('printable-official-routine', `${selectedDeptFilter}_${examTypeFilter}_Exam_Routine_${selectedTerm.replace(/\s+/g, '_')}`)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-bold shadow-xs transition-colors"
              title="Download full routine as formatted Excel (.xls)"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Excel (.xls)</span>
            </button>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold shadow-xs transition-colors"
              title="Print official routine sheet (Landscape A4 ready)"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Official Sheet</span>
            </button>

            <button
              onClick={() => handleCopyTable('printable-official-routine')}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded text-xs font-bold transition-colors"
              title="Copy formatted table for MS Word / Google Sheets"
            >
              <Copy className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Copy Table</span>
            </button>

            <button
              onClick={() => handleOpenCreateModal()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule Slot</span>
            </button>

            <button
              onClick={handleResetOfficialRoutine}
              className="p-1.5 border border-slate-300 hover:bg-slate-50 text-slate-600 rounded transition-colors"
              title="Reset to Official Fall 2026 Examination List"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Row 2: Format Switchers (System, Exam Type, Department, Views) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {/* 1. Academic System: Trimester vs Semester */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
              <Layers className="w-3 h-3 text-indigo-600" />
              <span>Academic System</span>
            </label>
            <div className="flex items-center bg-slate-100 p-0.5 rounded border border-slate-200">
              <button
                onClick={() => setAcademicSystem('Trimester')}
                className={`flex-1 py-1.5 text-xs font-extrabold rounded transition-all ${
                  academicSystem === 'Trimester' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Trimester (12 Terms)
              </button>
              <button
                onClick={() => setAcademicSystem('Semester')}
                className={`flex-1 py-1.5 text-xs font-extrabold rounded transition-all ${
                  academicSystem === 'Semester' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Bi-Semester (8 Terms)
              </button>
            </div>
          </div>

          {/* 2. Exam Type: Mid Term vs Final Exam */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-[#990000]" />
              <span>Examination Type</span>
            </label>
            <div className="flex items-center bg-slate-100 p-0.5 rounded border border-slate-200">
              <button
                onClick={() => setExamTypeFilter('Midterm')}
                className={`flex-1 py-1.5 text-xs font-extrabold rounded transition-all ${
                  examTypeFilter === 'Midterm' ? 'bg-[#990000] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Mid Term (1.5 Hr)
              </button>
              <button
                onClick={() => setExamTypeFilter('Final')}
                className={`flex-1 py-1.5 text-xs font-extrabold rounded transition-all ${
                  examTypeFilter === 'Final' ? 'bg-[#990000] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semester Final (3 Hr)
              </button>
              <button
                onClick={() => setExamTypeFilter('ALL')}
                className={`px-2 py-1.5 text-xs font-extrabold rounded transition-all ${
                  examTypeFilter === 'ALL' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All
              </button>
            </div>
          </div>

          {/* 3. Department Highlight */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
              <Building2 className="w-3 h-3 text-emerald-600" />
              <span>Department</span>
            </label>
            <select
              value={selectedDeptFilter}
              onChange={e => setSelectedDeptFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded font-bold text-xs text-slate-900 bg-white focus:outline-none focus:border-[#990000]"
            >
              <option value="CSE">CSE (Computer Science & Engineering)</option>
              <option value="EEE">EEE (Electrical & Electronic)</option>
              <option value="BBA">BBA (Business Administration)</option>
              <option value="PHARMACY">PHARMACY (Faculty of Pharmacy)</option>
              <option value="LAW">LAW (Department of Law)</option>
              <option value="ALL">All Departments Combined</option>
            </select>
          </div>

          {/* 4. Live Search Box */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
              <Search className="w-3 h-3 text-slate-400" />
              <span>Search & Highlight</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Course (CSE-3106), Batch, Teacher, Room..."
                className="w-full pl-7 pr-3 py-1.5 border border-slate-300 rounded text-xs font-semibold focus:outline-none focus:border-[#990000] bg-white"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Row 3: Role-Based View Switcher Tabs */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setActiveView('official')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-all ${
                activeView === 'official'
                  ? 'bg-slate-900 text-white shadow-xs ring-1 ring-slate-800'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>Official Daily Routine Sheet</span>
            </button>

            <button
              onClick={() => setActiveView('batch')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-all ${
                activeView === 'batch'
                  ? 'bg-[#990000] text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Batch Routine</span>
            </button>

            <button
              onClick={() => setActiveView('teacher')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-all ${
                activeView === 'teacher'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Invigilator Duty Sheet</span>
            </button>

            <button
              onClick={() => setActiveView('room')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-all ${
                activeView === 'room'
                  ? 'bg-indigo-700 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <DoorOpen className="w-3.5 h-3.5" />
              <span>Hall & Room Matrix</span>
            </button>

            <button
              onClick={() => setActiveView('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-all ${
                activeView === 'table'
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Master Admin Table</span>
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3 text-xs font-semibold text-slate-600">
            <span>
              Days: <strong className="text-slate-900">{dayGroups.length}</strong>
            </span>
            <span>•</span>
            <span>
              Exams: <strong className="text-slate-900">{filteredExams.length}</strong>
            </span>
            <span>•</span>
            <span>
              Students: <strong className="text-slate-900">{totalStudents}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          VIEW 1: THE SIGNATURE OFFICIAL UNIVERSITY SCHEDULE (User's Exact Format!)
          ========================================================================= */}
      {activeView === 'official' && (
        <div className="space-y-4">
          {/* Quick Day Navigator Pills (Hidden in Print) */}
          <div className="bg-white border border-slate-200 rounded p-3 shadow-xs print:hidden flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Jump to Day:</span>
              </span>
              <button
                onClick={() => setOfficialDayFilter('ALL')}
                className={`px-3 py-1 rounded text-xs font-extrabold transition-all ${
                  officialDayFilter === 'ALL'
                    ? 'bg-[#009900] text-white shadow-xs ring-1 ring-emerald-500'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                All Days Combined ({filteredExams.length} exams)
              </button>
              {availableDays.map(d => {
                const isSelected = officialDayFilter === d.key;
                return (
                  <button
                    key={d.key}
                    onClick={() => setOfficialDayFilter(d.key)}
                    className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1 ${
                      isSelected
                        ? 'bg-[#990000] text-white shadow-xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    <span>{d.key}</span>
                    <span className="text-[10px] opacity-80">({d.count})</span>
                  </button>
                );
              })}

              {/* Add Clean Date Sheet Button */}
              <button
                type="button"
                onClick={() => {
                  setNewDateSheetDayNumber(`Day ${String(availableDays.length + 1).padStart(2, '0')}`);
                  setNewDateSheetDate('');
                  setIsAddDateModalOpen(true);
                }}
                className="px-3 py-1 rounded text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-all shadow-xs flex items-center gap-1 cursor-pointer shrink-0"
                title="Create a new clean exam sheet for a specific date"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Date Sheet</span>
              </button>
            </div>

            {/* Interactive Cell Edit Hint Banner */}
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
              <Pencil className="w-3.5 h-3.5 text-emerald-600" />
              <span>Interactive Sheet: Click any cell below to edit data instantly!</span>
            </div>
          </div>

          {/* THE PURE OFFICIAL ROUTINE DOCUMENT (Matches uploaded spreadsheet sheets 100%) */}
          <div
            id="printable-official-routine"
            className="bg-white border border-slate-400 p-6 sm:p-8 shadow-sm overflow-x-auto print:border-none print:p-0 print:shadow-none mx-auto max-w-7xl space-y-10"
            style={{ minWidth: '950px' }}
          >
            {dayGroups.length === 0 ? (
              <div className="py-16 text-center text-slate-500">
                <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <div className="text-base font-bold text-slate-800">No examination routines found for this selection</div>
                <div className="text-xs text-slate-500 mt-1">
                  Try switching the exam type (Midterm/Final) or department, or click &quot;Schedule Slot&quot;.
                </div>
              </div>
            ) : (
              dayGroups
                .filter(dg => officialDayFilter === 'ALL' || dg.dayNumber === officialDayFilter)
                .map(group => {
                  const { officialDate, day } = formatExamDateWithDay(group.date, group.dayOfWeek);

                  if (group.items.length === 0) {
                    return (
                      <div key={group.dayNumber} className="border-2 border-black break-after-page shadow-xs">
                        <div className="border-b border-black py-2.5 px-4 text-center bg-white space-y-1">
                          <h2 className="text-sm sm:text-base font-black text-black font-sans tracking-wide uppercase">
                            {customExamTitle || (examTypeFilter === 'Final' ? 'Final' : 'Mid Term') + ' Exam Routine, ' + selectedTerm}
                          </h2>
                          <h3 className="text-xs sm:text-sm font-extrabold text-black font-sans tracking-wider uppercase">
                            {selectedDeptFilter}, BU
                          </h3>
                          <h4 className="text-xs sm:text-sm font-extrabold text-black font-sans tracking-tight">
                            {group.dayNumber}, Date: {officialDate}, {day}
                          </h4>
                        </div>
                        <div className="p-12 text-center bg-slate-50 space-y-3">
                          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto border border-slate-200 shadow-xs">
                            <Calendar className="w-6 h-6 text-emerald-600" />
                          </div>
                          <h3 className="text-sm font-bold text-slate-800">
                            Clean Sheet for {group.dayNumber} ({officialDate})
                          </h3>
                          <p className="text-xs text-slate-500 max-w-sm mx-auto">
                            This date sheet is ready. Click below to add courses, exam halls, and invigilator duties to this date.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              handleOpenCreateModal({
                                dayNumber: group.dayNumber,
                                examDate: group.date,
                                dayOfWeek: group.dayOfWeek,
                              });
                            }}
                            className="px-4 py-2 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add Exam Slot to {group.dayNumber}</span>
                          </button>
                        </div>
                      </div>
                    );
                  }

                  const slotMap = new Map<string, ExamRoutineItem[]>();
                  group.items.forEach(item => {
                    const slotKey = item.timeSlot.trim();
                    if (!slotMap.has(slotKey)) {
                      slotMap.set(slotKey, []);
                    }
                    slotMap.get(slotKey)!.push(item);
                  });

                  const sortedSlots = Array.from(slotMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
                  const isDualSlot = sortedSlots.length === 2;

                  return (
                    <div key={group.dayNumber} className="border-2 border-black break-after-page shadow-xs">
                      {/* HEADER ROW 1: Exam Type & Session */}
                      <div
                        onClick={() => handleOpenCellEdit(group.items[0], 'header')}
                        className="border-b border-black py-1.5 px-4 text-center bg-white cursor-pointer hover:bg-slate-50 transition-colors group relative"
                        title="Click to edit exam header, term, or department"
                      >
                        <h2 className="text-sm sm:text-base font-black text-black font-sans tracking-wide uppercase">
                          {customExamTitle || (group.items[0]?.sessionType === 'Final' ? 'Final' : 'Mid Term') + ' Exam Routine, ' + (group.items[0]?.term || selectedTerm)}
                        </h2>
                        <span className="no-print opacity-0 group-hover:opacity-100 absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold flex items-center gap-1">
                          <Pencil className="w-3 h-3" /> Edit
                        </span>
                      </div>

                      {/* HEADER ROW 2: Department & University */}
                      <div
                        onClick={() => handleOpenCellEdit(group.items[0], 'header')}
                        className="border-b border-black py-1 px-4 text-center bg-white cursor-pointer hover:bg-slate-50 transition-colors group relative"
                        title="Click to edit department and institution"
                      >
                        <h3 className="text-xs sm:text-sm font-extrabold text-black font-sans tracking-wider uppercase">
                          {group.items[0]?.deptCode || selectedDeptFilter}, {group.items[0]?.institution || 'BU'}
                        </h3>
                        <span className="no-print opacity-0 group-hover:opacity-100 absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold flex items-center gap-1">
                          <Pencil className="w-3 h-3" /> Edit
                        </span>
                      </div>

                      {/* HEADER ROW 3: Day Number & Date */}
                      <div
                        onClick={() => handleOpenCellEdit(group.items[0], 'header')}
                        className="border-b-2 border-black py-1.5 px-4 text-center bg-white cursor-pointer hover:bg-slate-50 transition-colors group relative"
                        title="Click to edit day tag, date, and day of week"
                      >
                        <h4 className="text-xs sm:text-sm font-extrabold text-black font-sans tracking-tight">
                          {group.dayNumber}, Date: {officialDate}, {day}
                        </h4>
                        <span className="no-print opacity-0 group-hover:opacity-100 absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold flex items-center gap-1">
                          <Pencil className="w-3 h-3" /> Edit
                        </span>
                      </div>

                      {/* SESSION TABLES (Side-by-side if 2 slots, or full-width if 1 slot) */}
                      {isDualSlot ? (
                        /* DUAL SLOT SIDE-BY-SIDE LAYOUT (Matches Image 1, 3, 5) */
                        <div className="grid grid-cols-2 divide-x-2 divide-black">
                          {sortedSlots.map(([timeSlot, slotExams], slotIdx) => {
                            const programName = slotExams[0]?.programType || 'Day Program';
                            const roomSpans = computeRoomSpans(slotExams);

                            return (
                              <div key={slotIdx} className="flex flex-col justify-between">
                                <div>
                                  {/* Green Program Ribbon */}
                                  <div
                                    onClick={() => handleOpenCellEdit(slotExams[0], 'slot')}
                                    className="bg-[#00c000] border-b border-black py-1 text-center font-bold text-black text-xs font-sans cursor-pointer hover:opacity-95"
                                    title="Click to edit program shift or time slot"
                                  >
                                    {programName}
                                  </div>
                                  {/* Green Time Ribbon */}
                                  <div
                                    onClick={() => handleOpenCellEdit(slotExams[0], 'slot')}
                                    className="bg-[#00c000] border-b-2 border-black py-1 text-center font-extrabold text-black text-xs font-sans tracking-wide cursor-pointer hover:opacity-95"
                                    title="Click to edit time slot"
                                  >
                                    {timeSlot}
                                  </div>

                                  {/* Slot Table */}
                                  <table className="w-full border-collapse text-xs text-black font-sans">
                                    <thead>
                                      <tr className="bg-white border-b border-black font-bold text-center">
                                        <th className="py-1 px-2 border-r border-black w-24 text-center font-bold">Course Code</th>
                                        <th className="py-1 px-2 border-r border-black w-14 text-center font-bold">Batch</th>
                                        <th className="py-1 px-2 border-r border-black text-center font-bold">Name of Invigilators</th>
                                        <th className="py-1 px-2 border-r border-black w-28 text-center font-bold">Room</th>
                                        <th className="py-1 px-2 w-20 text-center font-bold">No. of Student</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-black">
                                      {slotExams.map((item, idx) => {
                                        const highlight = isMatch(item);
                                        const roomSpan = roomSpans[idx];

                                        // Find all courses sharing this room block
                                        const roomSiblings = slotExams.filter(
                                          s => s.roomCode.trim().toLowerCase() === item.roomCode.trim().toLowerCase()
                                        );

                                        return (
                                          <tr
                                            key={item.id}
                                            className={`hover:bg-slate-50 transition-colors ${
                                              highlight ? 'bg-amber-100 ring-2 ring-amber-400 font-bold' : ''
                                            }`}
                                          >
                                            {/* Course Code Cell (Interactive Pop-Up) */}
                                            <td
                                              onClick={() => handleOpenCellEdit(item, 'course')}
                                              className="py-2.5 px-2 border-r border-black font-extrabold text-center font-mono text-xs cursor-pointer hover:bg-blue-50/80 transition-colors group relative"
                                              title="Click to edit course code and title"
                                            >
                                              <span>{item.courseCode}</span>
                                              <Pencil className="w-2.5 h-2.5 text-blue-500 absolute right-1 top-1 opacity-0 group-hover:opacity-100 transition-opacity no-print" />
                                            </td>

                                            {/* Batch Cell with Signature Yellow Fill (Interactive Pop-Up) */}
                                            <td
                                              onClick={() => handleOpenCellEdit(item, 'batch')}
                                              className="py-2.5 px-1 border-r border-black text-center font-black text-black text-xs bg-[#ffff00] cursor-pointer hover:bg-yellow-300 transition-colors group relative"
                                              title={`Batch ${item.batch} • Click to edit batch number`}
                                            >
                                              <span>{item.batch}</span>
                                              <Pencil className="w-2.5 h-2.5 text-black absolute right-0.5 top-0.5 opacity-0 group-hover:opacity-100 transition-opacity no-print" />
                                            </td>

                                            {/* Invigilators Cell (Interactive Pop-Up) */}
                                            <td
                                              onClick={() => handleOpenCellEdit(item, 'invigilator')}
                                              className="py-2.5 px-2.5 border-r border-black text-center font-bold text-xs leading-snug cursor-pointer hover:bg-blue-50/80 transition-colors group relative"
                                              title="Click to edit chief and co-invigilators"
                                            >
                                              <span>{item.invigilator}</span>
                                              {item.coInvigilators && (
                                                <>
                                                  {', '}
                                                  <span className="text-[#cc0000] font-extrabold">
                                                    {item.coInvigilators}
                                                  </span>
                                                </>
                                              )}
                                              <Pencil className="w-2.5 h-2.5 text-blue-500 absolute right-1 top-1 opacity-0 group-hover:opacity-100 transition-opacity no-print" />
                                            </td>

                                            {/* Room Cell (With Intelligent University Row-Spanning & Group Edit Pop-Up) */}
                                            {!roomSpan.isHidden && (
                                              <td
                                                rowSpan={roomSpan.span}
                                                onClick={() => handleOpenCellEdit(item, 'room', roomSiblings)}
                                                className="py-2.5 px-2 border-r border-black text-center font-bold text-xs cursor-pointer hover:bg-blue-50/80 transition-colors group relative"
                                                title={`Room ${item.roomCode} • Click to edit room allocation`}
                                              >
                                                <span>{item.roomCode}</span>
                                                <Pencil className="w-2.5 h-2.5 text-blue-500 absolute right-1 top-1 opacity-0 group-hover:opacity-100 transition-opacity no-print" />
                                              </td>
                                            )}

                                            {/* Number of Student Cell (Interactive Pop-Up) */}
                                            <td
                                              onClick={() => handleOpenCellEdit(item, 'studentCount')}
                                              className="py-2.5 px-2 text-center font-extrabold text-xs cursor-pointer hover:bg-blue-50/80 transition-colors group relative"
                                              title="Click to edit candidate headcount"
                                            >
                                              <span>{item.studentCount || 30}</span>
                                              <Pencil className="w-2.5 h-2.5 text-blue-500 absolute right-1 top-1 opacity-0 group-hover:opacity-100 transition-opacity no-print" />
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>

                                {/* Slot Bottom Action Bar (Hidden in Print) */}
                                <div className="no-print p-1.5 border-t border-black bg-slate-50 flex items-center justify-between text-[11px]">
                                  <button
                                    onClick={() =>
                                      handleOpenCreateModal({
                                        dayNumber: group.dayNumber,
                                        examDate: group.date,
                                        timeSlot,
                                        programType: programName,
                                      })
                                    }
                                    className="font-bold text-[#008000] hover:text-[#005500] flex items-center gap-1 transition-colors"
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>Add row to this slot</span>
                                  </button>
                                  <span className="text-slate-500 font-semibold">
                                    Subtotal: {slotExams.reduce((s, e) => s + (e.studentCount || 0), 0)} students
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        /* SINGLE BROAD SLOT LAYOUT (Matches Image 2, 4 with 02:30 PM - 04:00 PM) */
                        sortedSlots.map(([timeSlot, slotExams], slotIdx) => {
                          const programName = slotExams[0]?.programType || 'Day Program';
                          const roomSpans = computeRoomSpans(slotExams);

                          return (
                            <div key={slotIdx} className="flex flex-col">
                              {/* Green Program Ribbon */}
                              <div
                                onClick={() => handleOpenCellEdit(slotExams[0], 'slot')}
                                className="bg-[#00c000] border-b border-black py-1 text-center font-bold text-black text-xs font-sans cursor-pointer hover:opacity-95"
                                title="Click to edit program shift or time slot"
                              >
                                {programName}
                              </div>
                              {/* Green Time Ribbon */}
                              <div
                                onClick={() => handleOpenCellEdit(slotExams[0], 'slot')}
                                className="bg-[#00c000] border-b-2 border-black py-1 text-center font-extrabold text-black text-xs font-sans tracking-wide cursor-pointer hover:opacity-95"
                                title="Click to edit time slot"
                              >
                                {timeSlot}
                              </div>

                              {/* Broad Table */}
                              <table className="w-full border-collapse text-xs text-black font-sans">
                                <thead>
                                  <tr className="bg-white border-b border-black font-bold text-center">
                                    <th className="py-1.5 px-3 border-r border-black w-36 text-center font-bold">Course Code</th>
                                    <th className="py-1.5 px-3 border-r border-black w-24 text-center font-bold">Batch</th>
                                    <th className="py-1.5 px-3 border-r border-black text-center font-bold">Name of Invigilators</th>
                                    <th className="py-1.5 px-3 border-r border-black w-56 text-center font-bold">Room</th>
                                    <th className="py-1.5 px-3 w-36 text-center font-bold">No. of Student</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-black">
                                  {slotExams.map((item, idx) => {
                                    const highlight = isMatch(item);
                                    const roomSpan = roomSpans[idx];
                                    const roomSiblings = slotExams.filter(
                                      s => s.roomCode.trim().toLowerCase() === item.roomCode.trim().toLowerCase()
                                    );

                                    return (
                                      <tr
                                        key={item.id}
                                        className={`hover:bg-slate-50 transition-colors ${
                                          highlight ? 'bg-amber-100 ring-2 ring-amber-400 font-bold' : ''
                                        }`}
                                      >
                                        {/* Course Code Cell (Interactive Pop-Up) */}
                                        <td
                                          onClick={() => handleOpenCellEdit(item, 'course')}
                                          className="py-3 px-3 border-r border-black font-extrabold text-center font-mono text-sm cursor-pointer hover:bg-blue-50/80 transition-colors group relative"
                                          title="Click to edit course code and title"
                                        >
                                          <span>{item.courseCode}</span>
                                          <Pencil className="w-3 h-3 text-blue-500 absolute right-1.5 top-1.5 opacity-0 group-hover:opacity-100 transition-opacity no-print" />
                                        </td>

                                        {/* Batch Cell with Signature Yellow Fill (Interactive Pop-Up) */}
                                        <td
                                          onClick={() => handleOpenCellEdit(item, 'batch')}
                                          className="py-3 px-2 border-r border-black text-center font-black text-black text-sm bg-[#ffff00] cursor-pointer hover:bg-yellow-300 transition-colors group relative"
                                          title={`Batch ${item.batch} • Click to edit batch number`}
                                        >
                                          <span>{item.batch}</span>
                                          <Pencil className="w-3 h-3 text-black absolute right-1 top-1 opacity-0 group-hover:opacity-100 transition-opacity no-print" />
                                        </td>

                                        {/* Name of Invigilators Cell (Interactive Pop-Up) */}
                                        <td
                                          onClick={() => handleOpenCellEdit(item, 'invigilator')}
                                          className="py-3 px-4 border-r border-black text-center font-bold text-xs leading-normal cursor-pointer hover:bg-blue-50/80 transition-colors group relative"
                                          title="Click to edit chief and co-invigilators"
                                        >
                                          <span>{item.invigilator}</span>
                                          {item.coInvigilators && (
                                            <>
                                              {', '}
                                              <span className="text-[#cc0000] font-black">
                                                {item.coInvigilators}
                                              </span>
                                            </>
                                          )}
                                          <Pencil className="w-3 h-3 text-blue-500 absolute right-1.5 top-1.5 opacity-0 group-hover:opacity-100 transition-opacity no-print" />
                                        </td>

                                        {/* Room Cell (With Intelligent University Row-Spanning & Group Edit Pop-Up) */}
                                        {!roomSpan.isHidden && (
                                          <td
                                            rowSpan={roomSpan.span}
                                            onClick={() => handleOpenCellEdit(item, 'room', roomSiblings)}
                                            className="py-3 px-3 border-r border-black text-center font-bold text-xs cursor-pointer hover:bg-blue-50/80 transition-colors group relative"
                                            title={`Room ${item.roomCode} • Click to edit room allocation`}
                                          >
                                            <span>{item.roomCode}</span>
                                            <Pencil className="w-3 h-3 text-blue-500 absolute right-1.5 top-1.5 opacity-0 group-hover:opacity-100 transition-opacity no-print" />
                                          </td>
                                        )}

                                        {/* Number of Student Cell (Interactive Pop-Up) */}
                                        <td
                                          onClick={() => handleOpenCellEdit(item, 'studentCount')}
                                          className="py-3 px-3 text-center font-black text-sm cursor-pointer hover:bg-blue-50/80 transition-colors group relative"
                                          title="Click to edit candidate headcount"
                                        >
                                          <span>{item.studentCount || 30}</span>
                                          <Pencil className="w-3 h-3 text-blue-500 absolute right-1.5 top-1.5 opacity-0 group-hover:opacity-100 transition-opacity no-print" />
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>

                              {/* Slot Bottom Action Bar (Hidden in Print) */}
                              <div className="no-print p-2 border-t border-black bg-slate-50 flex items-center justify-between text-xs">
                                <button
                                  onClick={() =>
                                    handleOpenCreateModal({
                                      dayNumber: group.dayNumber,
                                      examDate: group.date,
                                      timeSlot,
                                      programType: programName,
                                    })
                                  }
                                  className="font-bold text-[#008000] hover:text-[#005500] flex items-center gap-1 transition-colors"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Add row to this slot</span>
                                </button>
                                <span className="text-slate-500 font-bold">
                                  Total Candidates in this Session: {slotExams.reduce((s, e) => s + (e.studentCount || 0), 0)} students
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  );
                })
            )}

            {/* Official University Sign-Off Footer for Print */}
            <div className="pt-12 grid grid-cols-3 gap-8 text-center text-xs font-bold text-black border-t border-slate-300 font-sans print:grid">
              <div>
                <div className="h-10 border-b border-black w-48 mx-auto" />
                <div className="mt-2">Member Secretary</div>
                <div className="text-[11px] text-slate-600 font-normal">Routine Committee</div>
              </div>
              <div>
                <div className="h-10 border-b border-black w-48 mx-auto" />
                <div className="mt-2">Head of Department</div>
                <div className="text-[11px] text-slate-600 font-normal">Department of CSE</div>
              </div>
              <div>
                <div className="h-10 border-b border-black w-48 mx-auto" />
                <div className="mt-2">Controller of Examinations</div>
                <div className="text-[11px] text-slate-600 font-normal">Bangladesh University</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 2: DEDICATED BATCH EXAM ROUTINE (Student / CR View)
          ========================================================================= */}
      {activeView === 'batch' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded p-4 shadow-xs print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Select Batch:</label>
                <select
                  value={selectedBatch}
                  onChange={e => setSelectedBatch(e.target.value)}
                  className="px-3 py-1.5 border border-slate-300 rounded font-black text-xs text-slate-900 bg-white"
                >
                  {allBatches.map(b => (
                    <option key={b} value={b}>
                      Batch {b} ({getAcademicLevel(b, academicSystem)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1 pt-4 flex-wrap">
                <span className="text-[10px] text-slate-400 font-bold mr-1">Quick:</span>
                {allBatches.slice(0, 8).map(b => (
                  <button
                    key={b}
                    onClick={() => setSelectedBatch(b)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
                      selectedBatch === b ? 'bg-[#990000] text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    B-{b}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDownloadExcelTable('batch-routine-sheet', `${selectedDeptFilter}_Batch_${selectedBatch}_Exam_Routine`)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-bold transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Batch Routine (.xls)</span>
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-bold hover:bg-slate-800 transition-colors shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Batch Sheet</span>
              </button>
            </div>
          </div>

          <div
            id="batch-routine-sheet"
            className="bg-white border border-slate-400 p-8 shadow-sm overflow-x-auto print:border-none print:p-0 print:shadow-none mx-auto max-w-5xl"
          >
            <div className="text-center mb-6">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Department of {selectedDeptFilter}, BU</span>
              <h2 className="text-lg font-black text-black font-sans uppercase mt-1">
                Batch {selectedBatch} Examination Schedule • {getAcademicLevel(selectedBatch, academicSystem)}
              </h2>
              <div className="text-xs font-semibold text-slate-600 mt-0.5">
                {examTypeFilter === 'Midterm' ? 'Mid Term Examination' : 'Semester Final Examination'}, {selectedTerm}
              </div>
            </div>

            <table className="w-full border-collapse text-xs text-black font-sans border border-black">
              <thead>
                <tr className="bg-slate-100 font-bold border-b border-black text-left">
                  <th className="py-2.5 px-3 border-r border-black w-40 font-bold">Date & Day</th>
                  <th className="py-2.5 px-3 border-r border-black w-28 font-bold">Course Code</th>
                  <th className="py-2.5 px-3 border-r border-black font-bold">Course Title</th>
                  <th className="py-2.5 px-3 border-r border-black w-36 font-bold">Time Slot</th>
                  <th className="py-2.5 px-3 border-r border-black w-36 font-bold">Exam Hall / Room</th>
                  <th className="py-2.5 px-3 font-bold">Invigilators</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {activeBatchExams.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 font-medium">
                      No examinations scheduled for Batch {selectedBatch} in {examTypeFilter} schedule.
                    </td>
                  </tr>
                ) : (
                  activeBatchExams.map(item => {
                    const { officialDate, day } = formatExamDateWithDay(item.examDate, item.dayOfWeek);
                    return (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td
                          onClick={() => handleOpenCellEdit(item, 'header')}
                          className="py-2 px-3 border-r border-black font-bold cursor-pointer hover:bg-blue-50"
                          title="Click to edit date"
                        >
                          <span>{officialDate}</span> <span className="text-slate-600">({day})</span>
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'course')}
                          className="py-2 px-3 border-r border-black font-mono font-extrabold text-slate-900 cursor-pointer hover:bg-blue-50"
                          title="Click to edit course code"
                        >
                          {item.courseCode}
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'course')}
                          className="py-2 px-3 border-r border-black font-semibold text-slate-800 cursor-pointer hover:bg-blue-50"
                          title="Click to edit course title"
                        >
                          {item.courseTitle}
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'slot')}
                          className="py-2 px-3 border-r border-black font-mono font-bold text-slate-800 cursor-pointer hover:bg-blue-50"
                          title="Click to edit slot"
                        >
                          {item.timeSlot}
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'room')}
                          className="py-2 px-3 border-r border-black font-bold text-center cursor-pointer hover:bg-blue-50"
                          title="Click to edit room"
                        >
                          {item.roomCode}
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'invigilator')}
                          className="py-2 px-3 cursor-pointer hover:bg-blue-50"
                          title="Click to edit invigilators"
                        >
                          <span className="font-bold">{item.invigilator}</span>
                          {item.coInvigilators && (
                            <span className="text-[#cc0000] font-bold">, {item.coInvigilators}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 3: INVIGILATOR EXAM DUTY ROSTER (Faculty View)
          ========================================================================= */}
      {activeView === 'teacher' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded p-4 shadow-xs print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Select Faculty Member:</span>
                </label>
                <select
                  value={selectedTeacherId}
                  onChange={e => setSelectedTeacherId(e.target.value)}
                  className="px-3 py-1.5 border border-slate-300 rounded font-bold text-xs text-slate-900 bg-white"
                >
                  {allInvigilators.map(t => (
                    <option key={t.name} value={t.name}>
                      {t.name} ({t.count} duties assigned)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1 pt-4 flex-wrap">
                <span className="text-[10px] text-slate-400 font-bold mr-1">Quick:</span>
                {allInvigilators.slice(0, 6).map(t => (
                  <button
                    key={t.name}
                    onClick={() => setSelectedTeacherId(t.name)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
                      selectedTeacherId === t.name ? 'bg-emerald-700 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {t.code || t.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDownloadExcelTable('teacher-duty-sheet', `Exam_Duty_${selectedTeacherId.replace(/\s+/g, '_')}`)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-bold transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Duty Sheet (.xls)</span>
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-bold hover:bg-slate-800 transition-colors shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Duty Sheet</span>
              </button>
            </div>
          </div>

          <div
            id="teacher-duty-sheet"
            className="bg-white border border-slate-400 p-8 shadow-sm overflow-x-auto print:border-none print:p-0 print:shadow-none mx-auto max-w-5xl"
          >
            <div className="text-center mb-6">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Department of {selectedDeptFilter}, BU</span>
              <h2 className="text-lg font-black text-black font-sans uppercase mt-1">
                Faculty Invigilation Duty Schedule • {selectedTeacherId}
              </h2>
              <div className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 inline-block px-3 py-0.5 rounded-full mt-1.5">
                Total Assigned Duties: {activeTeacherExams.length} Examination Sessions
              </div>
            </div>

            <table className="w-full border-collapse text-xs text-black font-sans border border-black">
              <thead>
                <tr className="bg-slate-100 font-bold border-b border-black text-left">
                  <th className="py-2.5 px-3 border-r border-black w-36 font-bold">Date & Day</th>
                  <th className="py-2.5 px-3 border-r border-black w-36 font-bold">Time Slot</th>
                  <th className="py-2.5 px-3 border-r border-black w-36 font-bold">Hall / Room</th>
                  <th className="py-2.5 px-3 border-r border-black w-28 font-bold">Course Code</th>
                  <th className="py-2.5 px-3 border-r border-black font-bold">Target Course & Batch</th>
                  <th className="py-2.5 px-3 font-bold w-48">Duty Role / Co-Invigilators</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {activeTeacherExams.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 font-medium">
                      No invigilation duties scheduled for {selectedTeacherId} in {examTypeFilter} schedule.
                    </td>
                  </tr>
                ) : (
                  activeTeacherExams.map(item => {
                    const { officialDate, day } = formatExamDateWithDay(item.examDate, item.dayOfWeek);
                    const isPrimary = item.invigilator.toLowerCase().includes(selectedTeacherId.toLowerCase());
                    return (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td
                          onClick={() => handleOpenCellEdit(item, 'header')}
                          className="py-2.5 px-3 border-r border-black font-bold cursor-pointer hover:bg-blue-50"
                        >
                          <span>{officialDate}</span> <span className="text-slate-600">({day})</span>
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'slot')}
                          className="py-2.5 px-3 border-r border-black font-mono font-bold text-slate-900 cursor-pointer hover:bg-blue-50"
                        >
                          {item.timeSlot}
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'room')}
                          className="py-2.5 px-3 border-r border-black font-bold text-center cursor-pointer hover:bg-blue-50"
                        >
                          {item.roomCode}
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'course')}
                          className="py-2.5 px-3 border-r border-black font-mono font-extrabold text-slate-900 cursor-pointer hover:bg-blue-50"
                        >
                          {item.courseCode}
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'batch')}
                          className="py-2.5 px-3 border-r border-black cursor-pointer hover:bg-blue-50"
                        >
                          <div className="font-semibold text-slate-900">{item.courseTitle}</div>
                          <div className="text-[11px] font-bold text-[#990000]">
                            Batch {item.batch} ({getAcademicLevel(item.batch, academicSystem)})
                          </div>
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'invigilator')}
                          className="py-2.5 px-3 cursor-pointer hover:bg-blue-50"
                        >
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              isPrimary ? 'bg-black text-white' : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {isPrimary ? 'Chief Invigilator' : 'Co-Invigilator'}
                          </span>
                          {item.coInvigilators && isPrimary && (
                            <div className="text-[11px] text-slate-600 mt-1">
                              With: <strong className="text-red-700">{item.coInvigilators}</strong>
                            </div>
                          )}
                          {!isPrimary && (
                            <div className="text-[11px] text-slate-600 mt-1">
                              Chief: <strong>{item.invigilator}</strong>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 4: HALL & ROOM SEATING MATRIX (Capacity & Utilization View)
          ========================================================================= */}
      {activeView === 'room' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded p-4 shadow-xs print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                  <DoorOpen className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Select Examination Hall / Room:</span>
                </label>
                <select
                  value={selectedRoomId}
                  onChange={e => setSelectedRoomId(e.target.value)}
                  className="px-3 py-1.5 border border-slate-300 rounded font-bold text-xs text-slate-900 bg-white"
                >
                  {allExamRooms.map(r => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1 pt-4 flex-wrap">
                <span className="text-[10px] text-slate-400 font-bold mr-1">Quick:</span>
                {allExamRooms.map(r => (
                  <button
                    key={r}
                    onClick={() => setSelectedRoomId(r)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
                      selectedRoomId === r ? 'bg-indigo-700 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDownloadExcelTable('room-matrix-sheet', `Room_Allocation_${selectedRoomId.replace(/\s+/g, '_')}`)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-bold transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Matrix (.xls)</span>
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-bold hover:bg-slate-800 transition-colors shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Room Matrix</span>
              </button>
            </div>
          </div>

          <div
            id="room-matrix-sheet"
            className="bg-white border border-slate-400 p-8 shadow-sm overflow-x-auto print:border-none print:p-0 print:shadow-none mx-auto max-w-5xl"
          >
            <div className="text-center mb-6">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Department of {selectedDeptFilter}, BU</span>
              <h2 className="text-lg font-black text-black font-sans uppercase mt-1">
                Hall & Room Allocation Matrix • {selectedRoomId}
              </h2>
              <div className="text-xs font-bold text-indigo-900 bg-indigo-50 border border-indigo-200 inline-block px-3 py-0.5 rounded-full mt-1.5">
                Total Exams Scheduled in this Room: {activeRoomExams.length} Sessions
              </div>
            </div>

            <table className="w-full border-collapse text-xs text-black font-sans border border-black">
              <thead>
                <tr className="bg-slate-100 font-bold border-b border-black text-left">
                  <th className="py-2.5 px-3 border-r border-black w-36 font-bold">Date & Day</th>
                  <th className="py-2.5 px-3 border-r border-black w-36 font-bold">Time Slot</th>
                  <th className="py-2.5 px-3 border-r border-black w-28 font-bold">Course Code</th>
                  <th className="py-2.5 px-3 border-r border-black font-bold">Batch & Course</th>
                  <th className="py-2.5 px-3 border-r border-black w-24 text-center font-bold">Candidate Count</th>
                  <th className="py-2.5 px-3 font-bold w-48">Assigned Invigilators</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {activeRoomExams.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 font-medium">
                      No exams scheduled in {selectedRoomId} under active filters.
                    </td>
                  </tr>
                ) : (
                  activeRoomExams.map(item => {
                    const { officialDate, day } = formatExamDateWithDay(item.examDate, item.dayOfWeek);
                    return (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td
                          onClick={() => handleOpenCellEdit(item, 'header')}
                          className="py-2.5 px-3 border-r border-black font-bold cursor-pointer hover:bg-blue-50"
                        >
                          <span>{officialDate}</span> <span className="text-slate-600">({day})</span>
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'slot')}
                          className="py-2.5 px-3 border-r border-black font-mono font-bold text-slate-900 cursor-pointer hover:bg-blue-50"
                        >
                          {item.timeSlot}
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'course')}
                          className="py-2.5 px-3 border-r border-black font-mono font-extrabold text-slate-900 cursor-pointer hover:bg-blue-50"
                        >
                          {item.courseCode}
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'batch')}
                          className="py-2.5 px-3 border-r border-black cursor-pointer hover:bg-blue-50"
                        >
                          <div className="font-bold text-slate-900">Batch {item.batch} ({getAcademicLevel(item.batch, academicSystem)})</div>
                          <div className="text-[11px] text-slate-600">{item.courseTitle}</div>
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'studentCount')}
                          className="py-2.5 px-3 border-r border-black text-center font-black cursor-pointer hover:bg-blue-50"
                        >
                          {item.studentCount || 30}
                        </td>
                        <td
                          onClick={() => handleOpenCellEdit(item, 'invigilator')}
                          className="py-2.5 px-3 cursor-pointer hover:bg-blue-50"
                        >
                          <div className="font-bold text-slate-900">{item.invigilator}</div>
                          {item.coInvigilators && (
                            <div className="text-[11px] text-[#cc0000] font-bold">{item.coInvigilators}</div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 5: FULL ADMINISTRATIVE DATA TABLE (Interactive Management)
          ========================================================================= */}
      {activeView === 'table' && (
        <div className="bg-white border border-slate-300 rounded shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-50 font-bold text-slate-900">
                  <th className="py-2.5 px-4 w-36">Day & Date</th>
                  <th className="py-2.5 px-4 w-36">Time Slot</th>
                  <th className="py-2.5 px-4">Course Details</th>
                  <th className="py-2.5 px-4 w-36">Batch / Level</th>
                  <th className="py-2.5 px-4 w-32">Hall / Room</th>
                  <th className="py-2.5 px-4 w-48">Invigilators</th>
                  <th className="py-2.5 px-4 w-20 text-center">Students</th>
                  <th className="py-2.5 px-4 w-24 text-center">Type</th>
                  <th className="py-2.5 px-4 text-right w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredExams.map(item => {
                  const { officialDate, day } = formatExamDateWithDay(item.examDate, item.dayOfWeek);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td
                        onClick={() => handleOpenCellEdit(item, 'header')}
                        className="py-2.5 px-4 cursor-pointer hover:bg-blue-50/50"
                      >
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <span className="px-1.5 py-0.2 rounded bg-slate-200 text-slate-800 text-[10px] font-mono">
                            {item.dayNumber || 'Day'}
                          </span>
                          <span>{officialDate}</span>
                        </div>
                        <div className="text-[11px] font-semibold text-slate-500">{day}</div>
                      </td>

                      <td
                        onClick={() => handleOpenCellEdit(item, 'slot')}
                        className="py-2.5 px-4 font-mono font-bold text-slate-800 cursor-pointer hover:bg-blue-50/50"
                      >
                        {item.timeSlot}
                      </td>

                      <td
                        onClick={() => handleOpenCellEdit(item, 'course')}
                        className="py-2.5 px-4 cursor-pointer hover:bg-blue-50/50"
                      >
                        <span className="font-mono font-bold text-slate-900 uppercase">{item.courseCode}</span>
                        <div className="text-slate-600 font-medium">{item.courseTitle}</div>
                      </td>

                      <td
                        onClick={() => handleOpenCellEdit(item, 'batch')}
                        className="py-2.5 px-4 cursor-pointer hover:bg-blue-50/50"
                      >
                        <span className="font-extrabold text-[#990000]">
                          Batch {item.batch}
                        </span>
                        <div className="text-[11px] text-slate-500 font-medium">
                          {getAcademicLevel(item.batch, academicSystem)}
                        </div>
                      </td>

                      <td
                        onClick={() => handleOpenCellEdit(item, 'room')}
                        className="py-2.5 px-4 font-bold text-slate-900 cursor-pointer hover:bg-blue-50/50"
                      >
                        <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[11px]">
                          {item.roomCode}
                        </span>
                      </td>

                      <td
                        onClick={() => handleOpenCellEdit(item, 'invigilator')}
                        className="py-2.5 px-4 cursor-pointer hover:bg-blue-50/50"
                      >
                        <div className="font-bold text-slate-900">{item.invigilator}</div>
                        {item.coInvigilators && (
                          <div className="text-[11px] font-bold text-[#cc0000]">{item.coInvigilators}</div>
                        )}
                      </td>

                      <td
                        onClick={() => handleOpenCellEdit(item, 'studentCount')}
                        className="py-2.5 px-4 text-center font-bold text-slate-800 cursor-pointer hover:bg-blue-50/50"
                      >
                        {item.studentCount || 30}
                      </td>

                      <td className="py-2.5 px-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            item.sessionType === 'Final'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-purple-50 text-purple-700 border border-purple-200'
                          }`}
                        >
                          {item.sessionType || 'Midterm'}
                        </span>
                      </td>

                      <td className="py-2.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEditModal(item)}
                            className="p-1.5 rounded hover:bg-slate-200 text-slate-600 transition-colors"
                            title="Edit Full Slot"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[#990000]" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(item.id)}
                            className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-700 transition-colors"
                            title="Remove Exam"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          INTERACTIVE CELL EDIT POP-UP MODAL (User Requested!)
          ========================================================================= */}
      {cellEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border-2 border-slate-900 rounded-xl max-w-md w-full p-5 shadow-2xl relative">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-slate-900 text-white tracking-wider">
                    Quick Cell Editor
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">
                    {cellEdit.item.dayNumber} • {cellEdit.item.timeSlot}
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900 mt-1 flex items-center gap-1.5">
                  <Pencil className="w-4 h-4 text-[#990000]" />
                  <span>
                    {cellEdit.field === 'course' && 'Edit Course Details'}
                    {cellEdit.field === 'batch' && 'Edit Batch & Academic Level'}
                    {cellEdit.field === 'invigilator' && 'Edit Invigilators & Duty'}
                    {cellEdit.field === 'room' && 'Edit Exam Hall / Room'}
                    {cellEdit.field === 'studentCount' && 'Edit Candidate Headcount'}
                    {(cellEdit.field === 'slot' || cellEdit.field === 'header') && 'Edit Session & Schedule Timing'}
                  </span>
                </h3>
              </div>

              <button
                onClick={() => setCellEdit(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Context Badge */}
            <div className="my-3 py-1.5 px-3 bg-slate-50 border border-slate-200 rounded flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>
                Target: <strong className="text-slate-900">{cellEdit.item.courseCode}</strong> (Batch {cellEdit.item.batch})
              </span>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 text-[11px]">
                  {cellEdit.item.roomCode}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const itm = cellEdit.item;
                    setCellEdit(null);
                    handleOpenEditModal(itm);
                  }}
                  className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#990000] text-white hover:bg-[#7a0000] cursor-pointer flex items-center gap-1"
                >
                  <Edit3 className="w-2.5 h-2.5" />
                  <span>Full Edit</span>
                </button>
              </div>
            </div>

            {/* Form Fields Based on Clicked Cell */}
            <form onSubmit={handleSaveCellEdit} className="space-y-4 text-xs">
              {/* --- COURSE CELL EDIT --- */}
              {cellEdit.field === 'course' && (
                <div className="space-y-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Course Code *</label>
                    <input
                      ref={cellInputRef}
                      type="text"
                      required
                      value={cellInputCourseCode}
                      onChange={e => setCellInputCourseCode(e.target.value.toUpperCase())}
                      placeholder="e.g. CSE-3106"
                      className="w-full px-3 py-2 border border-slate-300 rounded font-mono font-bold uppercase text-slate-900 text-sm focus:outline-none focus:border-[#990000]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Course Title</label>
                    <input
                      type="text"
                      value={cellInputCourseTitle}
                      onChange={e => setCellInputCourseTitle(e.target.value)}
                      placeholder="e.g. Software Engineering Lab"
                      className="w-full px-3 py-2 border border-slate-300 rounded font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
                    />
                  </div>
                  {/* Quick Course Suggestions */}
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">Suggestions:</span>
                    <div className="flex flex-wrap gap-1">
                      {['CSE-3106', 'CSE-3203', 'CSE-3301', 'CSE-2301', 'CSE-2106', 'CSE-1303', 'CSE-1204', 'CSE-1105'].map(c => (
                        <button
                          type="button"
                          key={c}
                          onClick={() => setCellInputCourseCode(c)}
                          className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* --- BATCH CELL EDIT --- */}
              {cellEdit.field === 'batch' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Batch Number *</label>
                      <input
                        ref={cellInputRef}
                        type="text"
                        required
                        value={cellInputBatch}
                        onChange={e => setCellInputBatch(e.target.value)}
                        placeholder="e.g. 70"
                        className="w-full px-3 py-2 border border-slate-300 rounded font-black text-slate-900 text-sm text-center bg-[#ffff00] focus:outline-none focus:border-black"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Section</label>
                      <input
                        type="text"
                        value={cellInputSection}
                        onChange={e => setCellInputSection(e.target.value.toUpperCase())}
                        placeholder="e.g. A"
                        className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 text-center uppercase focus:outline-none focus:border-[#990000]"
                      />
                    </div>
                  </div>

                  <div className="p-2.5 bg-blue-50 border border-blue-200 rounded text-xs text-blue-900">
                    <span className="font-bold">Calculated Academic Level:</span>{' '}
                    <span className="font-extrabold">{getAcademicLevel(cellInputBatch, academicSystem)}</span>
                    <div className="text-[11px] text-blue-700 mt-0.5">
                      System: {academicSystem} Mode
                    </div>
                  </div>

                  {/* Quick Batch Presets */}
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">Quick Select Batch:</span>
                    <div className="flex flex-wrap gap-1">
                      {['65', '66', '67', '68', '69', '70', '71', '72', '73', '74', '75', '76'].map(b => (
                        <button
                          type="button"
                          key={b}
                          onClick={() => setCellInputBatch(b)}
                          className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            cellInputBatch === b ? 'bg-black text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                          }`}
                        >
                          B-{b}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* --- INVIGILATOR CELL EDIT --- */}
              {cellEdit.field === 'invigilator' && (
                <div className="space-y-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Chief Invigilator *</label>
                    <input
                      ref={cellInputRef}
                      type="text"
                      required
                      value={cellInputInvigilator}
                      onChange={e => setCellInputInvigilator(e.target.value)}
                      placeholder="e.g. Mahmud Naeem"
                      className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 focus:outline-none focus:border-[#990000]"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">
                        Co-Invigilator(s) <span className="text-red-600 font-black">(Red)</span>
                      </label>
                      <input
                        type="text"
                        value={cellInputCoInvigilators}
                        onChange={e => setCellInputCoInvigilators(e.target.value)}
                        placeholder="e.g. Khandaker Tanha Tasnia"
                        className="w-full px-3 py-2 border border-slate-300 rounded font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Initials</label>
                      <input
                        type="text"
                        value={cellInputInvigilatorCode}
                        onChange={e => setCellInputInvigilatorCode(e.target.value.toUpperCase())}
                        placeholder="MN"
                        className="w-full px-2 py-2 border border-slate-300 rounded font-bold text-center uppercase text-slate-900 focus:outline-none focus:border-[#990000]"
                      />
                    </div>
                  </div>

                  {/* Live Appearance Preview */}
                  <div className="p-2.5 bg-slate-100 rounded border border-slate-200 text-center font-bold text-xs">
                    <span className="text-slate-500 block text-[10px] font-normal mb-0.5">Cell Preview:</span>
                    <span>{cellInputInvigilator || 'Invigilator Name'}</span>
                    {cellInputCoInvigilators && (
                      <span className="text-[#cc0000] font-black">, {cellInputCoInvigilators}</span>
                    )}
                  </div>

                  {/* Quick Faculty Pick */}
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">Quick Select Faculty:</span>
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                      {allInvigilators.slice(0, 10).map(t => (
                        <button
                          type="button"
                          key={t.name}
                          onClick={() => {
                            setCellInputInvigilator(t.name);
                            if (t.code) setCellInputInvigilatorCode(t.code);
                          }}
                          className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800"
                        >
                          {t.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* --- ROOM CELL EDIT --- */}
              {cellEdit.field === 'room' && (
                <div className="space-y-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Exam Hall / Room Code *</label>
                    <input
                      ref={cellInputRef}
                      type="text"
                      required
                      value={cellInputRoomCode}
                      onChange={e => setCellInputRoomCode(e.target.value)}
                      placeholder="e.g. 1004, 1009, 1010 or B Hall Room-1"
                      className="w-full px-3 py-2 border border-slate-300 rounded font-black text-slate-900 focus:outline-none focus:border-[#990000]"
                    />
                  </div>

                  {/* Multi-Course Group Checkbox */}
                  {cellEdit.siblingsInRoom && cellEdit.siblingsInRoom.length > 1 && (
                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded flex items-start gap-2">
                      <input
                        type="checkbox"
                        id="applyGroup"
                        checked={cellApplyRoomToGroup}
                        onChange={e => setCellApplyRoomToGroup(e.target.checked)}
                        className="mt-0.5 rounded text-[#990000] focus:ring-[#990000]"
                      />
                      <label htmlFor="applyGroup" className="text-[11px] font-bold text-amber-900 leading-tight cursor-pointer">
                        Apply this room change to all {cellEdit.siblingsInRoom.length} courses sharing this merged room block:
                        <span className="block font-normal text-amber-800 mt-0.5">
                          ({cellEdit.siblingsInRoom.map(s => s.courseCode).join(', ')})
                        </span>
                      </label>
                    </div>
                  )}

                  {/* Quick Room Presets */}
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">Standard Exam Rooms:</span>
                    <div className="flex flex-wrap gap-1">
                      {['1004, 1009, 1010', 'B Hall Room-1', 'B Hall Room-2', '1004', '1009', '1010', 'Auditorium-01'].map(r => (
                        <button
                          type="button"
                          key={r}
                          onClick={() => setCellInputRoomCode(r)}
                          className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            cellInputRoomCode === r ? 'bg-indigo-700 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* --- STUDENT COUNT CELL EDIT --- */}
              {cellEdit.field === 'studentCount' && (
                <div className="space-y-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Candidate Headcount *</label>
                    <input
                      ref={cellInputRef}
                      type="number"
                      min="1"
                      required
                      value={cellInputStudentCount}
                      onChange={e => setCellInputStudentCount(parseInt(e.target.value, 10) || 0)}
                      className="w-full px-3 py-2 border border-slate-300 rounded font-black text-slate-900 text-lg text-center focus:outline-none focus:border-[#990000]"
                    />
                  </div>

                  {/* Quick Headcount Buttons */}
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">Presets:</span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {[30, 40, 45, 50, 55, 60].map(cnt => (
                        <button
                          type="button"
                          key={cnt}
                          onClick={() => setCellInputStudentCount(cnt)}
                          className={`px-3 py-1 rounded text-xs font-black ${
                            cellInputStudentCount === cnt ? 'bg-black text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                          }`}
                        >
                          {cnt}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setCellInputStudentCount(c => c + 5)}
                        className="px-2.5 py-1 rounded text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                      >
                        +5
                      </button>
                      <button
                        type="button"
                        onClick={() => setCellInputStudentCount(c => Math.max(5, c - 5))}
                        className="px-2.5 py-1 rounded text-xs font-bold bg-red-50 text-red-800 border border-red-200 hover:bg-red-100"
                      >
                        -5
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* --- SLOT / HEADER EDIT --- */}
              {(cellEdit.field === 'slot' || cellEdit.field === 'header') && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Day Tag *</label>
                      <input
                        type="text"
                        value={cellInputDayNumber}
                        onChange={e => setCellInputDayNumber(e.target.value)}
                        placeholder="Day 05"
                        className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 text-center"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Exam Date *</label>
                      <input
                        type="date"
                        value={cellInputExamDate}
                        onChange={e => setCellInputExamDate(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded font-bold font-mono text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Time Slot *</label>
                      <input
                        type="text"
                        value={cellInputTimeSlot}
                        onChange={e => setCellInputTimeSlot(e.target.value)}
                        placeholder="10:00 AM - 11:30 AM"
                        className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Program Shift</label>
                      <select
                        value={cellInputProgramType}
                        onChange={e => setCellInputProgramType(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 bg-white"
                      >
                        <option value="Day Program">Day Program</option>
                        <option value="Evening Program">Evening Program</option>
                      </select>
                    </div>
                  </div>

                  {/* Standard Slot Presets */}
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">Standard Time Presets:</span>
                    <div className="flex flex-wrap gap-1">
                      {['10:00 AM - 11:30 AM', '02:30 PM - 04:00 PM', '10:00 AM - 01:00 PM', '02:00 PM - 05:00 PM'].map(slot => (
                        <button
                          type="button"
                          key={slot}
                          onClick={() => setCellInputTimeSlot(slot)}
                          className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 hover:bg-slate-200 text-slate-800"
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    const itm = cellEdit.item;
                    setCellEdit(null);
                    handleOpenEditModal(itm);
                  }}
                  className="text-xs text-[#990000] font-bold hover:underline flex items-center gap-1"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Open Full Form</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCellEdit(null)}
                    className="px-3 py-1.5 border border-slate-300 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-[#009900] hover:bg-[#007a00] text-white rounded text-xs font-black shadow-xs flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save (Enter)</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          DELETE CONFIRMATION MODAL
          ========================================================================= */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-lg p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Confirm Exam Removal</h3>
            <div className="text-xs text-slate-600 mt-2">
              Are you sure you want to remove this examination schedule entry?
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-3 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold"
              >
                Delete Exam
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          FULL ADD / EDIT EXAM MODAL
          ========================================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border border-slate-300 rounded-lg max-w-xl w-full p-6 max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#990000] text-white uppercase">
                  {editingItem ? 'Edit Exam Slot' : 'Schedule Exam Slot'}
                </span>
                <h2 className="text-lg font-black text-slate-900 mt-0.5">
                  Examination Routine & Duty Assignment
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Conflict Warnings Alert */}
            {(conflictWarnings.invigilatorConflict || conflictWarnings.roomConflict) && (
              <div className="mt-3 p-3 rounded bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-amber-800">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Exam Schedule Conflict Alert</span>
                </div>
                {conflictWarnings.invigilatorConflict && (
                  <p className="ml-5 text-[11px] font-medium leading-relaxed">
                    • {conflictWarnings.invigilatorConflict}
                  </p>
                )}
                {conflictWarnings.roomConflict && (
                  <p className="ml-5 text-[11px] font-medium leading-relaxed">
                    • {conflictWarnings.roomConflict}
                  </p>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Academic System</label>
                  <select
                    value={formAcademicSystem}
                    onChange={e => setFormAcademicSystem(e.target.value as 'Trimester' | 'Semester')}
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 bg-white"
                  >
                    <option value="Trimester">Trimester System (3 Terms/Yr)</option>
                    <option value="Semester">Bi-Semester System (2 Terms/Yr)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Exam Type *</label>
                  <select
                    value={formSessionType}
                    onChange={e => setFormSessionType(e.target.value as ExamRoutineItem['sessionType'])}
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 bg-white"
                  >
                    <option value="Midterm">Mid Term Examination</option>
                    <option value="Final">Semester Final Examination</option>
                    <option value="Special">Special / Make-up Exam</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Department *</label>
                  <select
                    value={formDeptCode}
                    onChange={e => setFormDeptCode(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 bg-white"
                  >
                    {campusDepts.map(d => (
                      <option key={d.code} value={d.code}>
                        {d.code} - {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Institution</label>
                  <input
                    type="text"
                    value={formInstitution}
                    onChange={e => setFormInstitution(e.target.value.toUpperCase())}
                    placeholder="e.g. BU"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Day Tag *</label>
                  <input
                    type="text"
                    value={formDayNumber}
                    onChange={e => setFormDayNumber(e.target.value)}
                    placeholder="e.g. Day 05"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Exam Date *</label>
                  <input
                    type="date"
                    required
                    value={formExamDate}
                    onChange={e => setFormExamDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded font-mono font-bold text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Program Shift</label>
                  <select
                    value={formProgramType}
                    onChange={e => setFormProgramType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 bg-white"
                  >
                    <option value="Day Program">Day Program</option>
                    <option value="Evening Program">Evening Program</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Time Slot *</label>
                  <select
                    value={formTimeSlot}
                    onChange={e => setFormTimeSlot(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 bg-white"
                  >
                    <optgroup label="Midterm Slots (1.5 Hours)">
                      <option value="10:00 AM - 11:30 AM">10:00 AM - 11:30 AM (Morning)</option>
                      <option value="02:30 PM - 04:00 PM">02:30 PM - 04:00 PM (Afternoon)</option>
                      <option value="06:00 PM - 07:30 PM">06:00 PM - 07:30 PM (Evening)</option>
                    </optgroup>
                    <optgroup label="Semester Final Slots (3 Hours)">
                      <option value="10:00 AM - 01:00 PM">10:00 AM - 01:00 PM (Morning)</option>
                      <option value="02:00 PM - 05:00 PM">02:00 PM - 05:00 PM (Afternoon)</option>
                      <option value="06:00 PM - 09:00 PM">06:00 PM - 09:00 PM (Evening)</option>
                    </optgroup>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Course Code *</label>
                  <input
                    type="text"
                    required
                    value={formCourseCode}
                    onChange={e => setFormCourseCode(e.target.value.toUpperCase())}
                    placeholder="e.g. CSE-3106"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-mono font-bold uppercase text-slate-900 bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Course Title *</label>
                  <input
                    type="text"
                    required
                    value={formCourseTitle}
                    onChange={e => setFormCourseTitle(e.target.value)}
                    placeholder="e.g. Software Engineering Lab"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-medium text-slate-900 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Batch *</label>
                  <input
                    type="text"
                    required
                    value={formBatch}
                    onChange={e => setFormBatch(e.target.value)}
                    placeholder="e.g. 70"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-black text-slate-900 bg-white text-center"
                  />
                  <span className="text-[10px] text-slate-400 font-bold block mt-0.5">
                    Level: {getAcademicLevel(formBatch, formAcademicSystem)}
                  </span>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1 flex items-center justify-between">
                    <span>Hall / Room * (From DB)</span>
                    <span className="text-[10px] text-slate-400 font-normal">Click chips to add</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formRoomCode}
                    onChange={e => setFormRoomCode(e.target.value)}
                    placeholder="e.g. 1004, 1009, 1010 or B Hall Room-1"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 bg-white"
                  />
                  {/* Database room quick chips */}
                  <div className="mt-1 flex flex-wrap gap-1 items-center">
                    <span className="text-[10px] text-slate-400 font-bold">DB Rooms:</span>
                    {['1004, 1009, 1010', 'B Hall Room-1', 'B Hall Room-2', '1004', '1009', '1010', '1001', '302', 'Auditorium-1'].map(r => (
                      <button
                        type="button"
                        key={r}
                        onClick={() => {
                          if (!formRoomCode.trim()) setFormRoomCode(r);
                          else if (!formRoomCode.includes(r)) setFormRoomCode(`${formRoomCode}, ${r}`);
                        }}
                        className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                      >
                        +{r}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">No. of Student</label>
                  <input
                    type="number"
                    min="1"
                    value={formStudentCount}
                    onChange={e => setFormStudentCount(parseInt(e.target.value, 10) || 30)}
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 bg-white text-center"
                  />
                </div>
              </div>

              {/* 10 DISTINCT COLOR TAG PALETTE */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <label className="block font-bold text-slate-900 flex items-center justify-between text-xs">
                  <span>Slot Visual Color Tag (10 Distinguishable Colors)</span>
                  <span className="text-[10px] font-mono text-slate-500 font-normal">{formColorTag}</span>
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { hex: '#10b981', label: 'Emerald' },
                    { hex: '#3b82f6', label: 'Sky Blue' },
                    { hex: '#8b5cf6', label: 'Purple' },
                    { hex: '#f59e0b', label: 'Amber' },
                    { hex: '#ec4899', label: 'Pink' },
                    { hex: '#06b6d4', label: 'Cyan' },
                    { hex: '#6366f1', label: 'Indigo' },
                    { hex: '#f97316', label: 'Orange' },
                    { hex: '#14b8a6', label: 'Teal' },
                    { hex: '#84cc16', label: 'Lime' },
                  ].map(c => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setFormColorTag(c.hex)}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        formColorTag === c.hex ? 'ring-2 ring-offset-2 ring-slate-900 scale-110 shadow-sm' : 'hover:scale-105 opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.label}
                    >
                      {formColorTag === c.hex && <Check className="w-4 h-4 text-white stroke-[3]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                <div>
                  <label className="block font-bold text-slate-900 mb-1 flex items-center justify-between">
                    <span>Chief Invigilator *</span>
                    <span className="text-[10px] text-slate-500 font-normal">Select or type name</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={teacherSearchQuery || formInvigilator}
                      onChange={e => {
                        setTeacherSearchQuery(e.target.value);
                        setFormInvigilator(e.target.value);
                        setIsTeacherDropdownOpen(true);
                      }}
                      onFocus={() => setIsTeacherDropdownOpen(true)}
                      placeholder="Search teacher by name (e.g. Mahmud Naeem)..."
                      className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-semibold bg-white"
                    />

                    {isTeacherDropdownOpen && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-300 rounded shadow-xl z-50 max-h-44 overflow-y-auto divide-y divide-slate-100">
                        {campusTeachers.map(t => (
                          <button
                            type="button"
                            key={t.id}
                            onClick={() => handleSelectTeacher(t)}
                            className="w-full text-left px-3 py-2 hover:bg-slate-100 text-slate-800 text-xs font-medium flex justify-between"
                          >
                            <span>{t.name}</span>
                            <span className="text-[10px] font-mono text-slate-400">{t.facultyCode}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-900 mb-1">
                    Co-Invigilators / Assistants (Displayed in Red)
                  </label>
                  <input
                    type="text"
                    value={formCoInvigilators}
                    onChange={e => setFormCoInvigilators(e.target.value)}
                    placeholder="e.g. Khandaker Tanha Tasnia, Rokeya Khatun"
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-semibold bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-bold shadow-xs"
                >
                  {editingItem ? 'Save Changes' : 'Schedule Slot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* =========================================================================
          ADD CLEAN DATE SHEET MODAL
          ========================================================================= */}
      {isAddDateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border border-slate-300 rounded-lg max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">Add New Clean Date Sheet</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddDateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDateSheet} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Day Tag (e.g. Day 12) *</label>
                <input
                  type="text"
                  required
                  value={newDateSheetDayNumber}
                  onChange={e => setNewDateSheetDayNumber(e.target.value)}
                  placeholder="e.g. Day 12"
                  className="w-full px-3 py-2 border border-slate-300 rounded font-bold text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Exam Date *</label>
                <input
                  type="date"
                  required
                  value={newDateSheetDate}
                  onChange={e => setNewDateSheetDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded font-bold font-mono text-slate-900 bg-white"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddDateModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded text-slate-700 hover:bg-slate-50 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-bold flex items-center gap-1 shadow-xs cursor-pointer"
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

export default CentralAdminExamRoutinePage;
