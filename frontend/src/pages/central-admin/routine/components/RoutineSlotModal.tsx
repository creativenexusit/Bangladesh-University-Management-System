import React, { useMemo, useEffect, useState } from 'react';
import {
  X,
  AlertTriangle,
  DoorOpen,
  Clock,
  Calendar,
  Building,
  GraduationCap,
  Layers,
  BookOpen,
  UserCheck,
  Search,
  Check,
  Trash2,
  Loader2,
} from 'lucide-react';
import {
  useGetDepartmentsQuery,
  useGetAllBatchesQuery,
  useGetCurriculumQuery,
  useGetAllCoursesQuery,
} from '../../../../features/infrastructure/infrastructureApi';
import { getAdminCourses } from '../../../../features/admin/adminEntityStore';
import {
  ClassRoutineItem,
  TimeSlotConfig,
  TeacherFacultyItem,
} from '../types';
import { ConflictWarnings } from '../types';
import { DEPARTMENT_COLORS } from '../constants';

interface RoutineSlotModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: ClassRoutineItem | null;
  formRoomCode: string;
  formSlotId: string;
  formDayOfWeek: ClassRoutineItem['dayOfWeek'];
  formDeptCode: string;
  setFormDeptCode: (dept: string) => void;
  formBatch: string;
  setFormBatch: (batch: string) => void;
  formSection: string;
  setFormSection: (sec: string) => void;
  formCourseCode: string;
  setFormCourseCode: (code: string) => void;
  formCourseTitle: string;
  setFormCourseTitle: (title: string) => void;
  formTeacherName: string;
  setFormTeacherName: (name: string) => void;
  formTeacherCode: string;
  setFormTeacherCode: (code: string) => void;
  formColorTag: string;
  setFormColorTag: (color: string) => void;
  teacherSearchQuery: string;
  setTeacherSearchQuery: (q: string) => void;
  isTeacherDropdownOpen: boolean;
  setIsTeacherDropdownOpen: (open: boolean) => void;
  filteredTeachersForModal: TeacherFacultyItem[];
  conflictWarnings: ConflictWarnings;
  timeSlots: TimeSlotConfig[];
  campusDepts: { code: string; name: string }[];
  onSelectTeacher: (teacher: TeacherFacultyItem) => void;
  onSubmit: (e: React.FormEvent) => void;
  onDelete: (id: string) => void;
  deleteConfirmId: string | null;
  setDeleteConfirmId: (id: string | null) => void;
}

