import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import {
  DepartmentCourseAssignment,
  getDepartmentCourseAssignments,
  saveBulkDepartmentCourseAssignments,
  saveDepartmentCourseAssignment,
  deleteDepartmentCourseAssignment,
  deleteCourseAssignmentByCode,
  deleteAllDepartmentCourseAssignments,
  getDepartmentBatches,
  getAdminTeachers,
  getDepartmentCurriculumCourses,
} from '../../features/admin/adminEntityStore';
import {
  useGetCurriculumQuery,
  useGetAllBatchesQuery,
  useGetDepartmentsQuery,
  Department,
  Batch as ApiBatch,
} from '../../features/infrastructure/infrastructureApi';
import { useGetTeachersQuery } from '../../features/identity/identityApi';
import {
  useAssignCourseMutation,
  useDeleteAllAssignmentsMutation,
  useDeleteAssignmentMutation,
  useDeleteBatchAssignmentsMutation,
  useGetAssignmentsByDeptQuery,
} from '../../features/academics/academicsApi';
import { DepartmentSwitcher, DEPARTMENTS_DATA } from './components/DepartmentSwitcher';
import {
  BookOpen,
  CheckCircle2,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  ChevronDown,
  Layers,
  Check,
  AlertCircle,
  Save,
  BookMarked,
  School,
  AlertTriangle,
  RotateCcw,
  ShieldAlert,
  UserMinus,
  Globe,
} from 'lucide-react';

export const YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  '6th Year',
] as const;

export const YEAR_TERMS_MAP: Record<string, string[]> = {
  '1st Year': ['1.1', '1.2', '1.3'],
  '2nd Year': ['2.1', '2.2', '2.3'],
  '3rd Year': ['3.1', '3.2', '3.3'],
  '4th Year': ['4.1', '4.2', '4.3'],
  '5th Year': ['5.1', '5.2', '5.3'],
  '6th Year': ['6.1', '6.2', '6.3'],
};

/**
 * Maps numeric semester to Year and Term.
 * User example:
 * - currentSemester: 2 -> 1st Year, Term 1.2
 * - currentSemester: 5 -> 3rd Year, Term 3.2
 */
export const mapSemesterToYearAndTerm = (sem: number): { year: string; termCode: string } => {
  switch (sem) {
    case 1:
      return { year: '1st Year', termCode: '1.1' };
    case 2:
      return { year: '1st Year', termCode: '1.2' };
    case 3:
      return { year: '2nd Year', termCode: '2.1' };
    case 4:
      return { year: '2nd Year', termCode: '2.2' };
    case 5:
      return { year: '3rd Year', termCode: '3.2' }; // User requirement: "zodi 5 3.2 match kore"
    case 6:
      return { year: '3rd Year', termCode: '3.2' };
    case 7:
      return { year: '4th Year', termCode: '4.1' };
    case 8:
      return { year: '4th Year', termCode: '4.2' };
    case 9:
      return { year: '5th Year', termCode: '5.1' };
    case 10:
      return { year: '5th Year', termCode: '5.2' };
    case 11:
      return { year: '6th Year', termCode: '6.1' };
    case 12:
      return { year: '6th Year', termCode: '6.2' };
    default:
      return { year: '1st Year', termCode: '1.1' };
  }
};

export const getSemesterOrdinal = (sem: number): string => {
  const ordinals = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
  return sem >= 1 && sem <= 12 ? `${ordinals[sem]} Semester` : `Semester ${sem}`;
};

interface CourseDraftRow {
  id: string;
  courseCode: string;
  courseTitle: string;
  credits: number;
  type: 'Theory' | 'Lab' | 'Project';
  teacherId?: string;
  teacherName?: string;
  teacherCode?: string;
  teacherDesignation?: string;
  teacherDept?: string;
  isOffered: boolean;
  assignmentId?: string;
}