export const RoutineSlotModal: React.FC<RoutineSlotModalProps> = ({
  isOpen,
  onClose,
  editingItem,
  formRoomCode,
  formSlotId,
  formDayOfWeek,
  formDeptCode,
  setFormDeptCode,
  formBatch,
  setFormBatch,
  formSection,
  setFormSection,
  formCourseCode,
  setFormCourseCode,
  formCourseTitle,
  setFormCourseTitle,
  formTeacherName,
  setFormTeacherName,
  formTeacherCode,
  setFormTeacherCode,
  formColorTag,
  setFormColorTag,
  teacherSearchQuery,
  setTeacherSearchQuery,
  isTeacherDropdownOpen,
  setIsTeacherDropdownOpen,
  filteredTeachersForModal,
  conflictWarnings,
  timeSlots,
  campusDepts,
  onSelectTeacher,
  onSubmit,
  onDelete,
  deleteConfirmId,
  setDeleteConfirmId,
}) => {
  // Course selection mode: 'semester' (by default, batch's semester subjects) or 'search' (search all)
  const [courseMode, setCourseMode] = useState<'semester' | 'search'>('semester');
  // Course search state inside modal
  const [courseSearchQuery, setCourseSearchQuery] = useState('');
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);

  // 1. Fetch live departments from database
  const { data: deptsData } = useGetDepartmentsQuery(undefined, { skip: !isOpen });
  const allDepartments = useMemo(() => {
    if (deptsData?.departments && deptsData.departments.length > 0) {
      return deptsData.departments.map(d => ({
        code: d.shortCode,
        name: d.name,
      }));
    }
    return campusDepts;
  }, [deptsData, campusDepts]);

  // 2. Fetch live batches for the selected department from database
  const { data: batchesData, isFetching: isBatchesLoading } = useGetAllBatchesQuery(
    { deptCode: formDeptCode },
    { skip: !isOpen || !formDeptCode }
  );

  // Group & extract unique batches for this department (Cloning arrays to prevent frozen object mutation)
  const dbBatches = useMemo(() => {
    const map = new Map<string, { batchCode: string; batchName: string; currentSemester: number; sections: string[] }>();

    if (batchesData?.batches && batchesData.batches.length > 0) {
      batchesData.batches.forEach(b => {
        const code = (b.batchCode || b.batchName || '').trim();
        if (!code) return;
        const initialSections = Array.isArray(b.sections) && b.sections.length > 0 ? [...b.sections] : ['A'];
        const rawSem = Number(b.currentSemester) || 0;

        if (!map.has(code)) {
          map.set(code, {
            batchCode: code,
            batchName: b.batchName || `Batch ${code}`,
            currentSemester: rawSem,
            sections: initialSections,
          });
        } else {
          const existing = map.get(code)!;
          // Keep highest valid semester so Sem 12 is never overwritten by duplicate records
          if (rawSem > existing.currentSemester) {
            existing.currentSemester = rawSem;
          }
          if (Array.isArray(b.sections)) {
            b.sections.forEach(s => {
              if (!existing.sections.includes(s)) {
                existing.sections = [...existing.sections, s];
              }
            });
          }
        }
      });
    }

    // Default institutional batches for CSE if DB has none yet
    if (formDeptCode === 'CSE' && map.size === 0) {
      for (let num = 65; num <= 76; num++) {
        const code = num.toString();
        const sem = Math.max(1, Math.min(12, 76 - num + 1));
        map.set(code, {
          batchCode: code,
          batchName: `Batch ${code}`,
          currentSemester: sem,
          sections: ['A', 'B'],
        });
      }
    }

    // Fix any batch whose currentSemester is 0 using standard university batch progression formula (76 - batchNum + 1)
    map.forEach((val, code) => {
      if (!val.currentSemester || val.currentSemester < 1) {
        const num = parseInt(code, 10);
        if (!isNaN(num) && num >= 50 && num <= 90) {
          val.currentSemester = Math.max(1, Math.min(12, 76 - num + 1));
        } else {
          val.currentSemester = 1;
        }
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      a.batchCode.localeCompare(b.batchCode, undefined, { numeric: true })
    );
  }, [batchesData, formDeptCode]);

  // 3. Active batch object from DB to get its specific semester and sections
  const activeBatchObj = useMemo(() => {
    return dbBatches.find(b => b.batchCode === formBatch);
  }, [dbBatches, formBatch]);

  // Selected semester for curriculum subjects (defaults to selected batch's current semester, user can also switch)
  const [selectedSemester, setSelectedSemester] = useState<number>(1);

  // Sync selectedSemester whenever batch changes
  useEffect(() => {
    if (activeBatchObj?.currentSemester) {
      setSelectedSemester(activeBatchObj.currentSemester);
    } else {
      const num = parseInt(formBatch, 10);
      if (!isNaN(num) && num >= 50 && num <= 90) {
        setSelectedSemester(Math.max(1, Math.min(12, 76 - num + 1)));
      }
    }
  }, [activeBatchObj, formBatch]);

  // Available sections for the active batch
  const availableSections = useMemo(() => {
    if (activeBatchObj?.sections && activeBatchObj.sections.length > 0) {
      return activeBatchObj.sections;
    }
    return ['A', 'B'];
  }, [activeBatchObj]);

  // 4. Fetch Curriculum for the selected department
  const { data: curriculumData, isFetching: isCurriculumLoading } = useGetCurriculumQuery(
    formDeptCode,
    { skip: !isOpen || !formDeptCode }
  );

  // Fallback courses query
  const { data: coursesData } = useGetAllCoursesQuery(
    { deptCode: formDeptCode },
    { skip: !isOpen || !formDeptCode }
  );

  // Extract subjects specifically for the selected batch semester from Curriculum
  const batchSemesterCourses = useMemo(() => {
    const list: { code: string; title: string; credit?: number; type?: string; semesterLabel?: string }[] = [];
    const seen = new Set<string>();
    const targetSemNum = selectedSemester;

    // A. Primary: Department Curriculum structure (Semesters 1 to 18)
    if (curriculumData?.curriculum?.structure && curriculumData.curriculum.structure.length > 0) {
      const targetSem = curriculumData.curriculum.structure.find(s => s.semesterNumber === targetSemNum);
      if (targetSem && Array.isArray(targetSem.courses)) {
        targetSem.courses.forEach(c => {
          const code = (c.code || '').trim();
          if (code && !seen.has(code.toUpperCase())) {
            seen.add(code.toUpperCase());
            list.push({
              code,
              title: (c.title || code).trim(),
              credit: (c as any).credit || (c as any).credits,
              type: c.type,
              semesterLabel: (targetSem as any).semesterTitle || (targetSem as any).semesterTerm || `Semester ${targetSem.semesterNumber}`,
            });
          }
        });
      }
    }

    // B. Secondary: MongoDB Course collection matching semester
    if (coursesData?.courses && coursesData.courses.length > 0) {
      const semRegex = new RegExp(`(^|\\b)(${targetSemNum}|${targetSemNum}(st|nd|rd|th))(\\b|$)`, 'i');
      coursesData.courses.forEach(c => {
        const code = (c.code || '').trim();
        const semStr = (c.semester || '').toString();
        const termStr = (c.termCode || '').toString();
        const isMatch = semStr ? semRegex.test(semStr) : termStr.startsWith(`${Math.ceil(targetSemNum / 3)}.${((targetSemNum - 1) % 3) + 1}`);
        if (code && !seen.has(code.toUpperCase()) && (isMatch || list.length === 0)) {
          seen.add(code.toUpperCase());
          list.push({
            code,
            title: (c.title || code).trim(),
            credit: c.credits,
            type: c.type,
            semesterLabel: c.semester || `Semester ${targetSemNum}`,
          });
        }
      });
    }

    // C. Safety Fallback: adminEntityStore courses (ensures other departments never have 0 subjects)
    if (list.length === 0) {
      const adminCourses = getAdminCourses();
      const semRegex = new RegExp(`(^|\\b)(${targetSemNum}|${targetSemNum}(st|nd|rd|th))(\\b|$)`, 'i');
      const deptMatches = adminCourses.filter(c => c.deptCode === formDeptCode);
      const semMatches = deptMatches.filter(c => semRegex.test(c.semester || ''));
      const pool = semMatches.length > 0 ? semMatches : deptMatches;

      pool.forEach(c => {
        const code = (c.courseCode || '').trim();
        if (code && !seen.has(code.toUpperCase())) {
          seen.add(code.toUpperCase());
          list.push({
            code,
            title: (c.title || code).trim(),
            credit: c.credits,
            type: c.type,
            semesterLabel: c.semester || `Semester ${targetSemNum}`,
          });
        }
      });
    }

    return list;
  }, [curriculumData, coursesData, selectedSemester, formDeptCode]);

  // Extract all courses from department Curriculum for search
  const curriculumCourses = useMemo(() => {
    const list: { code: string; title: string; semesterLabel?: string }[] = [];
    const seen = new Set<string>();

    if (curriculumData?.curriculum?.structure) {
      curriculumData.curriculum.structure.forEach(sem => {
        sem.courses?.forEach(c => {
          const cleanCode = (c.code || '').trim();
          if (cleanCode && !seen.has(cleanCode.toUpperCase())) {
            seen.add(cleanCode.toUpperCase());
            list.push({
              code: cleanCode,
              title: c.title || cleanCode,
              semesterLabel: (sem as any).semesterLabel || sem.semesterTitle || sem.semesterTerm || (sem.semesterNumber ? `Semester ${sem.semesterNumber}` : undefined),
            });
          }
        });
      });
    }

    // Fallback if curriculum structure is empty
    if (list.length === 0 && coursesData?.courses) {
      coursesData.courses.forEach(c => {
        const cleanCode = (c.code || '').trim();
        if (cleanCode && !seen.has(cleanCode.toUpperCase())) {
          seen.add(cleanCode.toUpperCase());
          list.push({
            code: cleanCode,
            title: c.title || cleanCode,
          });
        }
      });
    }

    // Fallback from adminEntityStore
    if (list.length === 0) {
      const adminCourses = getAdminCourses();
      adminCourses
        .filter(c => c.deptCode === formDeptCode)
        .forEach(c => {
          const cleanCode = (c.courseCode || '').trim();
          if (cleanCode && !seen.has(cleanCode.toUpperCase())) {
            seen.add(cleanCode.toUpperCase());
            list.push({
              code: cleanCode,
              title: c.title || cleanCode,
              semesterLabel: c.semester,
            });
          }
        });
    }

    return list.sort((a, b) => a.code.localeCompare(b.code));
  }, [curriculumData, coursesData, formDeptCode]);

  // Search filtered curriculum courses
  const filteredCurriculumCourses = useMemo(() => {
    if (!courseSearchQuery.trim()) return curriculumCourses;
    const q = courseSearchQuery.toLowerCase();
    return curriculumCourses.filter(c =>
      c.code.toLowerCase().includes(q) || c.title.toLowerCase().includes(q)
    );
  }, [curriculumCourses, courseSearchQuery]);

  // Auto-select batch semester course when batch/semester changes in 'semester' mode
  useEffect(() => {
    if (!isOpen) return;
    if (courseMode === 'semester' && batchSemesterCourses.length > 0 && !editingItem) {
      const exists = batchSemesterCourses.some(c => c.code === formCourseCode);
      if (!exists) {
        setFormCourseCode(batchSemesterCourses[0].code);
        setFormCourseTitle(batchSemesterCourses[0].title);
      }
    }
  }, [batchSemesterCourses, courseMode, isOpen, editingItem]);

  // When dbBatches load for the selected department, ensure formBatch points to a valid batch
  useEffect(() => {
    if (!isOpen) return;
    if (dbBatches.length > 0) {
      const exists = dbBatches.some(b => b.batchCode === formBatch);
      if (!exists) {
        setFormBatch(dbBatches[0].batchCode);
        const firstSec = dbBatches[0].sections[0] || 'A';
        setFormSection(firstSec);
      }
    }
  }, [dbBatches, isOpen]);

  // When availableSections change, ensure formSection is valid
  useEffect(() => {
    if (!isOpen) return;
    if (availableSections.length > 0 && !availableSections.includes(formSection)) {
      setFormSection(availableSections[0]);
    }
  }, [availableSections, isOpen]);

  // Reset search query when editing item changes
  useEffect(() => {
    if (editingItem) {
      setCourseSearchQuery(
        editingItem.courseTitle ? `${editingItem.courseCode}: ${editingItem.courseTitle}` : editingItem.courseCode
      );
    } else {
      setCourseSearchQuery('');
    }
  }, [editingItem, isOpen]);

  // Find slot object for label
  const slotObj = useMemo(() => {
    return timeSlots.find(s => s.id === formSlotId);
  }, [timeSlots, formSlotId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg my-8 animate-in fade-in zoom-in-95">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 bg-slate-50/50 rounded-t-xl">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {editingItem ? 'Edit Class Assignment' : 'Assign Class to Spreadsheet'}
            </h3>
            <p className="text-[11px] text-slate-500">
              Department Curriculum & Batch Sync
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={onSubmit} className="p-4 space-y-2.5 text-xs">
          {/* Conflict Warnings */}
          {(conflictWarnings.teacherConflict || conflictWarnings.roomConflict) && (
            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg space-y-0.5">
              <div className="flex items-center gap-1.5 text-amber-800 font-bold">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="text-xs">Scheduling Conflict Warning</span>
              </div>
              {conflictWarnings.teacherConflict && (
                <p className="text-amber-700 text-[11px] pl-4">• {conflictWarnings.teacherConflict}</p>
              )}
              {conflictWarnings.roomConflict && (
                <p className="text-amber-700 text-[11px] pl-4">• {conflictWarnings.roomConflict}</p>
              )}
            </div>
          )}

          {/* Values only on same line: Room • Time • Day */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs font-mono font-bold text-slate-800">
            <span className="bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs text-slate-900">
              {formRoomCode}
            </span>
            <span className="text-slate-300 font-normal">•</span>
            <span className="bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs text-slate-900">
              {slotObj ? slotObj.label : formSlotId}
            </span>
            <span className="text-slate-300 font-normal">•</span>
            <span className="bg-red-50 text-[#990000] px-2 py-0.5 rounded border border-red-200 shadow-2xs font-extrabold font-sans">
              {formDayOfWeek}
            </span>
          </div>

          {/* Dept, Batch, Section - ALL ON THE SAME LINE */}
          <div className="grid grid-cols-3 gap-2 p-2 bg-slate-50/70 border border-slate-200 rounded-lg">
            {/* 1. Department (Short Form) */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-0.5 flex items-center gap-1">
                <Building className="w-3 h-3 text-[#990000]" />
                <span>Dept</span>
              </label>
              <select
                value={formDeptCode}
                onChange={e => {
                  const dept = e.target.value;
                  setFormDeptCode(dept);
                  setCourseSearchQuery('');
                  if (DEPARTMENT_COLORS[dept]) {
                    setFormColorTag(DEPARTMENT_COLORS[dept].bg);
                  }
                }}
                className="w-full px-2 py-1.5 border border-slate-300 rounded-md font-bold text-slate-900 bg-white focus:outline-none focus:border-[#990000] cursor-pointer shadow-2xs text-xs"
              >
                {allDepartments.map(d => (
                  <option key={d.code} value={d.code}>
                    {d.code}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Batch (from DB) */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-0.5 flex items-center gap-1">
                <GraduationCap className="w-3 h-3 text-[#990000]" />
                <span>Batch</span>
                {isBatchesLoading && <Loader2 className="w-3 h-3 animate-spin text-slate-400 ml-1" />}
              </label>

              {dbBatches.length > 0 ? (
                <select
                  value={formBatch}
                  onChange={e => {
                    const selected = e.target.value;
                    setFormBatch(selected);
                    const bObj = dbBatches.find(b => b.batchCode === selected);
                    if (bObj) {
                      if (bObj.sections && bObj.sections.length > 0) {
                        setFormSection(bObj.sections[0]);
                      }
                      if (bObj.currentSemester) {
                        setSelectedSemester(bObj.currentSemester);
                      }
                    }
                  }}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded-md font-bold text-slate-900 bg-white focus:outline-none focus:border-[#990000] cursor-pointer shadow-2xs text-xs"
                >
                  {dbBatches.map(b => (
                    <option key={b.batchCode} value={b.batchCode}>
                      Batch {b.batchCode} {b.currentSemester ? `(Sem ${b.currentSemester})` : ''}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={formBatch}
                  onChange={e => setFormBatch(e.target.value)}
                  placeholder="Batch (e.g. 65)"
                  className="w-full px-2 py-1.5 border border-slate-300 rounded-md font-bold text-slate-900 bg-white focus:outline-none focus:border-[#990000] text-xs"
                />
              )}
            </div>

            {/* 3. Section (from DB batch) */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-0.5 flex items-center gap-1">
                <Layers className="w-3 h-3 text-[#990000]" />
                <span>Section</span>
              </label>

              {availableSections.length > 1 ? (
                <select
                  value={formSection}
                  onChange={e => setFormSection(e.target.value)}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded-md font-bold text-slate-900 bg-white focus:outline-none focus:border-[#990000] cursor-pointer shadow-2xs text-xs"
                >
                  {availableSections.map(sec => (
                    <option key={sec} value={sec}>
                      Sec {sec}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="flex items-center gap-1">
                  {availableSections.map(sec => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setFormSection(sec)}
                      className="px-2.5 py-1.5 rounded-md text-xs font-bold bg-[#990000] text-white border border-[#990000] shadow-xs cursor-pointer w-full text-center"
                    >
                      Sec {sec}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 3. Curriculum Course Selection (Default Batch Semester with Search Switch on same line) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between flex-wrap gap-1.5">
              <div className="flex items-center gap-1 font-bold text-slate-700">
                <BookOpen className="w-3.5 h-3.5 text-[#990000]" />
                <span className="text-[11px]">
                  {courseMode === 'semester'
                    ? `Sem ${selectedSemester} Subjects (${formDeptCode})`
                    : `Search Curriculum Courses (${formDeptCode})`}
                </span>
                {courseMode === 'semester' && (
                  <select
                    value={selectedSemester}
                    onChange={e => setSelectedSemester(Number(e.target.value))}
                    className="bg-white border border-slate-200 rounded px-1 py-0.5 text-[11px] font-bold text-[#990000] cursor-pointer shadow-2xs focus:outline-none"
                    title="Switch semester"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map(num => (
                      <option key={num} value={num}>
                        Sem {num} {activeBatchObj && activeBatchObj.currentSemester === num ? `(Batch ${formBatch})` : ''}
                      </option>
                    ))}
                  </select>
                )}
                {courseMode === 'semester' && batchSemesterCourses.length > 0 && (
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1 py-0.2 rounded font-bold border border-emerald-200">
                    {batchSemesterCourses.length} Subjects
                  </span>
                )}
                {isCurriculumLoading && <Loader2 className="w-3 h-3 animate-spin text-slate-400 ml-1" />}
              </div>

              {/* Same-line Switch: Select (Batch Sem) vs Search */}
              <div className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setCourseMode('semester')}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${courseMode === 'semester'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-700'
                    }`}
                  title="Show subjects for selected batch semester"
                >
                  Sem Subjects
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCourseMode('search');
                    setIsCourseDropdownOpen(true);
                  }}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer flex items-center gap-0.5 ${courseMode === 'search'
                      ? 'bg-[#990000] text-white shadow-2xs'
                      : 'text-slate-500 hover:text-slate-700'
                    }`}
                  title="Search any course across curriculum"
                >
                  <Search className="w-2.5 h-2.5" />
                  <span>Search</span>
                </button>
              </div>
            </div>

            {/* Mode 1: Default Batch Semester Subjects Dropdown */}
            {courseMode === 'semester' ? (
              <div>
                {batchSemesterCourses.length > 0 ? (
                  <select
                    value={formCourseCode}
                    onChange={e => {
                      const selectedCode = e.target.value;
                      setFormCourseCode(selectedCode);
                      const c = batchSemesterCourses.find(item => item.code === selectedCode) || curriculumCourses.find(item => item.code === selectedCode);
                      if (c) {
                        setFormCourseTitle(c.title);
                      }
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md font-bold text-slate-900 bg-white focus:outline-none focus:border-[#990000] cursor-pointer shadow-2xs text-xs"
                  >
                    <option value="">-- Select Subject (Sem {selectedSemester} • {batchSemesterCourses.length} Subjects) --</option>
                    {batchSemesterCourses.map(c => (
                      <option key={c.code} value={c.code}>
                        {c.code}: {c.title} {c.credit ? `(${c.credit} cr)` : ''}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-2 bg-amber-50 border border-amber-200 rounded-md text-amber-800 text-xs flex items-center justify-between">
                    <span>No pre-configured subjects for Semester {selectedSemester}.</span>
                    <button
                      type="button"
                      onClick={() => setCourseMode('search')}
                      className="text-[#990000] font-bold underline text-xs cursor-pointer"
                    >
                      Search all curriculum courses
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Mode 2: Search Across All Curriculum Courses */
              <div className="relative">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={courseSearchQuery}
                    onChange={e => {
                      setCourseSearchQuery(e.target.value);
                      setIsCourseDropdownOpen(true);
                    }}
                    onFocus={() => setIsCourseDropdownOpen(true)}
                    placeholder="Search course code or subject title..."
                    className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded-md font-semibold text-slate-800 bg-white focus:outline-none focus:border-[#990000]"
                  />
                </div>

                {/* Course Dropdown */}
                {isCourseDropdownOpen && filteredCurriculumCourses.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 max-h-52 overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-xl z-30 p-1">
                    {filteredCurriculumCourses.map(c => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setFormCourseCode(c.code);
                          setFormCourseTitle(c.title);
                          setCourseSearchQuery(`${c.code}: ${c.title}`);
                          setIsCourseDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded hover:bg-slate-50 flex items-center justify-between text-xs transition-colors cursor-pointer border-b border-slate-50 last:border-b-0"
                      >
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900 font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">
                              {c.code}
                            </span>
                            <span className="font-bold text-slate-800">{c.title}</span>
                          </div>
                          {c.semesterLabel && (
                            <span className="text-[10px] text-slate-400 mt-0.5">
                              {c.semesterLabel}
                            </span>
                          )}
                        </div>
                        {formCourseCode === c.code && (
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Course Code & Title explicit fields */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Course Code</label>
                <input
                  type="text"
                  required
                  value={formCourseCode}
                  onChange={e => setFormCourseCode(e.target.value)}
                  placeholder="Code (e.g. CSE-1101)"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-semibold text-slate-800 focus:outline-none focus:border-[#990000]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Subject / Course Name</label>
                <input
                  type="text"
                  value={formCourseTitle}
                  onChange={e => setFormCourseTitle(e.target.value)}
                  placeholder="Subject (e.g. Intro to CS)"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-semibold text-slate-800 focus:outline-none focus:border-[#990000]"
                />
              </div>
            </div>
          </div>

          {/* 4. Teacher / Faculty Selection */}
          <div>
            <label className="block font-bold text-slate-700 mb-0.5 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-[#990000]" />
              <span>Assigned Teacher / Faculty</span>
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={formTeacherName}
                onChange={e => {
                  setFormTeacherName(e.target.value);
                  setTeacherSearchQuery(e.target.value);
                  setIsTeacherDropdownOpen(true);
                }}
                onFocus={() => setIsTeacherDropdownOpen(true)}
                placeholder="Type or select faculty name..."
                className="w-full px-3 py-1.5 border border-slate-300 rounded font-semibold text-slate-800 focus:outline-none focus:border-[#990000]"
              />

              {isTeacherDropdownOpen && filteredTeachersForModal.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-white border border-slate-200 rounded shadow-lg z-30 p-1">
                  {filteredTeachersForModal.map(t => (
                    <button
                      key={t.id || t.facultyCode}
                      type="button"
                      onClick={() => onSelectTeacher(t)}
                      className="w-full text-left px-2.5 py-1.5 rounded hover:bg-slate-50 flex items-center justify-between text-xs cursor-pointer"
                    >
                      <div>
                        <span className="font-bold text-slate-900">{t.name}</span>
                        <span className="text-[10px] text-slate-500 ml-1.5">
                          ({t.designation || 'Faculty'})
                        </span>
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {t.facultyCode || t.deptCode}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Teacher Code (Initials) & Color Tag */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-700 mb-0.5">Teacher Initials / Code</label>
              <input
                type="text"
                value={formTeacherCode}
                onChange={e => setFormTeacherCode(e.target.value)}
                placeholder="e.g. AW, MSI, SB"
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-semibold text-slate-800 focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-0.5">Color Tag</label>
              <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                {['#00E676', '#FF7043', '#FB8C00', '#D4E157', '#81D4FA', '#FFE082', '#CE93D8', '#93d8c3ff'].map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setFormColorTag(c)}
                    className={`w-7 h-7 rounded-md border transition-all cursor-pointer ${
                      formColorTag === c
                        ? 'ring-2 ring-slate-900 scale-110 shadow-sm'
                        : 'hover:scale-105 opacity-90 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c, borderColor: '#00000025' }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            {editingItem ? (
              deleteConfirmId === editingItem.id ? (
                <div className="flex items-center gap-1">
                  <span className="text-[11px] text-red-600 font-bold">Confirm delete?</span>
                  <button
                    type="button"
                    onClick={() => onDelete(editingItem.id)}
                    className="px-2 py-1 bg-red-600 text-white rounded text-[10px] font-bold cursor-pointer"
                  >
                    Yes, Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmId(null)}
                    className="px-2 py-1 border border-slate-300 rounded text-[10px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(editingItem.id)}
                  className="px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 rounded text-xs font-bold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 inline mr-1" />
                  Clear Slot
                </button>
              )
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 border border-slate-300 rounded text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                {editingItem ? 'Save Changes' : 'Assign to Routine'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