export const DepartmentRegistrationPage: React.FC = () => {
  const { deptmentshort, deptCode } = useParams<{ deptmentshort?: string; deptCode?: string }>();
  const rawUrlDept = (deptmentshort || deptCode || '').toLowerCase().trim();

  const auth = useAppSelector((state) => state.auth);
  const isAdmin =
    auth.user?.role === 'CENTRAL_ADMIN' ||
    (auth.user?.role as string) === 'ADMIN' ||
    (auth.user?.role as string) === 'SUPER_ADMIN';

  // ── 1. Dynamic Departments Query from DB ──────────────────────────────────
  const { data: deptsData, refetch: refetchDepts } = useGetDepartmentsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const liveDepartments: Department[] = useMemo(() => {
    return (
      deptsData?.departments ||
      (deptsData as any)?.data ||
      (Array.isArray(deptsData) ? (deptsData as Department[]) : [])
    );
  }, [deptsData]);

  // Match Department Document from live MongoDB Atlas using the URL department parameter
  const matchedDeptDoc = useMemo(() => {
    if (!rawUrlDept) {
      return liveDepartments[0] || null;
    }
    return (
      liveDepartments.find(
        (d) =>
          (d.shortCode || d.code || '').toLowerCase() === rawUrlDept ||
          d.name?.toLowerCase().includes(rawUrlDept)
      ) || null
    );
  }, [liveDepartments, rawUrlDept]);

  // Active Department is ALWAYS dynamically taken from URL or matched DB document
  const activeDept = useMemo(() => {
    if (matchedDeptDoc) {
      return (matchedDeptDoc.shortCode || matchedDeptDoc.code || '').toUpperCase().trim();
    }
    if (rawUrlDept) {
      return rawUrlDept.toUpperCase();
    }
    return 'CSE';
  }, [matchedDeptDoc, rawUrlDept]);

  const activeDeptId = matchedDeptDoc?._id || '';

  // Department metadata for UI display
  const currentDept = useMemo(() => {
    const fromStatic = DEPARTMENTS_DATA[activeDept.toLowerCase()];
    return {
      code: activeDept.toLowerCase(),
      shortName: activeDept,
      name: matchedDeptDoc?.name || fromStatic?.name || `Department of ${activeDept}`,
      accentColor: (fromStatic as any)?.accentColor || '#8E040D',
    };
  }, [activeDept, matchedDeptDoc]);

  // ── 2. Live Batches Query from DB (Deduplicated with merged sections) ──────
  const { data: apiBatchesData } = useGetAllBatchesQuery(
    activeDeptId ? { departmentId: activeDeptId } : { deptCode: activeDept },
    { refetchOnMountOrArgChange: true }
  );

  const availableBatches = useMemo(() => {
    const apiList: ApiBatch[] = apiBatchesData?.batches || [];
    const localList = getDepartmentBatches(activeDept);

    const map = new Map<string, {
      id: string;
      deptCode: string;
      batchNumber: string;
      displayName: string;
      currentSemester: number;
      sections: string[];
      studentCount: number;
      status: string;
    }>();

    const addBatch = (bNum: string, id: string, name: string, sem: number, secs: string[], stCount: number, status: string) => {
      const cleanNum = bNum.trim().toUpperCase();
      if (!cleanNum) return;
      const cleanSecs = Array.isArray(secs) ? secs.map((s) => s.trim().toUpperCase()).filter(Boolean) : [];
      if (!map.has(cleanNum)) {
        map.set(cleanNum, {
          id: id || cleanNum,
          deptCode: activeDept,
          batchNumber: cleanNum,
          displayName: name || `Batch ${cleanNum}`,
          currentSemester: Number(sem) || 1,
          sections: cleanSecs.length > 0 ? cleanSecs : ['A'],
          studentCount: stCount || 0,
          status: status || 'Active',
        });
      } else {
        const item = map.get(cleanNum)!;
        cleanSecs.forEach((sec) => {
          if (!item.sections.includes(sec)) item.sections.push(sec);
        });
        if (sem && sem > item.currentSemester) {
          item.currentSemester = sem;
        }
      }
    };

    // 1. From API Batches
    apiList.forEach((b) => {
      const bDeptId = typeof b.departmentId === 'object' ? (b.departmentId as any)?._id : b.departmentId;
      const bDeptCode = typeof b.departmentId === 'object' ? (b.departmentId as any)?.shortCode : '';

      // Strictly guard against batches belonging to another department
      if (bDeptCode && bDeptCode.toUpperCase() !== activeDept) return;
      if (activeDeptId && bDeptId && String(bDeptId) !== String(activeDeptId)) return;

      const matchesDept =
        (activeDeptId && String(bDeptId) === String(activeDeptId)) ||
        (bDeptCode && bDeptCode.toUpperCase() === activeDept) ||
        (b.batchName && b.batchName.toLowerCase().includes(activeDept.toLowerCase()));

      if (matchesDept) {
        const bNum = b.batchCode || b.batchName.replace(/[^0-9]/g, '') || b.batchName;
        addBatch(bNum, b._id, b.batchName, b.currentSemester || 1, b.sections || ['A'], b.studentCount || 0, b.status || 'Active');
      }
    });

    // 2. From local batches if empty
    if (map.size === 0) {
      localList.forEach((b) => {
        const semNum = parseInt(b.currentSemester?.toString().replace(/[^0-9]/g, '') || '1', 10);
        addBatch(b.batchNumber, b.id, `Batch ${b.batchNumber}`, semNum || 1, b.sections || ['A'], b.studentCount || 40, b.status || 'Active');
      });
    }

    const arr = Array.from(map.values());
    return arr.sort((a, b) => {
      const numA = Number(a.batchNumber);
      const numB = Number(b.batchNumber);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return a.batchNumber.localeCompare(b.batchNumber);
    });
  }, [apiBatchesData, activeDept, activeDeptId]);

  // ── 3. Live Teachers Query from DB ────────────────────────────────────────
  const { data: apiTeachersData } = useGetTeachersQuery(undefined);
  const availableTeachers = useMemo(() => {
    const list: any[] = (apiTeachersData as any)?.teachers || (Array.isArray(apiTeachersData) ? apiTeachersData : []);
    const localTeachers = getAdminTeachers();

    if (list && list.length > 0) {
      return list
        .map((t: any) => {
          const rawDept =
            t.departmentId?.shortCode ||
            t.department?.shortCode ||
            (typeof t.departmentId?.name === 'string' ? t.departmentId.name : '') ||
            (typeof t.department === 'string' ? t.department : '') ||
            '';
          const deptCode = rawDept.toUpperCase().trim() || 'CSE';
          const deptName = t.departmentId?.name || t.department?.name || deptCode;
          const isCurrentDept = deptCode === activeDept;

          const initials =
            t.initials ||
            t.facultyCode ||
            (t.userId?.name
              ? t.userId.name
                  .split(' ')
                  .map((p: string) => p[0])
                  .join('')
                  .slice(0, 3)
                  .toUpperCase()
              : 'FC');

          return {
            id: t._id || t.id,
            name: t.userId?.name || t.name || 'Faculty Member',
            initials,
            designation: t.designation || 'Lecturer',
            deptCode,
            deptName,
            isCurrentDept,
            email: t.userId?.email || t.officialEmail || '',
          };
        })
        .sort((a, b) => {
          // Current department faculty first
          if (a.isCurrentDept !== b.isCurrentDept) {
            return a.isCurrentDept ? -1 : 1;
          }
          if (a.deptCode !== b.deptCode) {
            return a.deptCode.localeCompare(b.deptCode);
          }
          return a.name.localeCompare(b.name);
        });
    }

    return localTeachers
      .map((t) => {
        const deptCode = (t.deptCode || 'CSE').toUpperCase().trim();
        const isCurrentDept = deptCode === activeDept;
        return {
          id: t.id,
          name: t.name,
          initials: t.facultyCode || 'FC',
          designation: t.designation || 'Lecturer',
          deptCode,
          deptName: t.department || deptCode,
          isCurrentDept,
          email: t.email || '',
        };
      })
      .sort((a, b) => {
        if (a.isCurrentDept !== b.isCurrentDept) {
          return a.isCurrentDept ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
  }, [apiTeachersData, activeDept]);

  // ── 4. Live Curriculum Query from DB ──────────────────────────────────────
  const { data: curriculumData } = useGetCurriculumQuery(activeDept, {
    refetchOnMountOrArgChange: true,
  });

  // ── 5. Stored Assignments State & DB Query ───────────────────────────────
  const [storedAssignments, setStoredAssignments] = useState<DepartmentCourseAssignment[]>([]);
  const [assignCourseApi] = useAssignCourseMutation();
  const [deleteAllAssignmentsApi] = useDeleteAllAssignmentsMutation();
  const [deleteAssignmentApi] = useDeleteAssignmentMutation();
  const [deleteBatchAssignmentsApi] = useDeleteBatchAssignmentsMutation();

  // Individual Course Deletion Modal State
  const [courseToDelete, setCourseToDelete] = useState<{
    id: string;
    courseCode: string;
    courseTitle: string;
    batchNumber: string;
    section: string;
    teacherName?: string;
  } | null>(null);
  const [isDeletingCourse, setIsDeletingCourse] = useState(false);

  // Quick Teacher Assignment Modal for Card Row
  const [cardTeacherAssignTarget, setCardTeacherAssignTarget] = useState<DepartmentCourseAssignment | null>(null);

  // Search query for Registered Running Batches
  const [batchSearchQuery, setBatchSearchQuery] = useState('');

  const {
    data: dbAssignmentsData,
    refetch: refetchDbAssignments,
  } = useGetAssignmentsByDeptQuery(activeDeptId || activeDept, {
    skip: !activeDeptId && !activeDept,
    refetchOnMountOrArgChange: true,
  });

  const loadStoredAssignments = () => {
    const list = getDepartmentCourseAssignments(activeDept);
    setStoredAssignments(list);
  };

  useEffect(() => {
    loadStoredAssignments();
  }, [activeDept]);

  // Synchronize DB assignments from MongoDB Atlas with strict deduplication
  useEffect(() => {
    const rawAssignments: any[] = (dbAssignmentsData as any)?.assignments || [];
    if (rawAssignments && rawAssignments.length > 0) {
      const mapped: DepartmentCourseAssignment[] = rawAssignments
        .map((a: any) => {
          const c = a.courseId || {};
          const t = a.teacherId || {};
          const u = t.userId || {};
          const b = a.batchId || {};
          const bNum = b.batchCode || (b.batchName ? b.batchName.replace(/[^0-9]/g, '') : '65');

          const tDept =
            t.departmentId?.shortCode ||
            t.department?.shortCode ||
            (typeof t.department === 'string' ? t.department : '') ||
            '';

          return {
            id: a._id,
            deptCode: activeDept,
            batchNumber: bNum,
            section: a.section || 'A',
            semesterNumber: a.semesterNumber || 1,
            academicYear: a.academicYear || '2026-2027',
            courseCode: c.code || '',
            courseTitle: c.title || '',
            credits: Number(c.credits) || 3.0,
            type: (c.type?.toUpperCase() === 'LAB' ? 'Lab' : c.type?.toUpperCase() === 'PROJECT' ? 'Project' : 'Theory') as 'Theory' | 'Lab' | 'Project',
            teacherId: t._id || '',
            teacherName: u.name || t.officialEmail || '',
            teacherCode: t.facultyCode || t.initials || 'FC',
            teacherDesignation: t.designation || 'Lecturer',
            teacherDept: tDept,
            status: 'Offered' as const,
            enrolledCount: 40,
            assignedAt: new Date(a.createdAt || Date.now()).toISOString().split('T')[0],
          };
        })
        .filter((item) => Boolean(item.courseCode));

      if (mapped.length > 0) {
        // 1. Deduplicate DB assignments by batchNumber + section + courseCode
        const cleanMap = new Map<string, DepartmentCourseAssignment>();
        mapped.forEach((item) => {
          const key = `${item.batchNumber}_${item.section.toUpperCase()}_${item.courseCode.toUpperCase()}`;
          if (!cleanMap.has(key)) {
            cleanMap.set(key, item);
          } else {
            const existing = cleanMap.get(key)!;
            // Prefer the assignment that has an assigned teacher
            if (!existing.teacherName && item.teacherName) {
              cleanMap.set(key, item);
            }
          }
        });

        // 2. Preserve local offline assignments only if they have an assigned teacher and do not conflict
        const localList = getDepartmentCourseAssignments(activeDept);
        localList.forEach((p) => {
          const key = `${p.batchNumber}_${p.section.toUpperCase()}_${p.courseCode.toUpperCase()}`;
          if (!cleanMap.has(key) && p.teacherName) {
            cleanMap.set(key, p);
          }
        });

        setStoredAssignments(Array.from(cleanMap.values()));
      }
    }
  }, [dbAssignmentsData, activeDept]);

  // Set of registered batch keys (e.g. "56_A", "65_A") to prevent duplicates
  const registeredBatchKeys = useMemo(() => {
    const set = new Set<string>();
    storedAssignments.forEach((a) => {
      if (a.deptCode.toUpperCase() === activeDept) {
        set.add(`${a.batchNumber}_${a.section.toUpperCase()}`);
      }
    });
    return set;
  }, [storedAssignments, activeDept]);

  // Count of batches with completed registration
  const completedBatchesCount = useMemo(() => {
    const batchesRegistered = new Set<string>();
    storedAssignments.forEach((a) => {
      if (a.deptCode.toUpperCase() === activeDept) {
        batchesRegistered.add(a.batchNumber);
      }
    });
    return batchesRegistered.size;
  }, [storedAssignments, activeDept]);

  // ── 6. Form Selection States ──────────────────────────────────────────────
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [selectedSection, setSelectedSection] = useState<string>('A');
  const [selectedYear, setSelectedYear] = useState<string>('1st Year');
  const [selectedTermCode, setSelectedTermCode] = useState<string>('1.1');
  const [academicYear, setAcademicYear] = useState<string>('2026-2027');

  // Currently editing batch key (if null, creating a new registration)
  const [editingBatchKey, setEditingBatchKey] = useState<string | null>(null);

  // Currently selected batch object
  const currentBatch = useMemo(() => {
    return availableBatches.find((b) => b.id === selectedBatchId || b.batchNumber === selectedBatchId) || availableBatches[0];
  }, [availableBatches, selectedBatchId]);

  // Check if current batch + section is already registered (and not in edit mode)
  const isCurrentBatchAlreadyRegistered = useMemo(() => {
    if (!currentBatch) return false;
    const key = `${currentBatch.batchNumber}_${selectedSection.toUpperCase()}`;
    if (editingBatchKey === key) return false; // Allowed because user is editing this exact batch
    return registeredBatchKeys.has(key);
  }, [currentBatch, selectedSection, registeredBatchKeys, editingBatchKey]);

  // Initialize selected batch on mount
  useEffect(() => {
    if (availableBatches.length > 0 && !selectedBatchId) {
      const first = availableBatches[0];
      setSelectedBatchId(first.id);
      setSelectedSection(first.sections[0] || 'A');
      const { year, termCode } = mapSemesterToYearAndTerm(first.currentSemester);
      setSelectedYear(year);
      setSelectedTermCode(termCode);
    }
  }, [availableBatches, selectedBatchId]);

  // When selected batch changes
  const handleBatchSelect = (batchId: string) => {
    setSelectedBatchId(batchId);
    setEditingBatchKey(null);
    const found = availableBatches.find((b) => b.id === batchId || b.batchNumber === batchId);
    if (found) {
      setSelectedSection(found.sections[0] || 'A');
      const { year, termCode } = mapSemesterToYearAndTerm(found.currentSemester);
      setSelectedYear(year);
      setSelectedTermCode(termCode);
    }
  };

  // When year changes, select its first term
  const handleYearSelect = (year: string) => {
    setSelectedYear(year);
    const terms = YEAR_TERMS_MAP[year] || ['1.1', '1.2', '1.3'];
    setSelectedTermCode(terms[0]);
  };

  // Available terms for the currently selected year
  const availableTermsForYear = useMemo(() => {
    return YEAR_TERMS_MAP[selectedYear] || ['1.1', '1.2', '1.3'];
  }, [selectedYear]);

  // ── 7. Course Rows State for Top Assignment Form ─────────────────────────
  const [draftCourses, setDraftCourses] = useState<CourseDraftRow[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Teacher Selection Popup Modal state
  const [teacherModalCourseIndex, setTeacherModalCourseIndex] = useState<number | null>(null);
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');
  const [teacherDeptFilter, setTeacherDeptFilter] = useState<string>('ALL');

  // Active course being assigned in modal (either from draft table index or from registered batch card target)
  const activeModalCourse = useMemo(() => {
    if (teacherModalCourseIndex !== null && draftCourses[teacherModalCourseIndex]) {
      const draft = draftCourses[teacherModalCourseIndex];
      return {
        isDraft: true,
        draftIndex: teacherModalCourseIndex,
        courseCode: draft.courseCode,
        courseTitle: draft.courseTitle,
        credits: draft.credits,
        teacherId: draft.teacherId,
        teacherName: draft.teacherName,
        teacherCode: draft.teacherCode,
        teacherDesignation: draft.teacherDesignation,
        teacherDept: draft.teacherDept,
      };
    }
    if (cardTeacherAssignTarget) {
      return {
        isDraft: false,
        draftIndex: null,
        courseCode: cardTeacherAssignTarget.courseCode,
        courseTitle: cardTeacherAssignTarget.courseTitle,
        credits: cardTeacherAssignTarget.credits,
        teacherId: cardTeacherAssignTarget.teacherId,
        teacherName: cardTeacherAssignTarget.teacherName,
        teacherCode: cardTeacherAssignTarget.teacherCode,
        teacherDesignation: cardTeacherAssignTarget.teacherDesignation,
        teacherDept: cardTeacherAssignTarget.teacherDept,
      };
    }
    return null;
  }, [teacherModalCourseIndex, draftCourses, cardTeacherAssignTarget]);

  // Delete All Modal state
  const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  // Card filter state (e.g. 'ALL', '1.1', '1.2', etc.)
  const [cardFilterTerm, setCardFilterTerm] = useState<string>('ALL');

  // Synchronize Course Rows when Batch, Section, or Term Changes
  useEffect(() => {
    if (!currentBatch) return;

    // 1. Get existing saved assignments for this batch + section
    const existingForThisBatch = storedAssignments.filter(
      (a) =>
        a.deptCode.toUpperCase() === activeDept &&
        a.batchNumber === currentBatch.batchNumber &&
        a.section.toUpperCase() === selectedSection.toUpperCase()
    );

    // 2. Extract curriculum courses for this batch's current semester from live backend curriculum structure
    let termCoursesFromCurriculum: any[] = [];
    if (curriculumData?.curriculum?.structure) {
      const semObj = curriculumData.curriculum.structure.find(
        (s: any) =>
          s.semesterTerm === selectedTermCode ||
          s.semesterNumber === currentBatch.currentSemester ||
          s.semesterTerm === String(currentBatch.currentSemester) ||
          s.semesterTitle?.toLowerCase().includes(`semester ${currentBatch.currentSemester}`)
      );
      if (semObj && Array.isArray(semObj.courses)) {
        termCoursesFromCurriculum = semObj.courses;
      }
    }

    // Fallback: If live structure is empty, check fallback store
    if (termCoursesFromCurriculum.length === 0) {
      const fallbackList = getDepartmentCurriculumCourses(activeDept);
      termCoursesFromCurriculum = fallbackList.filter(
        (c) =>
          c.termCode === selectedTermCode ||
          c.semesterNumber === currentBatch.currentSemester
      );
    }

    // 3. Build Draft Rows
    if (termCoursesFromCurriculum.length > 0) {
      const rows: CourseDraftRow[] = termCoursesFromCurriculum.map((c: any, idx: number) => {
        const code = c.code || c.courseCode;
        const title = c.title || c.courseTitle;
        const credits = Number(c.credit || c.credits) || 3.0;
        const typeStr = (c.type || 'THEORY').toUpperCase();
        const type: 'Theory' | 'Lab' | 'Project' =
          typeStr.includes('LAB') ? 'Lab' : typeStr.includes('PROJECT') ? 'Project' : 'Theory';

        // Check if there is an existing assignment for this course
        const existing = existingForThisBatch.find(
          (a) => a.courseCode.toUpperCase() === code.toUpperCase()
        );

        return {
          id: `draft_${code}_${idx}`,
          courseCode: code,
          courseTitle: title,
          credits,
          type,
          teacherId: existing?.teacherId || '',
          teacherName: existing?.teacherName || '',
          teacherCode: existing?.teacherCode || '',
          teacherDesignation: existing?.teacherDesignation || '',
          teacherDept: existing?.teacherDept || '',
          isOffered: true,
          assignmentId: existing?.id,
        };
      });

      setDraftCourses(rows);
    } else {
      if (existingForThisBatch.length > 0) {
        setDraftCourses(
          existingForThisBatch.map((a, idx) => ({
            id: `draft_${a.courseCode}_${idx}`,
            courseCode: a.courseCode,
            courseTitle: a.courseTitle,
            credits: a.credits,
            type: a.type,
            teacherId: a.teacherId,
            teacherName: a.teacherName,
            teacherCode: a.teacherCode,
            teacherDesignation: a.teacherDesignation,
            teacherDept: a.teacherDept,
            isOffered: true,
            assignmentId: a.id,
          }))
        );
      } else {
        setDraftCourses([]);
      }
    }
  }, [currentBatch, selectedSection, selectedTermCode, curriculumData, storedAssignments, activeDept]);

  // Toast Helper
  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Teacher Assignment updater (Supports both Draft Form and Quick Card Row assignment)
  const handleAssignTeacher = async (index: number | null, teacher: any) => {
    // Mode 1: Assigning to draft courses table
    if (index !== null) {
      setDraftCourses((prev) => {
        const next = [...prev];
        next[index] = {
          ...next[index],
          teacherId: teacher.id,
          teacherName: teacher.name,
          teacherCode: teacher.initials,
          teacherDesignation: teacher.designation,
          teacherDept: teacher.deptCode,
        };
        return next;
      });
      setTeacherModalCourseIndex(null);
      setTeacherSearchQuery('');
      return;
    }

    // Mode 2: Quick Assign directly from running batch card row
    if (cardTeacherAssignTarget) {
      const target = cardTeacherAssignTarget;
      try {
        if (activeDeptId) {
          const matchedBatch = availableBatches.find(
            (b) => b.batchNumber === target.batchNumber
          );
          await assignCourseApi({
            departmentId: activeDeptId,
            courseId: target.courseCode,
            teacherId: teacher.id,
            batchId: matchedBatch?.id || target.batchNumber,
            section: target.section,
            semesterNumber: target.semesterNumber,
            academicYear: target.academicYear || '2026-2027',
          }).unwrap();
        }

        const updated: DepartmentCourseAssignment = {
          ...target,
          teacherId: teacher.id,
          teacherName: teacher.name,
          teacherCode: teacher.initials,
          teacherDesignation: teacher.designation,
          teacherDept: teacher.deptCode,
        };
        saveDepartmentCourseAssignment(updated);
        setStoredAssignments((prev) =>
          prev.map((a) => (a.id === target.id ? updated : a))
        );
        refetchDbAssignments();
        showToast(`Assigned ${teacher.name} (${teacher.deptCode}) to ${target.courseCode}!`, 'success');
      } catch (err: any) {
        showToast(err.message || 'Failed to assign teacher', 'error');
      } finally {
        setCardTeacherAssignTarget(null);
        setTeacherSearchQuery('');
      }
    }
  };

  const handleClearTeacher = (index: number) => {
    setDraftCourses((prev) => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        teacherId: undefined,
        teacherName: undefined,
        teacherCode: undefined,
        teacherDesignation: undefined,
        teacherDept: undefined,
      };
      return next;
    });
  };

  const handleToggleCourse = (index: number) => {
    setDraftCourses((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], isOffered: !next[index].isOffered };
      return next;
    });
  };

  // Remove a course from draft courses table
  const handleRemoveDraftCourse = (index: number) => {
    setDraftCourses((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Add custom course to the list
  const handleAddCustomCourse = () => {
    const newCourse: CourseDraftRow = {
      id: `custom_${Date.now()}`,
      courseCode: `${activeDept}-`,
      courseTitle: 'New Offered Course',
      credits: 3.0,
      type: 'Theory',
      isOffered: true,
    };
    setDraftCourses((prev) => [...prev, newCourse]);
  };

  // ── Handler: Confirm Individual Course Removal ────────────────────────────
  const handleConfirmDeleteCourse = async () => {
    if (!courseToDelete) return;
    setIsDeletingCourse(true);
    try {
      // 1. Delete on Backend (purges CourseAssignment, Registrations, Attendance Sessions, Assessment Marks)
      try {
        await deleteAssignmentApi({
          id: courseToDelete.id || 'by_details',
          deptCode: activeDept,
          batchNumber: courseToDelete.batchNumber,
          section: courseToDelete.section,
          courseCode: courseToDelete.courseCode,
        }).unwrap();
      } catch (apiErr) {
        console.warn('Backend delete assignment error:', apiErr);
      }

      // 2. Delete from local storage by id and by code
      deleteDepartmentCourseAssignment(courseToDelete.id);
      deleteCourseAssignmentByCode(
        activeDept,
        courseToDelete.batchNumber,
        courseToDelete.section,
        courseToDelete.courseCode
      );

      // 3. Update local storedAssignments state immediately
      setStoredAssignments((prev) =>
        prev.filter(
          (a) =>
            !(
              a.deptCode.toUpperCase() === activeDept.toUpperCase() &&
              a.batchNumber === courseToDelete.batchNumber &&
              a.section.toUpperCase() === courseToDelete.section.toUpperCase() &&
              a.courseCode.toUpperCase() === courseToDelete.courseCode.toUpperCase()
            )
        )
      );

      // 4. Remove from draftCourses if currently editing that batch
      if (
        currentBatch?.batchNumber === courseToDelete.batchNumber &&
        selectedSection.toUpperCase() === courseToDelete.section.toUpperCase()
      ) {
        setDraftCourses((prev) =>
          prev.filter((d) => d.courseCode.toUpperCase() !== courseToDelete.courseCode.toUpperCase())
        );
      }

      refetchDbAssignments();
      showToast(
        `Removed ${courseToDelete.courseCode} (${courseToDelete.courseTitle}) from Batch ${courseToDelete.batchNumber} Sec ${courseToDelete.section}!`,
        'success'
      );
      setCourseToDelete(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to remove course', 'error');
    } finally {
      setIsDeletingCourse(false);
    }
  };

  // ── Handler: Unassign Faculty from Registered Card Course ─────────────────
  const handleUnassignFacultyFromCard = async (course: DepartmentCourseAssignment) => {
    if (
      window.confirm(
        `Unassign faculty from ${course.courseCode} (${course.courseTitle})? The course will remain offered without an assigned teacher.`
      )
    ) {
      const updated: DepartmentCourseAssignment = {
        ...course,
        teacherId: '',
        teacherName: '',
        teacherCode: '',
        teacherDesignation: '',
        teacherDept: '',
      };
      saveDepartmentCourseAssignment(updated);
      setStoredAssignments((prev) =>
        prev.map((a) => (a.id === course.id ? updated : a))
      );
      showToast(`Unassigned faculty from ${course.courseCode}`, 'success');
    }
  };

  // ── 8. Save Offerings & Teacher Assignments ────────────────────────────────
  const handleSaveAssignments = async () => {
    if (!currentBatch) {
      showToast('Please select a batch first', 'error');
      return;
    }

    if (isCurrentBatchAlreadyRegistered) {
      showToast(
        `Batch ${currentBatch.batchNumber} (Sec ${selectedSection}) is already registered! You cannot register the same batch twice. Please edit below.`,
        'error'
      );
      return;
    }

    const offeredToSave = draftCourses.filter((c) => c.isOffered && c.courseCode.trim());
    if (offeredToSave.length === 0) {
      showToast('Please select at least one course to offer', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const payloadList: Array<Omit<DepartmentCourseAssignment, 'id'> & { id?: string }> = offeredToSave.map(
        (c) => ({
          id: c.assignmentId,
          deptCode: activeDept,
          batchNumber: currentBatch.batchNumber,
          section: selectedSection,
          semesterNumber: currentBatch.currentSemester,
          academicYear,
          courseCode: c.courseCode.trim().toUpperCase(),
          courseTitle: c.courseTitle.trim(),
          credits: c.credits,
          type: c.type,
          teacherId: c.teacherId,
          teacherName: c.teacherName,
          teacherCode: c.teacherCode,
          teacherDesignation: c.teacherDesignation,
          teacherDept: c.teacherDept,
          status: 'Offered',
          enrolledCount: currentBatch.studentCount || 40,
          assignedAt: new Date().toISOString().split('T')[0],
        })
      );

      // Save to local store with auto-enrollment
      saveBulkDepartmentCourseAssignments(payloadList);

      // Also attempt backend API assignment
      if (activeDeptId && currentBatch.id) {
        for (const item of offeredToSave) {
          if (item.teacherId) {
            try {
              await assignCourseApi({
                departmentId: activeDeptId,
                courseId: item.courseCode,
                teacherId: item.teacherId,
                batchId: currentBatch.id,
                section: selectedSection,
                semesterNumber: currentBatch.currentSemester,
                academicYear,
              }).unwrap();
            } catch (apiErr) {
              // Gracefully handle backend error
            }
          }
        }
      }

      loadStoredAssignments();
      refetchDbAssignments();
      setEditingBatchKey(null);
      showToast(
        `Saved registration for Batch ${currentBatch.batchNumber} (Sec ${selectedSection}) under Term ${selectedTermCode}!`,
        'success'
      );
    } catch (err: any) {
      showToast(err.message || 'Failed to save course assignments', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // ── 9. Running Batch Cards Grouping & Operations ─────────────────────────
  const runningBatchCards = useMemo(() => {
    const deptAssignments = storedAssignments.filter(
      (a) => a.deptCode.toUpperCase() === activeDept
    );

    const map = new Map<string, {
      batchNumber: string;
      section: string;
      semesterNumber: number;
      termCode: string;
      year: string;
      academicYear: string;
      courses: DepartmentCourseAssignment[];
      totalCredits: number;
      assignedCount: number;
    }>();

    deptAssignments.forEach((asg) => {
      const key = `${asg.batchNumber}_${asg.section.toUpperCase()}`;
      if (!map.has(key)) {
        const { year, termCode } = mapSemesterToYearAndTerm(asg.semesterNumber || 1);
        map.set(key, {
          batchNumber: asg.batchNumber,
          section: asg.section.toUpperCase(),
          semesterNumber: asg.semesterNumber || 1,
          termCode,
          year,
          academicYear: asg.academicYear || '2026-2027',
          courses: [],
          totalCredits: 0,
          assignedCount: 0,
        });
      }
      const entry = map.get(key)!;
      // DEDUPLICATION: check if courseCode already exists in entry.courses
      const existingIdx = entry.courses.findIndex(
        (c) => c.courseCode.toUpperCase() === asg.courseCode.toUpperCase()
      );
      if (existingIdx === -1) {
        entry.courses.push(asg);
        entry.totalCredits += Number(asg.credits) || 0;
        if (asg.teacherName) entry.assignedCount += 1;
      } else {
        // If duplicate exists, prefer the one with an assigned teacher
        const existing = entry.courses[existingIdx];
        if (!existing.teacherName && asg.teacherName) {
          entry.courses[existingIdx] = asg;
          entry.assignedCount += 1;
        }
      }
    });

    const list = Array.from(map.values());
    list.forEach((card) => {
      card.courses.sort((a, b) => a.courseCode.localeCompare(b.courseCode));
    });

    return list.sort((a, b) => {
      const numA = Number(a.batchNumber);
      const numB = Number(b.batchNumber);
      if (!isNaN(numA) && !isNaN(numB)) return numB - numA;
      return b.batchNumber.localeCompare(a.batchNumber);
    });
  }, [storedAssignments, activeDept]);

  // Filtered running batch cards by selected term and search query
  const filteredBatchCards = useMemo(() => {
    let list = runningBatchCards;
    if (cardFilterTerm !== 'ALL') {
      list = list.filter((c) => c.termCode === cardFilterTerm);
    }
    if (batchSearchQuery.trim()) {
      const q = batchSearchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.batchNumber.toLowerCase().includes(q) ||
          c.section.toLowerCase().includes(q) ||
          c.courses.some(
            (course) =>
              course.courseCode.toLowerCase().includes(q) ||
              course.courseTitle.toLowerCase().includes(q) ||
              (course.teacherName && course.teacherName.toLowerCase().includes(q))
          )
      );
    }
    return list;
  }, [runningBatchCards, cardFilterTerm, batchSearchQuery]);

  // Load a batch & section into the assignment form for editing
  const handleEditBatchCard = (batchNumber: string, section: string, semNum: number) => {
    const matchedBatch = availableBatches.find((b) => b.batchNumber === batchNumber);
    if (matchedBatch) {
      setSelectedBatchId(matchedBatch.id);
    } else {
      setSelectedBatchId(batchNumber);
    }
    setSelectedSection(section);
    const { year, termCode } = mapSemesterToYearAndTerm(semNum);
    setSelectedYear(year);
    setSelectedTermCode(termCode);

    // Set editing key so user can modify without duplicate block
    setEditingBatchKey(`${batchNumber}_${section.toUpperCase()}`);

    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Loaded Batch ${batchNumber} (Sec ${section}) for editing. Make changes and click Save.`, 'success');
  };

  // Delete all assignments for a single batch + section
  const handleDeleteBatchCard = async (batchNumber: string, section: string) => {
    if (window.confirm(`Are you sure you want to remove all course offerings for Batch ${batchNumber} Section ${section}?`)) {
      try {
        await deleteBatchAssignmentsApi({
          batchNumber,
          section,
          deptCode: activeDept,
        }).unwrap();
      } catch (err) {
        console.warn('Backend delete batch error:', err);
      }
      const toDelete = storedAssignments.filter(
        (a) =>
          a.deptCode.toUpperCase() === activeDept &&
          a.batchNumber === batchNumber &&
          a.section.toUpperCase() === section.toUpperCase()
      );
      toDelete.forEach((a) => {
        deleteDepartmentCourseAssignment(a.id);
        deleteCourseAssignmentByCode(activeDept, a.batchNumber, a.section, a.courseCode);
      });
      loadStoredAssignments();
      if (editingBatchKey === `${batchNumber}_${section.toUpperCase()}`) {
        setEditingBatchKey(null);
      }
      showToast(`Removed courses for Batch ${batchNumber} Sec ${section}`, 'success');
    }
  };

  // ── 10. Admin Delete All Registrations Action ──────────────────────────────
  const handleConfirmDeleteAll = async () => {
    if (deleteConfirmInput.trim().toLowerCase() !== 'delete registration') {
      showToast('Please type "delete registration" exactly to confirm', 'error');
      return;
    }

    setIsDeletingAll(true);
    try {
      // 1. Delete on Backend (CourseAssignments, Registrations, Attendance Sessions, Assessment Marks)
      await deleteAllAssignmentsApi().unwrap();

      // 2. Clear Local Store
      deleteAllDepartmentCourseAssignments('ALL');

      // 3. Reload state
      loadStoredAssignments();
      setEditingBatchKey(null);
      setIsDeleteAllModalOpen(false);
      setDeleteConfirmInput('');
      showToast('All course registrations, attendance, and assessment records have been deleted.', 'success');
    } catch (err: any) {
      // Even if backend fails (e.g. offline), purge local store
      deleteAllDepartmentCourseAssignments('ALL');
      loadStoredAssignments();
      setIsDeleteAllModalOpen(false);
      setDeleteConfirmInput('');
      showToast('All local course registrations and records have been deleted.', 'success');
    } finally {
      setIsDeletingAll(false);
    }
  };

  // Filtered teachers in dropdown based on search query & department filter
  const filteredTeachers = useMemo(() => {
    let result = availableTeachers;

    // Filter by Department tab/pill
    if (teacherDeptFilter === 'CURRENT') {
      result = result.filter((t) => t.isCurrentDept);
    } else if (teacherDeptFilter === 'OTHER') {
      result = result.filter((t) => !t.isCurrentDept);
    } else if (teacherDeptFilter !== 'ALL') {
      result = result.filter((t) => t.deptCode.toUpperCase() === teacherDeptFilter.toUpperCase());
    }

    if (!teacherSearchQuery.trim()) return result;
    const q = teacherSearchQuery.toLowerCase().trim();
    return result.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.initials.toLowerCase().includes(q) ||
        t.designation.toLowerCase().includes(q) ||
        t.deptCode.toLowerCase().includes(q) ||
        (t.deptName && t.deptName.toLowerCase().includes(q)) ||
        (t.email && t.email.toLowerCase().includes(q))
    );
  }, [availableTeachers, teacherDeptFilter, teacherSearchQuery]);

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 text-slate-800">
      {/* ── Admin Department Switcher Bar (Only visible for Admin) ────── */}
      {isAdmin && (
        <div className="mb-3">
          <DepartmentSwitcher
            currentDeptCode={currentDept.code}
            activeSubTab="course-registration"
          />
        </div>
      )}

      {/* ── Page Header: Dept Name & Exactly 2 Stat Boxes ─────────────── */}
      <div className="mb-3 rounded-2xl bg-white p-4 shadow-sm border border-slate-200/80">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                {currentDept.name}
              </h1>
            </div>
          </div>

          {/* Right Header Area: Exactly 2 Stats Boxes + Optional Admin Delete Button */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Box 1: TOTAL BATCHES */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-center min-w-[80px]">
              <span className="text-xl font-black text-slate-900">{availableBatches.length}</span>
            </div>

            {/* Box 2: COMPLETED REGISTRATION */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-center min-w-[80px]">
              <span className="text-xl font-black text-emerald-700">{completedBatchesCount}</span>
            </div>

            {/* Admin Only: Delete All Registrations Button */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmInput('');
                  setIsDeleteAllModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100 hover:border-red-300 transition shadow-2xs"
                title="Delete all course registrations across departments"
              >
                <Trash2 className="h-7 w-4 text-red-600" />

              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Toast Notification ────────────────────────────────────────── */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl px-5 py-3.5 shadow-xl transition-all ${toastMessage.type === 'success'
            ? 'bg-emerald-600 text-white shadow-emerald-900/20'
            : 'bg-red-600 text-white shadow-red-900/20'
            }`}
        >
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0" />
          )}
          <span className="text-sm font-medium">{toastMessage.text}</span>
        </div>
      )}

      {/* ── TOP SECTION: YEAR & TERM WISE REGISTRATION FORM ────────────── */}
      <div className="mb-10 rounded-2xl bg-white shadow-sm border border-slate-200/90 overflow-hidden">
        {/* Form Header */}
        <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#8E040D]">
                <Layers className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-800">
                Assign Courses & Teacher for Batch
              </h2>
            </div>
            {editingBatchKey && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-800">
                <Edit3 className="h-3 w-3" /> Editing Mode: {editingBatchKey.replace('_', ' Sec ')}
              </span>
            )}
          </div>
        </div>

        <div className="p-4">
          {/* Duplicate Registration Warning Banner */}
          {isCurrentBatchAlreadyRegistered && (
            <div className="mb-4 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              <span className="font-semibold flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                Batch {currentBatch?.batchNumber} (Section {selectedSection}) is already registered. Please edit below.
              </span>
            </div>
          )}

          {/* Form Selection Controls: Batch -> Auto Section -> Auto Current Semester */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-4">
            {/* 1. Batch Selector */}
            <div className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-3 shadow-2xs">
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center justify-between">
                <span>Select Batch *</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  {availableBatches.length} Batches Available
                </span>
              </label>
              <div className="relative">
                <select
                  value={selectedBatchId}
                  onChange={(e) => handleBatchSelect(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-slate-300 bg-white px-3.5 py-2 pr-8 text-sm font-bold text-slate-900 shadow-2xs transition hover:border-slate-400 focus:border-[#8E040D] focus:outline-none focus:ring-2 focus:ring-[#8E040D]/20 cursor-pointer"
                >
                  {availableBatches.map((b) => {
                    const isReg = registeredBatchKeys.has(`${b.batchNumber}_A`) || registeredBatchKeys.has(`${b.batchNumber}_B`);
                    return (
                      <option key={b.id} value={b.id}>
                        {b.displayName} • {getSemesterOrdinal(b.currentSemester)} {isReg ? '✓ Registered' : ''}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" />
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 font-mono truncate">
                Status: <span className="text-emerald-700 font-semibold">{currentBatch?.status || 'Active'}</span> • Students: <span className="font-semibold text-slate-700">{currentBatch?.studentCount || 40}</span>
              </p>
            </div>

            {/* 2. Auto-Selected Section with Quick Badges */}
            <div className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-3 shadow-2xs">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                  Section *
                </label>
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-mono">
                  Auto-Selected
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <select
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value.toUpperCase())}
                    className="w-full appearance-none rounded-lg border border-slate-300 bg-white px-3.5 py-2 pr-8 text-sm font-bold text-slate-900 shadow-2xs transition hover:border-slate-400 focus:border-[#8E040D] focus:outline-none focus:ring-2 focus:ring-[#8E040D]/20 cursor-pointer"
                  >
                    {(currentBatch?.sections || ['A']).map((sec) => (
                      <option key={sec} value={sec}>
                        Section {sec}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Quick Section Selector Buttons */}
              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                <span className="text-[10px] text-slate-400 font-mono">Quick Switch:</span>
                {(currentBatch?.sections || ['A']).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSelectedSection(sec)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold font-mono transition-all cursor-pointer ${selectedSection === sec
                        ? 'bg-[#8E040D] text-white shadow-2xs scale-105'
                        : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                      }`}
                  >
                    Sec {sec}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Auto-Derived Current Semester Display (No manual Academic Year or Term dropdown needed!) */}
            <div className="bg-gradient-to-br from-red-50/60 via-slate-50 to-white border border-red-200/80 rounded-xl p-3 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8E040D] flex items-center gap-1">
                  <BookMarked className="w-3.5 h-3.5 text-[#8E040D]" />
                  Batch Current Semester
                </span>
                <span className="text-[10px] text-[#8E040D] font-bold bg-red-100/70 border border-red-200 px-1.5 py-0.5 rounded font-mono">
                  Auto-Loaded
                </span>
              </div>

              <div className="flex items-center justify-between my-auto py-1">
                <div>
                  <div className="text-base font-extrabold text-slate-900 tracking-tight">
                    {getSemesterOrdinal(currentBatch?.currentSemester || 1)}
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    {selectedYear} • Term {selectedTermCode}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white border border-red-200/70 flex items-center justify-center text-[#8E040D] shadow-2xs font-mono font-bold text-sm">
                  {currentBatch?.currentSemester || 1}
                </div>
              </div>

              <div className="text-[10px] text-slate-400 border-t border-slate-100 pt-1 font-mono truncate">
                Curriculum subjects automatically synchronized
              </div>
            </div>
          </div>

          {/* ── Table of Courses for Selected Term ─────────────────────── */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <BookMarked className="h-4 w-4 text-[#8E040D]" />
                  Curriculum Subjects for {currentBatch?.displayName || `Batch ${currentBatch?.batchNumber}`} • {getSemesterOrdinal(currentBatch?.currentSemester || 1)} ({draftCourses.length} Courses)
                </h3>
              </div>
              <button
                type="button"
                onClick={handleAddCustomCourse}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-400 transition shadow-2xs cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-[#8E040D]" />
                Add Custom Subject
              </button>
            </div>

            {draftCourses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center">
                <BookOpen className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                <p className="text-sm font-medium text-slate-600">
                  No courses found in curriculum for Term {selectedTermCode}.
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  You can click "Add Custom Subject" above or select another term.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
                <table className="w-full border-collapse bg-white text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      <th className="w-12 py-3 px-4 text-center">Offer</th>
                      <th className="w-32 py-3 px-4">Course Code</th>
                      <th className="py-3 px-4">Subject Title</th>
                      <th className="w-24 py-3 px-4 text-center">Credits</th>
                      <th className="w-28 py-3 px-4">Type</th>
                      <th className="w-80 py-3 px-4">Assigned Faculty (Search & Assign)</th>
                      <th className="w-16 py-3 px-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {draftCourses.map((course, idx) => (
                      <tr
                        key={course.id}
                        className={`transition hover:bg-slate-50/60 ${!course.isOffered ? 'opacity-50 bg-slate-50/30' : ''
                          }`}
                      >
                        {/* Checkbox */}
                        <td className="py-3 px-4 text-center">
                          <input
                            type="checkbox"
                            checked={course.isOffered}
                            onChange={() => handleToggleCourse(idx)}
                            className="h-4 w-4 rounded border-slate-300 text-[#8E040D] focus:ring-[#8E040D]"
                          />
                        </td>

                        {/* Course Code */}
                        <td className="py-3 px-4">
                          <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md text-xs">
                            {course.courseCode}
                          </span>
                        </td>

                        {/* Course Title */}
                        <td className="py-3 px-4 font-semibold text-slate-800">
                          {course.courseTitle}
                        </td>

                        {/* Credits */}
                        <td className="py-3 px-4 text-center font-medium text-slate-600">
                          {course.credits.toFixed(1)}
                        </td>

                        {/* Type */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${course.type === 'Lab'
                              ? 'bg-amber-100 text-amber-800'
                              : course.type === 'Project'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-blue-100 text-blue-800'
                              }`}
                          >
                            {course.type}
                          </span>
                        </td>

                        {/* Searchable Teacher Assigner */}
                        <td className="py-3 px-4">
                          {course.teacherName ? (
                            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 shadow-2xs">
                              <div
                                onClick={() => {
                                  setTeacherModalCourseIndex(idx);
                                  setTeacherSearchQuery('');
                                }}
                                className="flex items-center gap-2 cursor-pointer group flex-1"
                                title="Click to change teacher"
                              >
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white text-[10px] font-bold group-hover:scale-105 transition">
                                  {course.teacherCode || course.teacherName.charAt(0)}
                                </span>
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-bold text-emerald-950 block leading-tight group-hover:text-emerald-800">
                                      {course.teacherName}
                                    </span>
                                    {course.teacherDept && course.teacherDept.toUpperCase() !== activeDept && (
                                      <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.2 text-[9px] font-black bg-amber-200/80 text-amber-900 border border-amber-300">
                                        <Globe className="h-2.5 w-2.5" />
                                        Dept of {course.teacherDept}
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[10px] text-emerald-700 block leading-tight">
                                    {course.teacherDesignation || 'Faculty'}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTeacherModalCourseIndex(idx);
                                    setTeacherSearchQuery('');
                                  }}
                                  title="Change teacher"
                                  className="rounded p-1 text-emerald-700 hover:bg-emerald-200/60 transition cursor-pointer"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleClearTeacher(idx)}
                                  title="Remove teacher"
                                  className="rounded p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setTeacherModalCourseIndex(idx);
                                setTeacherSearchQuery('');
                              }}
                              className="w-full flex items-center justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-[#8E040D] hover:bg-white hover:text-slate-900 transition shadow-2xs group cursor-pointer"
                            >
                              <span className="flex items-center gap-2">
                                <Search className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#8E040D]" />
                                Assign Teacher...
                              </span>
                              <span className="text-[10px] bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded font-bold group-hover:bg-[#8E040D]/10 group-hover:text-[#8E040D] transition">
                                Search & Pick
                              </span>
                            </button>
                          )}
                        </td>

                        {/* Action Column */}
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveDraftCourse(idx)}
                            title="Remove from draft list"
                            className="rounded-lg p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Form Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 pt-5">
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span>
                Offered Courses: <strong className="text-slate-800">{draftCourses.filter((c) => c.isOffered).length}</strong>
              </span>
              <span>•</span>
              <span>
                Total Credits:{' '}
                <strong className="text-slate-800">
                  {draftCourses.filter((c) => c.isOffered).reduce((sum, c) => sum + c.credits, 0).toFixed(1)}
                </strong>
              </span>
              <span>•</span>
              <span>
                Assigned Teachers:{' '}
                <strong className="text-emerald-700">
                  {draftCourses.filter((c) => c.isOffered && c.teacherName).length} /{' '}
                  {draftCourses.filter((c) => c.isOffered).length}
                </strong>
              </span>
            </div>

            <button
              type="button"
              disabled={isSaving || isCurrentBatchAlreadyRegistered}
              onClick={handleSaveAssignments}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8E040D] to-[#B31D27] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-red-900/20 transition hover:from-[#75030B] hover:to-[#961720] focus:outline-none focus:ring-2 focus:ring-[#8E040D]/30 disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save & Update
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── BOTTOM SECTION: RUNNING BATCH CARDS (WITH TERM FILTER & EDIT) ── */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-800">
              Registered Running Batches
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600 border border-slate-200">
              {filteredBatchCards.length}
            </span>
          </div>

          {/* Search box & Clean Filter Dropdown */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={batchSearchQuery}
                onChange={(e) => setBatchSearchQuery(e.target.value)}
                placeholder="Search batch or course..."
                className="rounded-xl border border-slate-300 bg-white py-1.5 pl-8 pr-7 text-xs text-slate-800 placeholder-slate-400 focus:border-[#8E040D] focus:outline-none shadow-2xs w-44 sm:w-56"
              />
              {batchSearchQuery && (
                <button
                  type="button"
                  onClick={() => setBatchSearchQuery('')}
                  className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <div className="relative">
              <select
                value={cardFilterTerm}
                onChange={(e) => setCardFilterTerm(e.target.value)}
                className="appearance-none rounded-xl border border-slate-300 bg-white py-1.5 pl-3 pr-8 text-xs font-bold text-slate-700 shadow-2xs hover:border-slate-400 focus:border-[#8E040D] focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Terms ({runningBatchCards.length})</option>
                {['1.1', '1.2', '1.3', '2.1', '2.2', '2.3', '3.1', '3.2', '3.3', '4.1', '4.2', '4.3', '5.1', '5.2'].map((term) => (
                  <option key={term} value={term}>
                    Term {term}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            </div>
          </div>
        </div>

        {filteredBatchCards.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center">
            <p className="text-xs font-medium text-slate-400">
              {batchSearchQuery
                ? `No batches matching "${batchSearchQuery}"`
                : cardFilterTerm === 'ALL'
                  ? 'No registered batches found'
                  : `No batches registered for Term ${cardFilterTerm}`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBatchCards.map((card) => {
              return (
                <div
                  key={`${card.batchNumber}_${card.section}`}
                  className="w-full rounded-2xl border border-slate-200/90 bg-white shadow-sm hover:shadow-md transition overflow-hidden"
                >
                  {/* Card Header (Full Width Banner) */}
                  <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-base font-bold text-slate-900">
                          Batch {card.batchNumber}
                        </span>
                        <span className="rounded-md bg-[#8E040D]/10 text-[#8E040D] font-bold text-xs px-2.5 py-1">
                          Section {card.section}
                        </span>
                        <span className="rounded-md bg-slate-200/80 px-2 py-0.5 font-bold text-slate-800 text-xs">
                          Term {card.termCode}
                        </span>
                        <span className="text-xs text-slate-500 font-semibold">
                          • {card.year} ({card.semesterNumber}th Semester)
                        </span>
                        <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-[11px] font-semibold px-2 py-0.5">
                          Active
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="hidden md:flex items-center gap-3 text-xs text-slate-600 bg-white rounded-lg px-3 py-1.5 border border-slate-200/70 shadow-2xs">
                          <span>
                            <strong>{card.courses.length}</strong> Subjects
                          </span>
                          <span>•</span>
                          <span>
                            <strong>{card.totalCredits.toFixed(1)}</strong> Credits
                          </span>
                          <span>•</span>
                          <span className="text-emerald-700">
                            <strong>{card.assignedCount}</strong>/{card.courses.length} Faculty
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditBatchCard(card.batchNumber, card.section, card.semesterNumber)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition shadow-2xs cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5 text-slate-500" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBatchCard(card.batchNumber, card.section)}
                            title="Remove all course offerings for this batch"
                            className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition shadow-2xs cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Body: Full Width Courses Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/40 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                          <th className="py-2.5 px-5 w-36">Course Code</th>
                          <th className="py-2.5 px-4">Subject Title</th>
                          <th className="py-2.5 px-4 w-32 text-center">Credits & Type</th>
                          <th className="py-2.5 px-5 w-80">Assigned Faculty</th>
                          <th className="py-2.5 px-4 w-28 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {card.courses.map((course) => (
                          <tr key={course.id || course.courseCode} className="hover:bg-slate-50/60 transition group/row">
                            <td className="py-2.5 px-5">
                              <span className="font-mono font-bold text-[#8E040D] bg-red-50/80 px-2.5 py-1 rounded text-xs border border-red-200/80 inline-block shadow-2xs">
                                {course.courseCode}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 font-semibold text-slate-800">
                              {course.courseTitle}
                            </td>
                            <td className="py-2.5 px-4 text-center whitespace-nowrap">
                              <span className="text-slate-700 font-semibold">
                                {course.credits.toFixed(1)} Cr
                              </span>{' '}
                              <span
                                className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold ${course.type === 'Lab'
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                    : course.type === 'Project'
                                      ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                      : 'bg-blue-100 text-blue-800 border border-blue-200'
                                  }`}
                              >
                                {course.type}
                              </span>
                            </td>
                            <td className="py-2.5 px-5">
                              {course.teacherName ? (
                                <div className="flex items-center justify-between group/fac">
                                  <div className="flex items-center gap-2">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white text-[10px] font-bold shrink-0 shadow-2xs">
                                      {course.teacherCode || course.teacherName.charAt(0)}
                                    </span>
                                    <div>
                                      <div className="flex items-center gap-1.5">
                                        <span className="font-bold text-slate-800 text-xs block leading-tight">
                                          {course.teacherName}
                                        </span>
                                        {course.teacherDept && course.teacherDept.toUpperCase() !== activeDept && (
                                          <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.2 text-[9px] font-black bg-amber-100 text-amber-800 border border-amber-200">
                                            <Globe className="h-2.5 w-2.5" />
                                            Dept of {course.teacherDept}
                                          </span>
                                        )}
                                      </div>
                                      <span className="text-[10px] text-slate-500 block leading-tight">
                                        ({course.teacherDesignation || 'Faculty'})
                                      </span>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCardTeacherAssignTarget(course);
                                      setTeacherModalCourseIndex(null);
                                      setTeacherSearchQuery('');
                                    }}
                                    className="opacity-0 group-hover/fac:opacity-100 text-[11px] font-bold text-[#8E040D] bg-red-50 hover:bg-red-100 border border-red-200 px-2 py-0.5 rounded transition cursor-pointer"
                                    title="Change Assigned Faculty"
                                  >
                                    Change
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-medium text-amber-700 flex items-center gap-1.5">
                                    <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                                    Not Assigned
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCardTeacherAssignTarget(course);
                                      setTeacherModalCourseIndex(null);
                                      setTeacherSearchQuery('');
                                    }}
                                    className="text-[10px] font-bold text-[#8E040D] bg-red-50 hover:bg-red-100 border border-red-200 px-2 py-0.5 rounded transition cursor-pointer"
                                  >
                                    + Assign Faculty
                                  </button>
                                </div>
                              )}
                            </td>
                            <td className="py-2.5 px-4 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                {course.teacherName && (
                                  <button
                                    type="button"
                                    onClick={() => handleUnassignFacultyFromCard(course)}
                                    title="Unassign Faculty (keep course offered)"
                                    className="rounded-lg p-1.5 text-slate-400 hover:text-amber-700 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition cursor-pointer"
                                  >
                                    <UserMinus className="h-3.5 w-3.5" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCourseToDelete({
                                      id: course.id,
                                      courseCode: course.courseCode,
                                      courseTitle: course.courseTitle,
                                      batchNumber: card.batchNumber,
                                      section: card.section,
                                      teacherName: course.teacherName,
                                    })
                                  }
                                  title={`Remove ${course.courseCode} from Batch ${card.batchNumber} (Sec ${card.section})`}
                                  className="rounded-lg p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── CONFIRM REMOVE INDIVIDUAL COURSE MODAL ───────────────────────── */}
      {courseToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-red-200 animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <Trash2 className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-slate-900">
                  Remove Course Offering?
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Are you sure you want to remove <strong className="font-mono text-red-700 bg-red-50 px-1.5 py-0.5 rounded border border-red-200">{courseToDelete.courseCode}</strong> ({courseToDelete.courseTitle}) from <strong>Batch {courseToDelete.batchNumber} (Section {courseToDelete.section})</strong>?
                </p>
                <p className="mt-2 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  This will remove this course from the running batch offerings and un-enroll enrolled students from this course.
                </p>

                <div className="mt-5 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={isDeletingCourse}
                    onClick={() => setCourseToDelete(null)}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isDeletingCourse}
                    onClick={handleConfirmDeleteCourse}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-red-900/20 hover:bg-red-700 disabled:opacity-40 transition cursor-pointer"
                  >
                    {isDeletingCourse ? (
                      <>
                        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Removing...
                      </>
                    ) : (
                      <>
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove Course
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TEACHER ASSIGNMENT POPUP MODAL ────────────────────────────── */}
      {activeModalCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 flex flex-col max-h-[85vh] overflow-hidden">
            {/* Modal Header */}
            <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Search className="h-4 w-4 text-[#8E040D]" />
                  Assign Faculty Member
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  <span className="font-mono font-bold text-slate-800 bg-slate-200/80 px-1.5 py-0.5 rounded">
                    {activeModalCourse.courseCode}
                  </span>{' '}
                  {activeModalCourse.courseTitle} ({activeModalCourse.credits.toFixed(1)} Credits)
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTeacherModalCourseIndex(null);
                  setCardTeacherAssignTarget(null);
                  setTeacherSearchQuery('');
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Department Category Filter Pills */}
            <div className="flex items-center gap-1.5 px-4 py-2 border-b border-slate-100 bg-slate-50/70 overflow-x-auto">
              <button
                type="button"
                onClick={() => setTeacherDeptFilter('ALL')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition whitespace-nowrap cursor-pointer ${
                  teacherDeptFilter === 'ALL'
                    ? 'bg-[#8E040D] text-white shadow-2xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                All Faculty ({availableTeachers.length})
              </button>
              <button
                type="button"
                onClick={() => setTeacherDeptFilter('CURRENT')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition whitespace-nowrap cursor-pointer ${
                  teacherDeptFilter === 'CURRENT'
                    ? 'bg-[#8E040D] text-white shadow-2xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                Dept of {activeDept} ({availableTeachers.filter((t) => t.isCurrentDept).length})
              </button>
              <button
                type="button"
                onClick={() => setTeacherDeptFilter('OTHER')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition whitespace-nowrap cursor-pointer inline-flex items-center gap-1 ${
                  teacherDeptFilter === 'OTHER'
                    ? 'bg-amber-600 text-white shadow-2xs'
                    : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                }`}
              >
                <Globe className="h-3 w-3" />
                Other Depts / Inter-Dept ({availableTeachers.filter((t) => !t.isCurrentDept).length})
              </button>
            </div>

            {/* Search Bar */}
            <div className="p-4 border-b border-slate-100 bg-white">
              <div className="relative">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={teacherSearchQuery}
                  onChange={(e) => setTeacherSearchQuery(e.target.value)}
                  placeholder="Search faculty by name, initials (e.g. SW, NR), designation or dept..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder-slate-400 focus:border-[#8E040D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8E040D]/20 transition"
                />
                {teacherSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setTeacherSearchQuery('')}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Faculty List */}
            <div className="p-4 overflow-y-auto space-y-2 flex-1">
              {activeModalCourse.teacherName && (
                <div className="mb-3 pb-3 border-b border-slate-100 flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-bold">
                      {activeModalCourse.teacherCode || '✓'}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-slate-900">
                          Currently: {activeModalCourse.teacherName}
                        </p>
                        {activeModalCourse.teacherDept && activeModalCourse.teacherDept.toUpperCase() !== activeDept && (
                          <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.2 text-[9px] font-black bg-amber-100 text-amber-800 border border-amber-200">
                            <Globe className="h-2.5 w-2.5" />
                            Dept of {activeModalCourse.teacherDept}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {activeModalCourse.teacherDesignation || 'Assigned'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (activeModalCourse.isDraft && activeModalCourse.draftIndex !== null) {
                        handleClearTeacher(activeModalCourse.draftIndex);
                      } else if (cardTeacherAssignTarget) {
                        handleUnassignFacultyFromCard(cardTeacherAssignTarget);
                      }
                      setTeacherModalCourseIndex(null);
                      setCardTeacherAssignTarget(null);
                      setTeacherSearchQuery('');
                      setTeacherDeptFilter('ALL');
                    }}
                    className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 transition cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}

              {filteredTeachers.length === 0 ? (
                <div className="py-10 text-center">
                  <Search className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                  <p className="text-sm font-semibold text-slate-600">No faculty members found</p>
                  <p className="text-xs text-slate-400 mt-0.5">Try searching with a different name, department or initials</p>
                </div>
              ) : (
                filteredTeachers.map((teacher) => {
                  const isAssignedToThis =
                    activeModalCourse.teacherId === teacher.id ||
                    activeModalCourse.teacherName === teacher.name;

                  return (
                    <div
                      key={teacher.id}
                      onClick={() => {
                        handleAssignTeacher(activeModalCourse.isDraft ? activeModalCourse.draftIndex : null, teacher);
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer ${isAssignedToThis
                          ? 'border-emerald-300 bg-emerald-50/70'
                          : 'border-slate-200 bg-white hover:border-[#8E040D]/40 hover:bg-red-50/20'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-xl font-bold text-xs shrink-0 ${
                            teacher.isCurrentDept
                              ? 'bg-[#8E040D]/10 text-[#8E040D]'
                              : 'bg-amber-100 text-amber-800 border border-amber-200 font-extrabold'
                          }`}
                        >
                          {teacher.initials}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-slate-900 leading-tight">
                              {teacher.name}
                            </h4>
                            {!teacher.isCurrentDept ? (
                              <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                <Globe className="h-2.5 w-2.5" />
                                Dept of {teacher.deptCode}
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded px-1.5 py-0.2 text-[10px] font-semibold bg-slate-100 text-slate-600">
                                {teacher.deptCode}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {teacher.designation} {teacher.email ? `• ${teacher.email}` : ''}
                          </p>
                        </div>
                      </div>
                      <div>
                        {isAssignedToThis ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                            <Check className="h-3 w-3" /> Selected
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#8E040D] hover:text-white transition"
                          >
                            Assign
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-100 bg-slate-50/80 px-6 py-3 flex items-center justify-between text-xs text-slate-500">
              <span>Available Faculty: <strong>{filteredTeachers.length}</strong></span>
              <button
                type="button"
                onClick={() => {
                  setTeacherModalCourseIndex(null);
                  setCardTeacherAssignTarget(null);
                  setTeacherSearchQuery('');
                }}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── ADMIN CRITICAL CONFIRMATION MODAL: DELETE ALL REGISTRATIONS ──── */}
      {isDeleteAllModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-red-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <ShieldAlert className="h-7 w-7" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900">
                  Delete All Course Registrations?
                </h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  সতর্কতা: এই অ্যাকশনটি চালালে সকল ডিপার্টমেন্ট ও ব্যাচের সমস্ত কোর্স রেজিস্ট্রেশন, এসাইন করা শিক্ষক, এবং এর আওতাধীন <strong>সকল এটেন্ডেন্স (Attendance Sessions)</strong> এবং <strong>অ্যাসেসমেন্ট/নম্বর (Assessment Marks)</strong> স্থায়ীভাবে ডিলিট হয়ে যাবে!
                </p>

                <div className="mt-4 rounded-xl border border-red-200 bg-red-50/70 p-3.5 text-xs text-red-900">
                  <p className="font-semibold mb-1">
                    নিশ্চিত করতে নিচের ইনপুট বক্সে <strong className="font-mono text-red-700 bg-white px-1.5 py-0.5 rounded border border-red-200">delete registration</strong> টাইপ করুন:
                  </p>
                  <input
                    type="text"
                    value={deleteConfirmInput}
                    onChange={(e) => setDeleteConfirmInput(e.target.value)}
                    placeholder="delete registration"
                    className="mt-2 w-full rounded-lg border border-red-300 bg-white px-3 py-2 text-xs font-mono font-bold text-red-900 placeholder-red-300 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                  />
                </div>

                <div className="mt-6 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    disabled={isDeletingAll}
                    onClick={() => {
                      setIsDeleteAllModalOpen(false);
                      setDeleteConfirmInput('');
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={
                      isDeletingAll ||
                      deleteConfirmInput.trim().toLowerCase() !== 'delete registration'
                    }
                    onClick={handleConfirmDeleteAll}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-red-900/20 hover:bg-red-700 disabled:opacity-40 transition cursor-pointer"
                  >
                    {isDeletingAll ? (
                      <>
                        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Deleting All...
                      </>
                    ) : (
                      <>
                        <Trash2 className="h-3.5 w-3.5" />
                        Permanently Delete All Registrations
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentRegistrationPage;
