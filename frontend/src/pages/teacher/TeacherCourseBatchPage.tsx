import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  Download,
  Search,
  RefreshCw,
  Users,
  Award,
  Bell,
  Edit2,
  Trash2,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  UserPlus,
  UserMinus,
  AlertTriangle,
} from 'lucide-react';
import { useAppSelector } from '../../app/hooks';
import { TeacherLayout } from './TeacherLayout';
import {
  STANDARD_ASSESSMENTS,
} from '../../components/campus/data/courseManagementStore';
import {
  getDepartmentCourseAssignments,
  getAdminStudents,
} from '../../features/admin/adminEntityStore';
import {
  useGetAssignmentsByTeacherQuery,
  useGetAssignmentsByDeptQuery,
  useGetRegistrationsQuery,
  useDropStudentMutation,
} from '../../features/academics/academicsApi';
import { useGetStudentsQuery } from '../../features/identity/identityApi';
import {
  useGetCourseAttendanceSheetQuery,
  useSaveCourseAttendanceSheetMutation,
  CourseNoticeItem,
} from '../../features/attendance/attendanceApi';
import { BrandDatePicker, getTodayDateString } from './components/BrandDatePicker';
import { TeacherStudentDetailView } from './components/TeacherStudentDetailView';
import {
  COURSE_TERM_ASSESSMENTS,
  getStudentAssessmentMark,
} from './components/courseAssessmentConstants';
import { TeacherBatchAttendancePage } from './components/TeacherBatchAttendancePage';
import { TeacherAddStudentModal } from './components/TeacherAddStudentModal';

// Dynamic Today's Date for Attendance (Defaults to today)
export const TODAY_STR = getTodayDateString();

export interface ClassStudentItem {
  id: string;
  roll: string;
  name: string;
  batch: string;
  section: string;
  attendanceStatus: 'Present' | 'Late' | 'Absent';
  attendanceByDate: Record<string, 'Present' | 'Late' | 'Absent'>;
  assignmentMarks: Record<string, number>;
  registrationType?: 'REGULAR' | 'RETAKE' | 'RECOURSE' | 'IMPROVEMENT';
  originalBatch?: string;
  registrationId?: string;
}

// Default attendance rule:
// Today's date defaults to Present.
// Any past or unrecorded date defaults to Absent.
export const getStudentDateAttendance = (
  student: ClassStudentItem,
  dateStr: string,
  todayStr: string = TODAY_STR
): 'Present' | 'Late' | 'Absent' => {
  if (student.attendanceByDate && student.attendanceByDate[dateStr]) {
    return student.attendanceByDate[dateStr];
  }
  if (dateStr === todayStr) {
    return student.attendanceStatus || 'Present';
  }
  return 'Absent';
};

export const TeacherCourseBatchPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ courseCode?: string; batch?: string; section?: string; studentId?: string }>();
  const [searchParams] = useSearchParams();
  const { user, profile } = useAppSelector(state => state.auth);

  // 1. Robust URL Parameter Extraction & Self-Healing:
  // Supports /teacher/courses/batch=65&section=B&code=CSE-4301?student=2
  // or /teacher/courses/:courseCode/:batch/:section?student=2
  // and self-heals malformed/concatenated URLs
  const routeState = useMemo(() => {
    const rawPath = typeof window !== 'undefined' ? decodeURIComponent(location.pathname || '') : '';
    const rawSearch = typeof window !== 'undefined' ? decodeURIComponent(location.search || '') : '';
    const full = `${rawPath}&${rawSearch}`;

    // Batch: prioritize matching 2-3 digit number (e.g. 65, 56)
    let b = '';
    const bMatch = full.match(/batch[=:\s-]*(\d+)/i) || full.match(/\b(5[0-9]|6[0-9]|7[0-9]|8[0-9]|9[0-9]|1\d{2})\b/);
    if (bMatch) {
      b = bMatch[1];
    }
    if (!b && params.batch) {
      const pb = params.batch.match(/\d+/);
      if (pb) b = pb[0];
    }
    if (!b) b = '65';

    // Section: extract single letter (A, B, C, D) after section=
    let sec = '';
    const secMatch = full.match(/section[=:\s-]*([A-Za-z])(?![A-Za-z0-9_])/i);
    if (secMatch) {
      sec = secMatch[1].toUpperCase();
    }
    if (!sec && params.section && /^[A-Za-z]$/.test(params.section)) {
      sec = params.section.toUpperCase();
    }
    if (!sec) sec = 'B';

    // Course Code: extract e.g. CSE-4301
    let code = '';
    const codeMatch = full.match(/code[=:\s-]*([A-Za-z]{2,4}[-\s]?\d{3,4}[A-Za-z]?)/i) ||
                      full.match(/([A-Za-z]{2,4}[-\s]?\d{3,4}[A-Za-z]?)/i);
    if (codeMatch) {
      code = codeMatch[1].toUpperCase().replace(/\s+/, '-');
    }
    if (!code) code = 'CSE-4301';

    // Student ID / Roll: extract student= (take the last occurrence if multiple)
    let sid = '';
    const allStudentMatches = Array.from(full.matchAll(/student(?:Id)?[=:\/]([A-Za-z0-9_-]+)/gi));
    if (allStudentMatches.length > 0) {
      sid = allStudentMatches[allStudentMatches.length - 1][1];
    }
    if (!sid) {
      sid = searchParams.get('student') || searchParams.get('studentId') || params.studentId || '';
    }

    // View: check for view=sheet or view=attendance or path ends with /sheet or /attendance
    let v = '';
    const viewMatch = full.match(/view=([a-z0-9_-]+)/i);
    if (viewMatch) {
      v = viewMatch[1].toLowerCase();
    } else if (rawPath.endsWith('/sheet') || full.includes('/sheet')) {
      v = 'sheet';
    } else if (rawPath.endsWith('/attendance') || full.includes('/attendance')) {
      v = 'sheet';
    } else {
      v = (searchParams.get('view') || '').toLowerCase();
    }

    return { batch: b, section: sec, courseCode: code, studentId: sid.trim(), view: v };
  }, [location.pathname, location.search, params, searchParams]);

  const { batch, section, courseCode, studentId, view } = routeState;
  const isSheetView =
    view === 'sheet' ||
    view === 'attendance' ||
    searchParams.get('view') === 'sheet' ||
    searchParams.get('view') === 'attendance';

  // Auto-clean malformed or repetitive URLs to clean standard URL
  useEffect(() => {
    if (
      location.pathname.includes('batch=batch=') ||
      location.pathname.includes('&section=student=') ||
      location.pathname.includes('/student=')
    ) {
      navigate(
        `/teacher/courses/batch=${batch}&section=${section}&code=${encodeURIComponent(courseCode)}${
          studentId ? `?student=${encodeURIComponent(studentId)}` : ''
        }${view ? `${studentId ? '&' : '?'}view=${encodeURIComponent(view)}` : ''}`,
        { replace: true }
      );
    }
  }, [location.pathname, batch, section, courseCode, studentId, view, navigate]);

  // Teacher Profile & Department Info
  const teacherProfileId = (profile?._id || (profile as any)?.id || (user as any)?.teacherProfileId || '').trim();
  const teacherDeptCode = (
    profile?.departmentId?.shortCode ||
    profile?.deptCode ||
    user?.departmentCode ||
    'CSE'
  ).toUpperCase().trim();

  // Query Backend Assignments to get real Course Title
  const { data: teacherAssignmentsData } = useGetAssignmentsByTeacherQuery(teacherProfileId, {
    skip: !teacherProfileId,
  });
  const { data: deptAssignmentsData } = useGetAssignmentsByDeptQuery(teacherDeptCode, {
    skip: !teacherDeptCode,
  });

  // Query Real Students from MongoDB for this Department and Batch
  const {
    data: studentsApiData,
    isLoading: isLoadingStudents,
    isFetching: isFetchingStudents,
    refetch: refetchStudents,
  } = useGetStudentsQuery(
    {
      deptCode: teacherDeptCode,
      batch: batch,
    },
    { refetchOnMountOrArgChange: true }
  );

  // Query Backend Registrations (CourseRegistration records including retakes)
  const {
    data: registrationsApiData,
    refetch: refetchRegistrations,
  } = useGetRegistrationsQuery(
    {
      courseCode,
      batch,
      section,
      deptCode: teacherDeptCode,
    },
    { refetchOnMountOrArgChange: true }
  );

  const [dropStudentMutation, { isLoading: isDroppingStudent }] = useDropStudentMutation();

  // Resolve active assignment ID
  const resolvedAssignmentId = useMemo(() => {
    const cleanTargetCode = courseCode.replace(/[\s-]+/g, '').toUpperCase();
    const cleanTargetBatch = batch.replace(/[^0-9]/g, '');

    const checkList = [
      ...(Array.isArray(teacherAssignmentsData?.assignments) ? teacherAssignmentsData.assignments : []),
      ...(Array.isArray(deptAssignmentsData?.assignments) ? deptAssignmentsData.assignments : []),
    ];

    const match: any = checkList.find((a: any) => {
      const c = a.courseId || {};
      const code = (c.code || c.courseCode || a.courseCode || '').replace(/[\s-]+/g, '').toUpperCase();
      const b = (a.batchId?.batchCode || a.batchId?.batchName || a.batch || '').replace(/[^0-9]/g, '');
      const sec = (a.section || '').toUpperCase().trim();
      return code === cleanTargetCode && b === cleanTargetBatch && sec === section.toUpperCase().trim();
    });

    return match?._id || '';
  }, [courseCode, batch, section, teacherAssignmentsData, deptAssignmentsData]);

  // Resolve Course Title cleanly without bloat
  const courseTitle = useMemo(() => {
    const cleanTargetCode = courseCode.replace(/[\s-]+/g, '').toUpperCase();

    // 1. Check teacher assignments from DB
    if (Array.isArray(teacherAssignmentsData?.assignments)) {
      const found: any = teacherAssignmentsData.assignments.find((a: any) => {
        const c = a.courseId || {};
        const code = c.code || c.courseCode || a.courseCode || '';
        return code.replace(/[\s-]+/g, '').toUpperCase() === cleanTargetCode;
      });
      if (found) {
        const c = found.courseId || {};
        const title = c.title || c.name || found.courseTitle || '';
        if (title) return title;
      }
    }

    // 2. Check dept assignments from DB
    if (Array.isArray(deptAssignmentsData?.assignments)) {
      const found: any = deptAssignmentsData.assignments.find((a: any) => {
        const c = a.courseId || {};
        const code = c.code || c.courseCode || a.courseCode || '';
        return code.replace(/[\s-]+/g, '').toUpperCase() === cleanTargetCode;
      });
      if (found) {
        const c = found.courseId || {};
        const title = c.title || c.name || found.courseTitle || '';
        if (title) return title;
      }
    }

    // 3. Check local assignments
    const local = getDepartmentCourseAssignments(teacherDeptCode);
    const foundLocal = local.find(a =>
      a.courseCode.replace(/[\s-]+/g, '').toUpperCase() === cleanTargetCode
    );
    if (foundLocal?.courseTitle) return foundLocal.courseTitle;

    // 4. Default smart titles by code
    if (cleanTargetCode.includes('4301')) return 'Compiler Design & Construction';
    if (cleanTargetCode.includes('4302')) return 'Elective Major II (System Programming)';
    if (cleanTargetCode.includes('4303')) return 'Peripheral and Interfacing';
    if (cleanTargetCode.includes('4304')) return 'Computer Organization & Architecture';
    if (cleanTargetCode.includes('2101')) return 'Data Structures & Algorithms';
    if (cleanTargetCode.includes('3101')) return 'Database Management Systems';
    return `${courseCode} Course`;
  }, [courseCode, teacherAssignmentsData, deptAssignmentsData, teacherDeptCode]);

  // Tab State: 'attendance' | 'marks' | 'notices' | 'sheet'
  const [activeTab, setActiveTab] = useState<'attendance' | 'marks' | 'notices' | 'sheet'>('attendance');
  // Cloud MongoDB Atlas Sheet Integration
  const { data: cloudSheetData } = useGetCourseAttendanceSheetQuery({
    deptCode: teacherDeptCode,
    courseCode,
    batch,
    section,
  });
  const [saveCourseAttendanceSheetMutation] = useSaveCourseAttendanceSheetMutation();

  useEffect(() => {
    if (cloudSheetData?.sheet) {
      if (Array.isArray(cloudSheetData.sheet.lectureDates) && cloudSheetData.sheet.lectureDates.length > 0) {
        setClassDates(cloudSheetData.sheet.lectureDates);
        try {
          localStorage.setItem(datesKey, JSON.stringify(cloudSheetData.sheet.lectureDates));
        } catch {}
      }
      if (cloudSheetData.sheet.maxMarksMap && typeof cloudSheetData.sheet.maxMarksMap === 'object') {
        setMaxMarksMap(prev => {
          const merged = { ...prev, ...cloudSheetData.sheet.maxMarksMap };
          try {
            localStorage.setItem(maxMarksKey, JSON.stringify(merged));
          } catch {}
          return merged;
        });
      }
    }
  }, [cloudSheetData]);


  // Lecture Dates: Only actual taken class dates (Defaults strictly to [TODAY_STR])
  const datesKey = `dailycampus_lecture_dates_${teacherDeptCode}_${courseCode}_b${batch}_sec${section}`;
  const [classDates, setClassDates] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(datesKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {}
    return [TODAY_STR];
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(datesKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setClassDates(parsed);
          return;
        }
      }
    } catch {}
    setClassDates([TODAY_STR]);
  }, [datesKey]);

  // Attendance Date
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_STR);

  // Search Filter
  const [searchQuery, setSearchQuery] = useState('');

  // Continuous Assessment Selection (Mid Term & Final Term)
  const [assessmentTerm, setAssessmentTerm] = useState<'mid' | 'final'>('mid');
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>('ct1');
  const maxMarksKey = `dailycampus_max_marks_${teacherDeptCode}_${courseCode}_b${batch}_sec${section}`;
  const [maxMarksMap, setMaxMarksMap] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    COURSE_TERM_ASSESSMENTS.forEach(a => {
      map[a.id] = a.defaultMaxMarks;
    });
    try {
      const saved = localStorage.getItem(maxMarksKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          Object.assign(map, parsed);
        }
      }
    } catch {}
    return map;
  });

  // Active Assessment Ids (Controlled via teacher switches: CT1, Assignment, Mid, etc.)
  const activeAsgKey = `dailycampus_active_asg_${teacherDeptCode}_${courseCode}_b${batch}_sec${section}`;
  const [activeAssessmentIds, setActiveAssessmentIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(activeAsgKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return ['ct1'];
  });

  useEffect(() => {
    if (cloudSheetData?.sheet?.activeAssessmentIds && Array.isArray(cloudSheetData.sheet.activeAssessmentIds)) {
      setActiveAssessmentIds(cloudSheetData.sheet.activeAssessmentIds);
    }
  }, [cloudSheetData]);

  // Class Notices state (Saved to Cloud MongoDB & LocalStorage)
  const noticesKey = `dailycampus_notices_${teacherDeptCode}_${courseCode}_b${batch}_sec${section}`;
  const [notices, setNotices] = useState<CourseNoticeItem[]>(() => {
    try {
      const saved = localStorage.getItem(noticesKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  useEffect(() => {
    if (cloudSheetData?.sheet?.notices && Array.isArray(cloudSheetData.sheet.notices)) {
      setNotices(cloudSheetData.sheet.notices);
    }
  }, [cloudSheetData]);

  const [newNoticeText, setNewNoticeText] = useState('');
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [editingNoticeText, setEditingNoticeText] = useState('');

  const activeTermAssessments = useMemo(() => {
    return COURSE_TERM_ASSESSMENTS.filter(a => a.term === assessmentTerm);
  }, [assessmentTerm]);

  const handleSelectTerm = (term: 'mid' | 'final') => {
    setAssessmentTerm(term);
    const firstOfTerm = COURSE_TERM_ASSESSMENTS.find(a => a.term === term);
    if (firstOfTerm) {
      setSelectedAssessmentId(firstOfTerm.id);
    }
  };

  // Save feedback state
  const [showSaveToast, setShowSaveToast] = useState(false);

  // 2. Real Students State for this Batch & Section (NO DEMO DATA)
  // 2. Real Students State for this Batch & Section (NO DEMO DATA)
  const recordsKey = `dailycampus_real_records_${teacherDeptCode}_${courseCode}_b${batch}_sec${section}`;
  const enrolledKey = `dailycampus_enrolled_${teacherDeptCode}_${courseCode}_b${batch}_sec${section}`;
  const [students, setStudents] = useState<ClassStudentItem[]>([]);
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);
  const [studentToDrop, setStudentToDrop] = useState<ClassStudentItem | null>(null);

  // Synchronize real students from database when API data updates
  useEffect(() => {
    const rawList: any[] =
      studentsApiData?.students ||
      (studentsApiData as any)?.data ||
      (Array.isArray(studentsApiData) ? studentsApiData : []);

    let candidates: any[] = [];
    if (rawList && rawList.length > 0) {
      candidates = [...rawList];
    } else {
      // Check adminEntityStore local mirror for this batch and department
      const adminMatches = getAdminStudents().filter(
        s =>
          s.deptCode.toUpperCase() === teacherDeptCode.toUpperCase() &&
          s.batch.replace(/[^0-9]/g, '') === batch.replace(/[^0-9]/g, '')
      );
      if (adminMatches.length > 0) {
        candidates = adminMatches.map(s => ({
          _id: s.id,
          studentId: s.studentId,
          userId: { name: s.name, email: s.email },
          currentSection: s.section,
        }));
      }
    }

    // Filter regular batch candidates STRICTLY by section (do not spill Section A into Section B)
    let matched = candidates.filter(s => {
      const sSec = (s.currentSection || s.section || '').toUpperCase().trim();
      return sSec === section.toUpperCase().trim();
    });

    // Incorporate Registered Retake / Recourse / Special Enrolled students from database
    const regStudents: any[] = registrationsApiData?.students || [];
    regStudents.forEach(reg => {
      const regRoll = (reg.studentId || reg.roll || '').toString().trim();
      const existingIdx = matched.findIndex(
        m => (m.studentId || m.roll || '').toString().trim() === regRoll
      );
      if (existingIdx >= 0) {
        matched[existingIdx] = {
          ...matched[existingIdx],
          registrationType: reg.registrationType || 'REGULAR',
          originalBatch: reg.originalBatch,
          registrationId: reg.registrationId || reg._id,
        };
      } else if (regRoll) {
        matched.push({
          _id: reg.studentProfileId || reg.studentId || reg.registrationId || regRoll,
          studentId: regRoll,
          userId: { name: reg.name, email: reg.email },
          currentSection: section,
          registrationType: reg.registrationType || 'RETAKE',
          originalBatch: reg.originalBatch,
          registrationId: reg.registrationId || reg._id,
        });
      }
    });

    // Incorporate locally persisted teacher-enrolled students
    try {
      const rawEnrolled = localStorage.getItem(enrolledKey);
      if (rawEnrolled) {
        const localEnrolled: any[] = JSON.parse(rawEnrolled);
        if (Array.isArray(localEnrolled)) {
          localEnrolled.forEach(le => {
            const leRoll = (le.studentId || le.roll || '').toString().trim();
            const exists = matched.some(
              m => (m.studentId || m.roll || '').toString().trim() === leRoll
            );
            if (!exists && leRoll) {
              matched.push({
                _id: le.id || le._id || leRoll,
                studentId: leRoll,
                userId: { name: le.name, email: le.email },
                currentSection: section,
                registrationType: le.registrationType || 'RETAKE',
                originalBatch: le.originalBatch,
                registrationId: le.registrationId,
              });
            }
          });
        }
      }
    } catch {}

    if (matched.length === 0) {
      setStudents([]);
      return;
    }

    // Sort by roll ascending (use shallow copy to avoid mutating frozen RTK Query array)
    const sorted = [...matched].sort((a, b) => {
      const rollA = (a.studentId || a.roll || '').toString();
      const rollB = (b.studentId || b.roll || '').toString();
      const numA = parseInt(rollA.replace(/\D/g, ''), 10);
      const numB = parseInt(rollB.replace(/\D/g, ''), 10);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return rollA.localeCompare(rollB);
    });

    // Load saved teacher records (attendance & marks)
    let savedRecords: Record<string, any> = {};
    try {
      const raw = localStorage.getItem(recordsKey);
      if (raw) savedRecords = JSON.parse(raw);
    } catch {}

    const mapped: ClassStudentItem[] = sorted.map(s => {
      const roll = (s.studentId || s.roll || '').toString().trim();
      const id = (s._id || s.id || roll).toString();
      const u = s.userId || {};
      const name = (u.name || s.name || `Student ${roll}`).trim();
      const cloudRecord = cloudSheetData?.sheet?.records?.[id] || cloudSheetData?.sheet?.records?.[roll];
      const record = cloudRecord || savedRecords[id] || savedRecords[roll] || {};

      const currentStatus = record.attendanceStatus || 'Present';
      const attByDate = record.attendanceByDate || {
        [TODAY_STR]: currentStatus,
      };

      return {
        id,
        roll,
        name,
        batch,
        section: s.currentSection || s.section || section,
        attendanceStatus: currentStatus,
        attendanceByDate: attByDate,
        assignmentMarks: record.assignmentMarks || {},
        registrationType: s.registrationType || 'REGULAR',
        originalBatch: s.originalBatch,
        registrationId: s.registrationId,
      };
    });

    setStudents(mapped);
  }, [studentsApiData, registrationsApiData, teacherDeptCode, batch, section, recordsKey, enrolledKey]);

  // Drop / Remove student from course
  const handleConfirmDropStudent = async () => {
    if (!studentToDrop) return;
    try {
      if (studentToDrop.registrationId) {
        await dropStudentMutation(studentToDrop.registrationId).unwrap();
      }
      // Remove from enrolledKey in localStorage
      try {
        const rawEnrolled = localStorage.getItem(enrolledKey);
        if (rawEnrolled) {
          const list: any[] = JSON.parse(rawEnrolled);
          const filtered = list.filter((s: any) => (s.roll || s.studentId) !== studentToDrop.roll && s.id !== studentToDrop.id);
          localStorage.setItem(enrolledKey, JSON.stringify(filtered));
        }
      } catch {}

      const updated = students.filter(
        s => s.id !== studentToDrop.id && s.roll !== studentToDrop.roll
      );
      setStudents(updated);
      saveRecordsToStorage(updated);
      refetchRegistrations();
      setStudentToDrop(null);
    } catch (err: any) {
      alert(err?.data?.message || err?.message || 'Failed to drop student from course.');
    }
  };

  const handleToggleAssessmentActive = (asgId: string) => {
    setActiveAssessmentIds(prev => {
      const next = prev.includes(asgId)
        ? prev.filter(id => id !== asgId)
        : [...prev, asgId];
      try {
        localStorage.setItem(activeAsgKey, JSON.stringify(next));
      } catch {}
      saveRecordsToStorage(students, undefined, undefined, next);
      return next;
    });
  };

  const handleAddNotice = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newNoticeText.trim();
    if (!trimmed) return;

    const newNotice: CourseNoticeItem = {
      id: Date.now().toString(),
      text: trimmed,
      date: TODAY_STR,
      createdAt: new Date().toISOString(),
    };

    const nextNotices = [newNotice, ...notices];
    setNotices(nextNotices);
    setNewNoticeText('');
    try {
      localStorage.setItem(noticesKey, JSON.stringify(nextNotices));
    } catch {}
    saveRecordsToStorage(students, undefined, undefined, undefined, nextNotices);
  };

  const handleStartEditNotice = (n: CourseNoticeItem) => {
    setEditingNoticeId(n.id);
    setEditingNoticeText(n.text);
  };

  const handleSaveEditNotice = (id: string) => {
    const trimmed = editingNoticeText.trim();
    if (!trimmed) return;

    const nextNotices = notices.map(n => n.id === id ? { ...n, text: trimmed } : n);
    setNotices(nextNotices);
    setEditingNoticeId(null);
    setEditingNoticeText('');
    try {
      localStorage.setItem(noticesKey, JSON.stringify(nextNotices));
    } catch {}
    saveRecordsToStorage(students, undefined, undefined, undefined, nextNotices);
  };

  const handleDeleteNotice = (id: string) => {
    const nextNotices = notices.filter(n => n.id !== id);
    setNotices(nextNotices);
    if (editingNoticeId === id) setEditingNoticeId(null);
    try {
      localStorage.setItem(noticesKey, JSON.stringify(nextNotices));
    } catch {}
    saveRecordsToStorage(students, undefined, undefined, undefined, nextNotices);
  };

  // Persist teacher marks & attendance changes to Database and local storage
  const saveRecordsToStorage = (
    list: ClassStudentItem[],
    overrideDates?: string[],
    overrideMaxMarks?: Record<string, number>,
    overrideActiveAsg?: string[],
    overrideNotices?: CourseNoticeItem[]
  ) => {
    try {
      let datesToSave: string[];
      if (overrideDates && Array.isArray(overrideDates)) {
        datesToSave = overrideDates;
      } else {
        const dateSet = new Set<string>(classDates);
        if (selectedDate) dateSet.add(selectedDate);
        list.forEach(s => {
          if (s.attendanceByDate) {
            Object.keys(s.attendanceByDate).forEach(d => {
              if (typeof d === 'string' && d.trim()) dateSet.add(d.trim());
            });
          }
        });
        datesToSave = Array.from(dateSet).sort();
      }

      // Synchronize classDates state so sheet view immediately gets the new date column!
      setClassDates(datesToSave);

      const maxToSave = overrideMaxMarks || maxMarksMap;
      const activeToSave = overrideActiveAsg || activeAssessmentIds;
      const recordMap: Record<string, any> = {};
      list.forEach(s => {
        recordMap[s.id] = {
          attendanceStatus: s.attendanceStatus,
          attendanceByDate: s.attendanceByDate,
          assignmentMarks: s.assignmentMarks,
          maxMarks: maxToSave,
        };
        recordMap[s.roll] = recordMap[s.id];
      });

      const noticesToSave = overrideNotices !== undefined ? overrideNotices : notices;
      localStorage.setItem(recordsKey, JSON.stringify(recordMap));
      localStorage.setItem(maxMarksKey, JSON.stringify(maxToSave));
      localStorage.setItem(datesKey, JSON.stringify(datesToSave));
      localStorage.setItem(activeAsgKey, JSON.stringify(activeToSave));
      localStorage.setItem(noticesKey, JSON.stringify(noticesToSave));

      // DIRECT CLOUD MONGODB SAVE
      saveCourseAttendanceSheetMutation({
        deptCode: teacherDeptCode,
        courseCode,
        batch,
        section,
        lectureDates: datesToSave,
        records: recordMap,
        maxMarksMap: maxToSave,
        activeAssessmentIds: activeToSave,
        notices: noticesToSave,
      })
        .unwrap()
        .then(() => {
          console.log('✅ Successfully saved course sheet to MongoDB Atlas!', datesToSave);
        })
        .catch((err) => {
          console.error('❌ Failed saving to MongoDB Atlas:', err);
        });

      setShowSaveToast(true);
      setTimeout(() => setShowSaveToast(false), 1500);
    } catch (e) {
      console.error(e);
    }
  };

  // Active Assessment Definition
  const activeAssessment = useMemo(() => {
    const base = COURSE_TERM_ASSESSMENTS.find(a => a.id === selectedAssessmentId) || COURSE_TERM_ASSESSMENTS[0];
    return {
      ...base,
      maxMarks: maxMarksMap[base.id] ?? base.defaultMaxMarks,
    };
  }, [selectedAssessmentId, maxMarksMap]);

  // Attendance Stats for selectedDate
  const attendanceStats = useMemo(() => {
    const total = students.length;
    let present = 0;
    let late = 0;
    let absent = 0;

    students.forEach(s => {
      const status = getStudentDateAttendance(s, selectedDate);
      if (status === 'Present') present++;
      else if (status === 'Late') late++;
      else if (status === 'Absent') absent++;
    });

    const rate = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 0;
    return { total, present, late, absent, rate };
  }, [students, selectedDate]);

  // Marks Stats for activeAssessment
  const marksStats = useMemo(() => {
    const total = students.length;
    let sum = 0;
    let highest = 0;
    let lowest = activeAssessment.maxMarks;
    let gradedCount = 0;

    students.forEach(s => {
      const m = getStudentAssessmentMark(s.assignmentMarks, activeAssessment.id);
      if (typeof m === 'number') {
        sum += m;
        gradedCount++;
        if (m > highest) highest = m;
        if (m < lowest) lowest = m;
      }
    });

    const avg = gradedCount > 0 ? (sum / gradedCount).toFixed(1) : '0';
    return {
      total,
      gradedCount,
      avg,
      highest: gradedCount > 0 ? highest : 0,
      lowest: gradedCount > 0 ? lowest : 0,
    };
  }, [students, activeAssessment]);

  // Filtered Students by Search
  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const q = searchQuery.toLowerCase().trim();
    return students.filter(s => s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q));
  }, [students, searchQuery]);

  // Attendance Actions
  const handleToggleAttendance = (studentId: string, status: 'Present' | 'Late' | 'Absent') => {
    const updated = students.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          attendanceStatus: status,
          attendanceByDate: {
            ...s.attendanceByDate,
            [selectedDate]: status,
          },
        };
      }
      return s;
    });
    setStudents(updated);
    saveRecordsToStorage(updated);
  };

  const handleMarkAll = (status: 'Present' | 'Absent') => {
    const updated = students.map(s => ({
      ...s,
      attendanceStatus: status,
      attendanceByDate: {
        ...s.attendanceByDate,
        [selectedDate]: status,
      },
    }));
    setStudents(updated);
    saveRecordsToStorage(updated);
  };

  // Marks Actions
  const handleUpdateMarks = (studentId: string, markValue: number) => {
    const sanitized = Math.max(0, Math.min(activeAssessment.maxMarks, markValue));
    const updated = students.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          assignmentMarks: {
            ...(s.assignmentMarks || {}),
            [activeAssessment.id]: sanitized,
          },
        };
      }
      return s;
    });
    setStudents(updated);
    saveRecordsToStorage(updated);
  };

  const handleUpdateMaxMarksForAssessment = (asgId: string, newMax: number) => {
    const sanitized = Math.max(1, Math.min(500, newMax));
    const updated = {
      ...maxMarksMap,
      [asgId]: sanitized,
    };
    setMaxMarksMap(updated);
    try {
      localStorage.setItem(maxMarksKey, JSON.stringify(updated));
    } catch {}
    saveRecordsToStorage(students, classDates, updated);
  };

  const handleUpdateMaxMarks = (newMax: number) => {
    const sanitized = Math.max(1, Math.min(500, newMax));
    setMaxMarksMap(prev => {
      const updated = {
        ...prev,
        [activeAssessment.id]: sanitized,
      };
      try {
        localStorage.setItem(maxMarksKey, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Overall attendance rate for individual student
  const getStudentOverallRate = (student: ClassStudentItem) => {
    const dates = classDates;
    if (dates.length === 0) return 100;
    let presentCount = 0;
    dates.forEach(d => {
      const st = getStudentDateAttendance(student, d);
      if (st === 'Present') presentCount += 1;
      else if (st === 'Late') presentCount += 0.5;
    });
    return Math.round((presentCount / dates.length) * 100);
  };

  // Active Selected Student for /:studentId View
  const selectedStudent = useMemo(() => {
    if (!studentId) return null;
    const target = studentId.toLowerCase().trim();
    return (
      students.find(
        s =>
          s.roll.toLowerCase().trim() === target ||
          s.id.toLowerCase().trim() === target
      ) || null
    );
  }, [students, studentId]);

  const currentStudentIndex = useMemo(() => {
    if (!selectedStudent) return -1;
    return students.findIndex(s => s.id === selectedStudent.id);
  }, [students, selectedStudent]);

  const prevStudent = currentStudentIndex > 0 ? students[currentStudentIndex - 1] : null;
  const nextStudent =
    currentStudentIndex >= 0 && currentStudentIndex < students.length - 1
      ? students[currentStudentIndex + 1]
      : null;

  const handleOpenStudent = (targetRoll: string) => {
    navigate(`/teacher/courses/batch=${batch}&section=${section}&code=${encodeURIComponent(courseCode)}?student=${encodeURIComponent(targetRoll)}`);
  };

  const handleBackToBatch = () => {
    navigate(`/teacher/courses/batch=${batch}&section=${section}&code=${encodeURIComponent(courseCode)}`);
  };

  const handleToggleAttendanceForStudentDate = (
    studentId: string,
    dateStr: string,
    status: 'Present' | 'Late' | 'Absent'
  ) => {
    const updatedDates = Array.from(new Set([...classDates, dateStr])).sort((a, b) => a.localeCompare(b));
    const updated = students.map(s => {
      if (s.id === studentId || s.roll === studentId) {
        return {
          ...s,
          attendanceByDate: {
            ...s.attendanceByDate,
            [dateStr]: status,
          },
          ...(dateStr === selectedDate ? { attendanceStatus: status } : {}),
        };
      }
      return s;
    });
    setStudents(updated);
    saveRecordsToStorage(updated, updatedDates);
  };

  const handleUpdateStudentAttendanceForDate = (dateStr: string, status: 'Present' | 'Late' | 'Absent') => {
    if (!selectedStudent) return;
    const updated = students.map(s => {
      if (s.id === selectedStudent.id) {
        return {
          ...s,
          attendanceByDate: {
            ...s.attendanceByDate,
            [dateStr]: status,
          },
          ...(dateStr === selectedDate ? { attendanceStatus: status } : {}),
        };
      }
      return s;
    });
    setStudents(updated);
    saveRecordsToStorage(updated);
  };

  const handleUpdateStudentAssessmentMarks = (asgId: string, markValue: number, maxMarks: number) => {
    if (!selectedStudent) return;
    const sanitized = Math.max(0, Math.min(maxMarks, markValue));
    const updated = students.map(s => {
      if (s.id === selectedStudent.id) {
        return {
          ...s,
          assignmentMarks: {
            ...(s.assignmentMarks || {}),
            [asgId]: sanitized,
          },
        };
      }
      return s;
    });
    setStudents(updated);
    saveRecordsToStorage(updated);
  };

  const handleUpdateAnyStudentAssessmentMark = (studentId: string, asgId: string, markValue: number, maxMarks: number) => {
    const sanitized = Math.max(0, Math.min(maxMarks, markValue));
    const updated = students.map(s => {
      if (s.id === studentId || s.roll === studentId) {
        return {
          ...s,
          assignmentMarks: {
            ...(s.assignmentMarks || {}),
            [asgId]: sanitized,
          },
        };
      }
      return s;
    });
    setStudents(updated);
    saveRecordsToStorage(updated);
  };

  const handleAddLectureDate = (newDate: string) => {
    if (!newDate) return;
    const updatedDates = Array.from(new Set([...classDates, newDate])).sort((a, b) => a.localeCompare(b));
    setClassDates(updatedDates);
    try {
      localStorage.setItem(datesKey, JSON.stringify(updatedDates));
    } catch {}
    setSelectedDate(newDate);

    // Initialize attendance on this date for all students (Today = Present, Past = Absent)
    const defaultStatus: 'Present' | 'Late' | 'Absent' = newDate === TODAY_STR ? 'Present' : 'Absent';
    const updated: ClassStudentItem[] = students.map(s => ({
      ...s,
      attendanceByDate: {
        ...(s.attendanceByDate || {}),
        [newDate]: s.attendanceByDate?.[newDate] || defaultStatus,
      },
      ...(newDate === TODAY_STR ? { attendanceStatus: s.attendanceStatus || defaultStatus } : {}),
    }));
    setStudents(updated);
    saveRecordsToStorage(updated, updatedDates);
  };

  const handleDeleteLectureDate = (targetDate: string) => {
    const updatedDates = classDates.filter(d => d !== targetDate);
    const finalDates = updatedDates.length > 0 ? updatedDates : [TODAY_STR];
    setClassDates(finalDates);
    try {
      localStorage.setItem(datesKey, JSON.stringify(finalDates));
    } catch {}
    if (selectedDate === targetDate) {
      setSelectedDate(finalDates[finalDates.length - 1]);
    }

    const updated: ClassStudentItem[] = students.map(s => {
      const copy = { ...(s.attendanceByDate || {}) };
      delete copy[targetDate];
      return {
        ...s,
        attendanceByDate: copy,
      };
    });
    setStudents(updated);
    saveRecordsToStorage(updated, finalDates);
  };

  const handleClearLectureDate = (targetDate: string) => {
    const updated: ClassStudentItem[] = students.map(s => ({
      ...s,
      attendanceByDate: {
        ...(s.attendanceByDate || {}),
        [targetDate]: 'Absent' as const,
      },
      ...(targetDate === TODAY_STR ? { attendanceStatus: 'Absent' as const } : {}),
    }));
    setStudents(updated);
    saveRecordsToStorage(updated);
  };

  // Styled Excel (.xls) Export with Institutional Design & Dynamic Graded Columns Only
  const handleExportCSV = () => {
    const universityName = 'Bangladesh University';
    const deptName =
      teacherDeptCode.toUpperCase() === 'CSE'
        ? 'Department of Computer Science & Engineering'
        : teacherDeptCode.toUpperCase() === 'EEE'
        ? 'Department of Electrical & Electronic Engineering'
        : teacherDeptCode.toUpperCase() === 'BBA'
        ? 'Department of Business Administration'
        : teacherDeptCode.toUpperCase() === 'ENG'
        ? 'Department of English'
        : teacherDeptCode.toUpperCase() === 'LAW'
        ? 'Department of Law'
        : `Department of ${teacherDeptCode}`;

    const midAssessments = COURSE_TERM_ASSESSMENTS.filter(a => a.term === 'mid');
    const finalAssessments = COURSE_TERM_ASSESSMENTS.filter(a => a.term === 'final');

    // ONLY include assessments that have at least one recorded mark (User: "zei filed e mark dibe na oi gula asbe na")
    const activeMidAssessments = midAssessments.filter(a => {
      return students.some(s => {
        const m = getStudentAssessmentMark(s.assignmentMarks, a.id);
        return typeof m === 'number' && !isNaN(m);
      });
    });

    const activeFinalAssessments = finalAssessments.filter(a => {
      return students.some(s => {
        const m = getStudentAssessmentMark(s.assignmentMarks, a.id);
        return typeof m === 'number' && !isNaN(m);
      });
    });

    const showMidTotal = activeMidAssessments.length > 0;
    const showFinalTotal = activeFinalAssessments.length > 0;
    const showGrandTotal = showMidTotal && showFinalTotal;

    // Calculate total columns for colspan
    const infoCols = 3; // #, Roll No, Student Name
    const attCols = 4 + classDates.length; // Att %, Total P, Total L, Total A, + dates
    const midCols = activeMidAssessments.length + (showMidTotal ? 1 : 0);
    const finalCols = activeFinalAssessments.length + (showFinalTotal ? 1 : 0);
    const grandCols = showGrandTotal ? 1 : 0;
    const totalCols = infoCols + attCols + midCols + finalCols + grandCols;

    // Accumulators for Summary Rows
    let totalBatchPresent = 0;
    let totalBatchLate = 0;
    let totalBatchAbsent = 0;
    let totalBatchAttRateSum = 0;

    const midSums: Record<string, number> = {};
    const midCounts: Record<string, number> = {};
    const midHighs: Record<string, number> = {};
    const midLows: Record<string, number> = {};

    activeMidAssessments.forEach(a => {
      midSums[a.id] = 0;
      midCounts[a.id] = 0;
      midHighs[a.id] = 0;
      midLows[a.id] = maxMarksMap[a.id] || a.defaultMaxMarks;
    });

    const finalSums: Record<string, number> = {};
    const finalCounts: Record<string, number> = {};
    const finalHighs: Record<string, number> = {};
    const finalLows: Record<string, number> = {};

    activeFinalAssessments.forEach(a => {
      finalSums[a.id] = 0;
      finalCounts[a.id] = 0;
      finalHighs[a.id] = 0;
      finalLows[a.id] = maxMarksMap[a.id] || a.defaultMaxMarks;
    });

    const datePresentCounts: Record<string, number> = {};
    classDates.forEach(d => {
      datePresentCounts[d] = 0;
    });

    let sumMidTotals = 0;
    let highMidTotal = 0;
    let lowMidTotal = 999;

    let sumFinalTotals = 0;
    let highFinalTotal = 0;
    let lowFinalTotal = 999;

    let sumGrandTotals = 0;
    let highGrandTotal = 0;
    let lowGrandTotal = 999;

    // Student Data Rows HTML
    const studentRowsHtml = students.map((s, idx) => {
      let pCount = 0;
      let lCount = 0;
      let aCount = 0;

      const dateCells = classDates.map(d => {
        const st = getStudentDateAttendance(s, d);
        if (st === 'Present') {
          pCount++;
          datePresentCounts[d] = (datePresentCounts[d] || 0) + 1;
          return `<td style="background-color:#dcfce7;color:#15803d;font-weight:bold;text-align:center;border:1px solid #cbd5e1;">P</td>`;
        } else if (st === 'Late') {
          lCount++;
          return `<td style="background-color:#fef3c7;color:#b45309;font-weight:bold;text-align:center;border:1px solid #cbd5e1;">L</td>`;
        } else {
          aCount++;
          return `<td style="background-color:#fee2e2;color:#b91c1c;font-weight:bold;text-align:center;border:1px solid #cbd5e1;">A</td>`;
        }
      }).join('');

      totalBatchPresent += pCount;
      totalBatchLate += lCount;
      totalBatchAbsent += aCount;

      const totalLecs = classDates.length;
      const attRate = totalLecs > 0 ? Math.round(((pCount + lCount * 0.5) / totalLecs) * 100) : 0;
      totalBatchAttRateSum += attRate;

      // Mid Marks
      let sMidSum = 0;
      const midCells = activeMidAssessments.map(a => {
        const m = getStudentAssessmentMark(s.assignmentMarks, a.id);
        if (typeof m === 'number') {
          sMidSum += m;
          midSums[a.id] += m;
          midCounts[a.id]++;
          if (m > midHighs[a.id]) midHighs[a.id] = m;
          if (m < midLows[a.id]) midLows[a.id] = m;
          return `<td style="background-color:#eef2ff;color:#312e81;font-weight:bold;text-align:center;border:1px solid #cbd5e1;">${m}</td>`;
        }
        return `<td style="background-color:#f8fafc;color:#94a3b8;text-align:center;border:1px solid #cbd5e1;">—</td>`;
      }).join('');

      sumMidTotals += sMidSum;
      if (sMidSum > highMidTotal) highMidTotal = sMidSum;
      if (sMidSum < lowMidTotal) lowMidTotal = sMidSum;

      // Final Marks
      let sFinalSum = 0;
      const finalCells = activeFinalAssessments.map(a => {
        const m = getStudentAssessmentMark(s.assignmentMarks, a.id);
        if (typeof m === 'number') {
          sFinalSum += m;
          finalSums[a.id] += m;
          finalCounts[a.id]++;
          if (m > finalHighs[a.id]) finalHighs[a.id] = m;
          if (m < finalLows[a.id]) finalLows[a.id] = m;
          return `<td style="background-color:#faf5ff;color:#6b21a8;font-weight:bold;text-align:center;border:1px solid #cbd5e1;">${m}</td>`;
        }
        return `<td style="background-color:#f8fafc;color:#94a3b8;text-align:center;border:1px solid #cbd5e1;">—</td>`;
      }).join('');

      sumFinalTotals += sFinalSum;
      if (sFinalSum > highFinalTotal) highFinalTotal = sFinalSum;
      if (sFinalSum < lowFinalTotal) lowFinalTotal = sFinalSum;

      const sGrand = sMidSum + sFinalSum;
      sumGrandTotals += sGrand;
      if (sGrand > highGrandTotal) highGrandTotal = sGrand;
      if (sGrand < lowGrandTotal) lowGrandTotal = sGrand;

      const attRateColor = attRate >= 80 ? '#15803d' : attRate >= 75 ? '#1d4ed8' : '#b91c1c';

      return `
        <tr>
          <td style="text-align:center;border:1px solid #cbd5e1;color:#64748b;">${idx + 1}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;font-weight:bold;mso-number-format:'\\@';">${s.roll}</td>
          <td style="text-align:left;border:1px solid #cbd5e1;font-weight:bold;color:#0f172a;padding-left:8px;">${s.name}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;font-weight:bold;color:${attRateColor};background-color:#f8fafc;">${attRate}%</td>
          <td style="text-align:center;border:1px solid #cbd5e1;color:#15803d;font-weight:bold;">${pCount}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;color:#b45309;font-weight:bold;">${lCount}</td>
          <td style="text-align:center;border:1px solid #cbd5e1;color:#b91c1c;font-weight:bold;">${aCount}</td>
          ${dateCells}
          ${midCells}
          ${showMidTotal ? `<td style="background-color:#e0e7ff;color:#1e1b4b;font-weight:bold;text-align:center;border:1px solid #cbd5e1;">${sMidSum}</td>` : ''}
          ${finalCells}
          ${showFinalTotal ? `<td style="background-color:#f3e8ff;color:#3b0764;font-weight:bold;text-align:center;border:1px solid #cbd5e1;">${sFinalSum}</td>` : ''}
          ${showGrandTotal ? `<td style="background-color:#fef3c7;color:#78350f;font-weight:bold;text-align:center;border:1px solid #cbd5e1;">${sGrand}</td>` : ''}
        </tr>
      `;
    }).join('');

    // Bottom Summary Averages & Stats
    const studentCount = students.length || 1;
    const avgAttRate = Math.round(totalBatchAttRateSum / studentCount);
    const avgMidTotal = (sumMidTotals / studentCount).toFixed(1);
    const avgFinalTotal = (sumFinalTotals / studentCount).toFixed(1);
    const avgGrandTotal = (sumGrandTotals / studentCount).toFixed(1);

    const summaryRowAvg = `
      <tr style="background-color:#f1f5f9;font-weight:bold;border-top:2px solid #64748b;">
        <td colspan="3" style="text-align:center;border:1px solid #cbd5e1;color:#0f172a;padding:8px;">CLASS AVERAGE / TOTAL</td>
        <td style="text-align:center;border:1px solid #cbd5e1;color:#1d4ed8;">${avgAttRate}%</td>
        <td style="text-align:center;border:1px solid #cbd5e1;color:#15803d;">${totalBatchPresent}</td>
        <td style="text-align:center;border:1px solid #cbd5e1;color:#b45309;">${totalBatchLate}</td>
        <td style="text-align:center;border:1px solid #cbd5e1;color:#b91c1c;">${totalBatchAbsent}</td>
        ${classDates.map(d => `<td style="text-align:center;border:1px solid #cbd5e1;color:#15803d;">${datePresentCounts[d] || 0} P</td>`).join('')}
        ${activeMidAssessments.map(a => {
          const c = midCounts[a.id];
          const val = c > 0 ? (midSums[a.id] / c).toFixed(1) : '—';
          return `<td style="text-align:center;border:1px solid #cbd5e1;color:#3730a3;">${val}</td>`;
        }).join('')}
        ${showMidTotal ? `<td style="text-align:center;border:1px solid #cbd5e1;color:#1e1b4b;background-color:#e0e7ff;">${avgMidTotal}</td>` : ''}
        ${activeFinalAssessments.map(a => {
          const c = finalCounts[a.id];
          const val = c > 0 ? (finalSums[a.id] / c).toFixed(1) : '—';
          return `<td style="text-align:center;border:1px solid #cbd5e1;color:#6b21a8;">${val}</td>`;
        }).join('')}
        ${showFinalTotal ? `<td style="text-align:center;border:1px solid #cbd5e1;color:#3b0764;background-color:#f3e8ff;">${avgFinalTotal}</td>` : ''}
        ${showGrandTotal ? `<td style="text-align:center;border:1px solid #cbd5e1;color:#78350f;background-color:#fef3c7;">${avgGrandTotal}</td>` : ''}
      </tr>
    `;

    const summaryRowHigh = `
      <tr style="background-color:#ecfdf5;font-weight:bold;">
        <td colspan="3" style="text-align:center;border:1px solid #cbd5e1;color:#047857;">HIGHEST MARKS</td>
        <td style="border:1px solid #cbd5e1;"></td>
        <td style="border:1px solid #cbd5e1;"></td>
        <td style="border:1px solid #cbd5e1;"></td>
        <td style="border:1px solid #cbd5e1;"></td>
        ${classDates.map(() => `<td style="border:1px solid #cbd5e1;"></td>`).join('')}
        ${activeMidAssessments.map(a => {
          const c = midCounts[a.id];
          const val = c > 0 ? midHighs[a.id] : '—';
          return `<td style="text-align:center;border:1px solid #cbd5e1;color:#047857;">${val}</td>`;
        }).join('')}
        ${showMidTotal ? `<td style="text-align:center;border:1px solid #cbd5e1;color:#047857;">${students.length > 0 ? highMidTotal : '—'}</td>` : ''}
        ${activeFinalAssessments.map(a => {
          const c = finalCounts[a.id];
          const val = c > 0 ? finalHighs[a.id] : '—';
          return `<td style="text-align:center;border:1px solid #cbd5e1;color:#047857;">${val}</td>`;
        }).join('')}
        ${showFinalTotal ? `<td style="text-align:center;border:1px solid #cbd5e1;color:#047857;">${students.length > 0 ? highFinalTotal : '—'}</td>` : ''}
        ${showGrandTotal ? `<td style="text-align:center;border:1px solid #cbd5e1;color:#047857;">${students.length > 0 ? highGrandTotal : '—'}</td>` : ''}
      </tr>
    `;

    const summaryRowLow = `
      <tr style="background-color:#fff1f2;font-weight:bold;">
        <td colspan="3" style="text-align:center;border:1px solid #cbd5e1;color:#be123c;">LOWEST MARKS</td>
        <td style="border:1px solid #cbd5e1;"></td>
        <td style="border:1px solid #cbd5e1;"></td>
        <td style="border:1px solid #cbd5e1;"></td>
        <td style="border:1px solid #cbd5e1;"></td>
        ${classDates.map(() => `<td style="border:1px solid #cbd5e1;"></td>`).join('')}
        ${activeMidAssessments.map(a => {
          const c = midCounts[a.id];
          const val = c > 0 ? midLows[a.id] : '—';
          return `<td style="text-align:center;border:1px solid #cbd5e1;color:#be123c;">${val}</td>`;
        }).join('')}
        ${showMidTotal ? `<td style="text-align:center;border:1px solid #cbd5e1;color:#be123c;">${students.length > 0 ? (lowMidTotal === 999 ? 0 : lowMidTotal) : '—'}</td>` : ''}
        ${activeFinalAssessments.map(a => {
          const c = finalCounts[a.id];
          const val = c > 0 ? finalLows[a.id] : '—';
          return `<td style="text-align:center;border:1px solid #cbd5e1;color:#be123c;">${val}</td>`;
        }).join('')}
        ${showFinalTotal ? `<td style="text-align:center;border:1px solid #cbd5e1;color:#be123c;">${students.length > 0 ? (lowFinalTotal === 999 ? 0 : lowFinalTotal) : '—'}</td>` : ''}
        ${showGrandTotal ? `<td style="text-align:center;border:1px solid #cbd5e1;color:#be123c;">${students.length > 0 ? (lowGrandTotal === 999 ? 0 : lowGrandTotal) : '—'}</td>` : ''}
      </tr>
    `;

    // Complete HTML Excel Template with MSO styling and XML
    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Attendance & Marks</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines />
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; }
          table { border-collapse: collapse; width: 100%; font-size: 10pt; }
          th, td { border: 1px solid #cbd5e1; padding: 5px 8px; vertical-align: middle; }
        </style>
      </head>
      <body>
        <table>
          <!-- TOP INSTITUTIONAL BANNER -->
          <tr>
            <td colspan="${totalCols}" style="text-align:center;font-size:16pt;font-weight:bold;color:#990000;padding:10px 0;border:none;">
              ${universityName}
            </td>
          </tr>
          <tr>
            <td colspan="${totalCols}" style="text-align:center;font-size:12pt;font-weight:bold;color:#1e293b;padding-bottom:4px;border:none;">
              ${deptName}
            </td>
          </tr>
          <tr>
            <td colspan="${totalCols}" style="text-align:center;font-size:11pt;font-weight:600;color:#334155;padding-bottom:3px;border:none;">
              Course: ${courseTitle} (${courseCode})
            </td>
          </tr>
          <tr>
            <td colspan="${totalCols}" style="text-align:center;font-size:9pt;color:#64748b;padding-bottom:12px;border:none;">
              Batch: ${batch} &nbsp;|&nbsp; Section: ${section} &nbsp;|&nbsp; Total Students: ${students.length} &nbsp;|&nbsp; Generated on: ${TODAY_STR}
            </td>
          </tr>
          <tr><td colspan="${totalCols}" style="height:8px;border:none;"></td></tr>

          <!-- SUPER HEADERS -->
          <tr style="font-weight:bold;text-transform:uppercase;font-size:9pt;text-align:center;">
            <th colspan="${infoCols}" style="background-color:#e2e8f0;color:#334155;border:1px solid #94a3b8;padding:6px;">
              Student Information
            </th>
            <th colspan="${attCols}" style="background-color:#dbeafe;color:#1e40af;border:1px solid #93c5fd;padding:6px;">
              Class Attendance Matrix (${classDates.length} Classes)
            </th>
            ${activeMidAssessments.length > 0 ? `
              <th colspan="${midCols}" style="background-color:#e0e7ff;color:#3730a3;border:1px solid #a5b4fc;padding:6px;">
                Mid Term Assessments
              </th>
            ` : ''}
            ${activeFinalAssessments.length > 0 ? `
              <th colspan="${finalCols}" style="background-color:#f3e8ff;color:#6b21a8;border:1px solid #d8b4fe;padding:6px;">
                Final Term Assessments
              </th>
            ` : ''}
            ${showGrandTotal ? `
              <th style="background-color:#fef3c7;color:#92400e;border:1px solid #fde68a;padding:6px;">
                Total
              </th>
            ` : ''}
          </tr>

          <!-- COLUMN HEADERS -->
          <tr style="background-color:#f8fafc;font-weight:bold;font-size:9.5pt;text-align:center;border-bottom:2px solid #64748b;">
            <th style="border:1px solid #cbd5e1;width:35px;">#</th>
            <th style="border:1px solid #cbd5e1;width:85px;">Roll No</th>
            <th style="border:1px solid #cbd5e1;width:180px;text-align:left;padding-left:8px;">Student Name</th>
            <th style="border:1px solid #cbd5e1;background-color:#eff6ff;color:#1e40af;">Att %</th>
            <th style="border:1px solid #cbd5e1;color:#15803d;width:35px;">P</th>
            <th style="border:1px solid #cbd5e1;color:#b45309;width:35px;">L</th>
            <th style="border:1px solid #cbd5e1;color:#b91c1c;width:35px;">A</th>
            ${classDates.map((d, i) => `
              <th style="border:1px solid #cbd5e1;font-weight:bold;background-color:#f1f5f9;width:65px;">
                L${i + 1}<br><span style="font-size:7.5pt;font-weight:normal;color:#64748b;">${d}</span>
              </th>
            `).join('')}
            ${activeMidAssessments.map(a => `
              <th style="border:1px solid #cbd5e1;background-color:#e0e7ff;color:#312e81;width:80px;">
                ${a.name}<br><span style="font-size:7.5pt;font-weight:normal;color:#6366f1;">Max: ${maxMarksMap[a.id] || a.defaultMaxMarks}</span>
              </th>
            `).join('')}
            ${showMidTotal ? `<th style="border:1px solid #cbd5e1;background-color:#c7d2fe;color:#1e1b4b;width:75px;">Mid Total</th>` : ''}
            ${activeFinalAssessments.map(a => `
              <th style="border:1px solid #cbd5e1;background-color:#f3e8ff;color:#6b21a8;width:80px;">
                ${a.name}<br><span style="font-size:7.5pt;font-weight:normal;color:#a855f7;">Max: ${maxMarksMap[a.id] || a.defaultMaxMarks}</span>
              </th>
            `).join('')}
            ${showFinalTotal ? `<th style="border:1px solid #cbd5e1;background-color:#e9d5ff;color:#3b0764;width:75px;">Final Total</th>` : ''}
            ${showGrandTotal ? `<th style="border:1px solid #cbd5e1;background-color:#fde68a;color:#78350f;width:80px;">Grand Total</th>` : ''}
          </tr>

          <!-- STUDENT ROWS -->
          ${studentRowsHtml}

          <!-- BLANK SEPARATOR -->
          <tr><td colspan="${totalCols}" style="height:8px;border:none;"></td></tr>

          <!-- SUMMARY FOOTER -->
          ${summaryRowAvg}
          ${summaryRowHigh}
          ${summaryRowLow}
        </table>
      </body>
      </html>
    `;

    // Download formatted Excel Worksheet (.xls)
    const blob = new Blob([excelHtml], {
      type: 'application/vnd.ms-excel;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${courseCode}_Batch_${batch}_Section_${section}_Sheet.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderNoticesView = () => (
    <div className="bg-white rounded-lg border border-slate-200/90 p-3 sm:p-4 shadow-2xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-[#990000]">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Class Notice Board</h2>
            <p className="text-[11px] text-slate-500">Post announcements, next exam dates, and to-do reminders for Batch {batch}</p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-slate-700">
          {notices.length} Notice{notices.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Add Notice Input Form */}
      <form onSubmit={handleAddNotice} className="flex gap-2">
        <input
          type="text"
          value={newNoticeText}
          onChange={e => setNewNoticeText(e.target.value)}
          placeholder="Write notice (e.g. Next CT-1 will be held on Sunday 10 AM, Project submission next week)..."
          className="flex-1 text-xs bg-slate-50 border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-[#990000] focus:bg-white shadow-2xs"
        />
        <button
          type="submit"
          disabled={!newNoticeText.trim()}
          className="px-3.5 py-2 rounded-md bg-[#990000] hover:bg-[#7a0000] disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-2xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Post Notice</span>
        </button>
      </form>

      {/* Notice List (Latest first) */}
      {notices.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-lg text-xs text-slate-400 space-y-1">
          <Bell className="w-6 h-6 text-slate-300 mx-auto mb-1" />
          <p className="font-semibold text-slate-600">No notices posted yet</p>
          <p className="text-[11px]">Type above to announce next exam dates, quizzes, or assignments.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notices.map((n, idx) => {
            const isEditing = editingNoticeId === n.id;
            return (
              <div
                key={n.id}
                className={`p-3 rounded-lg border transition-all ${
                  idx === 0 ? 'bg-red-50/30 border-red-200 shadow-2xs' : 'bg-white border-slate-200'
                }`}
              >
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editingNoticeText}
                      onChange={e => setEditingNoticeText(e.target.value)}
                      className="flex-1 text-xs bg-white border border-[#990000] rounded px-2.5 py-1.5 text-slate-900 focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveEditNotice(n.id)}
                      className="p-1.5 rounded bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                      title="Save"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingNoticeId(null)}
                      className="p-1.5 rounded bg-slate-200 text-slate-700 hover:bg-slate-300 transition-colors"
                      title="Cancel"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {idx === 0 && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-[#990000] text-white">
                            Latest
                          </span>
                        )}
                        <span className="text-[10px] font-mono font-semibold text-slate-500">
                          {n.date || TODAY_STR}
                        </span>
                        {n.createdAt && (
                          <span className="text-[10px] font-mono text-slate-400">
                            • {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-800 font-medium whitespace-pre-wrap leading-relaxed">
                        {n.text}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 pt-0.5">
                      <button
                        type="button"
                        onClick={() => handleStartEditNotice(n)}
                        className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                        title="Edit Notice"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteNotice(n.id)}
                        className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete Notice"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // =========================================================================
  // 1. MOBILE PHONE VIEW (< md) — ZERO UNNECESSARY TEXT, THUMB-FRIENDLY
  // =========================================================================
  const renderMobileView = () => (
    <div className="w-full space-y-3 pb-16 animate-fadeIn">
      {/* Top Info Bar */}
      <div className="bg-white rounded-lg border border-slate-200/90 p-3 shadow-2xs space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => navigate('/teacher/courses')}
              className="p-1.5 -ml-1 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              title="Back to Courses"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mono font-bold text-xs text-[#990000] bg-red-50 px-1.5 py-0.5 rounded border border-red-200">
                  {courseCode}
                </span>
                <span className="font-mono font-semibold text-xs text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                  Batch {batch} ({section})
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-800 truncate mt-0.5">
                {courseTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => setIsAddStudentModalOpen(true)}
              className="p-1.5 rounded bg-[#990000] text-white hover:bg-[#7a0000] transition-colors cursor-pointer shadow-2xs"
              title="Add Student (Retake/Recourse)"
            >
              <UserPlus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                refetchStudents();
                refetchRegistrations();
              }}
              disabled={isFetchingStudents}
              className="p-1.5 rounded bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#990000] transition-colors cursor-pointer"
              title="Sync Database"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetchingStudents ? 'animate-spin text-[#990000]' : ''}`} />
            </button>
            <button
              onClick={handleExportCSV}
              className="p-1.5 rounded bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#990000] transition-colors cursor-pointer"
              title="Export CSV"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Mode Tabs: 4 tabs on a single line */}
        <div className="grid grid-cols-4 gap-1 p-0.5 bg-slate-100 rounded-md text-[11px] sm:text-xs font-semibold whitespace-nowrap">
          <button
            onClick={() => setActiveTab('attendance')}
            className={`py-1 rounded text-center transition-all cursor-pointer ${
              activeTab === 'attendance'
                ? 'bg-white text-[#990000] shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Attendance
          </button>
          <button
            onClick={() => setActiveTab('marks')}
            className={`py-1 rounded text-center transition-all cursor-pointer ${
              activeTab === 'marks'
                ? 'bg-white text-[#990000] shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Assessment
          </button>
          <button
            onClick={() => setActiveTab('notices')}
            className={`py-1 rounded text-center transition-all cursor-pointer ${
              activeTab === 'notices'
                ? 'bg-white text-[#990000] shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Notice
          </button>
          <button
            onClick={() => {
              navigate(
                `/teacher/courses/batch=${batch}&section=${section}&code=${encodeURIComponent(courseCode)}${
                  studentId ? `?student=${encodeURIComponent(studentId)}&` : '?'
                }view=sheet`
              );
            }}
            className={`py-1 rounded text-center transition-all cursor-pointer ${
              isSheetView
                ? 'bg-white text-[#990000] shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sheet
          </button>
        </div>
      </div>

      {/* Save Toast Feedback */}
      {showSaveToast && (
        <div className="bg-emerald-600 text-white text-[11px] font-semibold py-1 px-3 rounded flex items-center justify-center gap-1.5 shadow-sm animate-fadeIn">
          <Check className="w-3.5 h-3.5" />
          <span>Saved to Records</span>
        </div>
      )}

      {/* TAB 1: ATTENDANCE (Mobile) */}
      {activeTab === 'attendance' && (
        <div className="space-y-2.5">
          {/* Attendance Toolbar: Date Selector + Stats */}
          <div className="bg-white rounded-lg border border-slate-200/90 p-2.5 shadow-2xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <BrandDatePicker
                  value={selectedDate}
                  onChange={newDate => handleAddLectureDate(newDate)}
                  compact
                />
              </div>

              {students.length > 0 && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleMarkAll('Present')}
                    className="px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    All P
                  </button>
                  <button
                    onClick={() => handleMarkAll('Absent')}
                    className="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    All A
                  </button>
                </div>
              )}
            </div>

            {/* Attendance Mini Stats */}
            <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-slate-100 text-center font-mono">
              <div className="p-1 rounded bg-slate-50 border border-slate-100">
                <span className="text-[9px] uppercase text-slate-400 block font-sans">total</span>
                <span className="text-xs font-bold text-slate-800">{attendanceStats.total}</span>
              </div>
              <div className="p-1 rounded bg-emerald-50/70 border border-emerald-100">
                <span className="text-[9px] uppercase text-emerald-600 block font-sans">present</span>
                <span className="text-xs font-bold text-emerald-700">{attendanceStats.present}</span>
              </div>
              <div className="p-1 rounded bg-rose-50/70 border border-rose-100">
                <span className="text-[9px] uppercase text-rose-600 block font-sans">absent</span>
                <span className="text-xs font-bold text-rose-700">{attendanceStats.absent}</span>
              </div>
              <button
                onClick={() => {
                  navigate(
                    `/teacher/courses/batch=${batch}&section=${section}&code=${encodeURIComponent(courseCode)}${
                      studentId ? `?student=${encodeURIComponent(studentId)}&` : '?'
                    }view=sheet`
                  );
                }}
                className="p-1 rounded bg-blue-50/70 hover:bg-blue-100 border border-blue-200 text-left transition-colors cursor-pointer"
                title="Click to view Batch Date-wise Attendance Sheet for all students"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[9px] uppercase text-blue-600 block font-sans">rate</span>
                  <Users className="w-2.5 h-2.5 text-blue-500" />
                </div>
                <span className="text-xs font-bold text-blue-700">{attendanceStats.rate}%</span>
              </button>
            </div>
          </div>

          {/* Search Filter */}
          {students.length > 0 && (
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search roll or name..."
                className="w-full pl-8 pr-7 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#990000] shadow-2xs font-sans"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Student Cards List or Real Empty State */}
          {isLoadingStudents ? (
            <div className="p-8 text-center bg-white rounded-lg border border-slate-200 shadow-2xs">
              <RefreshCw className="w-5 h-5 text-[#990000] animate-spin mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-medium">Loading registered students from database...</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-lg border border-slate-200 text-xs text-slate-500 space-y-2 shadow-2xs">
              <Users className="w-8 h-8 text-slate-300 mx-auto mb-1" />
              <p className="font-bold text-slate-800 text-sm">
                {searchQuery ? 'No matching students' : 'No registered students found'}
              </p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                {searchQuery
                  ? `No student matching "${searchQuery}" in Batch ${batch} (Section ${section})`
                  : `No students are registered in Batch ${batch} (Section ${section}) in ${teacherDeptCode} department yet.`}
              </p>
              <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                <button
                  onClick={() => setIsAddStudentModalOpen(true)}
                  className="px-3 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add Student to Section {section}</span>
                </button>
                <button
                  onClick={() => {
                    refetchStudents();
                    refetchRegistrations();
                  }}
                  disabled={isFetchingStudents}
                  className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isFetchingStudents ? 'animate-spin text-[#990000]' : ''}`} />
                  <span>Sync Database</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredStudents.map((s, idx) => {
                const currentStatus = getStudentDateAttendance(s, selectedDate);
                const rate = getStudentOverallRate(s);

                return (
                  <div
                    key={s.id}
                    onClick={() => handleOpenStudent(s.roll)}
                    className="bg-white rounded-lg border border-slate-200/90 p-2.5 shadow-2xs space-y-1.5 transition-colors hover:border-[#990000]/60 active:bg-slate-50 cursor-pointer"
                  >
                    {/* Top Row: #1 and ID/Roll on Top */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-mono font-semibold text-slate-400">
                          #{idx + 1}
                        </span>
                        <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                          {s.roll}
                        </span>
                        {s.registrationType && s.registrationType !== 'REGULAR' && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200 uppercase">
                            {s.registrationType}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-[10px] font-bold text-slate-500">
                          {rate}% attendance
                        </span>
                        <ChevronRight className="w-3 h-3 text-slate-400" />
                      </div>
                    </div>

                    {/* Bottom Row: Name (Left, with ellipsis ... if long) + Attendance [ P ] [ L ] [ A ] (Right) */}
                    <div className="flex items-center justify-between gap-2.5 min-w-0">
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-xs font-semibold text-slate-800 truncate"
                          title={s.name}
                        >
                          {s.name}
                        </p>
                      </div>

                      {/* Attendance Buttons P, L, A */}
                      <div
                        className="inline-flex rounded-md p-0.5 bg-slate-100 border border-slate-200 shrink-0"
                        onClick={e => e.stopPropagation()}
                      >
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            handleToggleAttendance(s.id, 'Present');
                          }}
                          className={`w-7 h-7 rounded text-xs font-bold font-mono transition-all flex items-center justify-center cursor-pointer ${
                            currentStatus === 'Present'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
                          }`}
                          title="Present"
                        >
                          P
                        </button>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            handleToggleAttendance(s.id, 'Late');
                          }}
                          className={`w-7 h-7 rounded text-xs font-bold font-mono transition-all flex items-center justify-center cursor-pointer ${
                            currentStatus === 'Late'
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'text-slate-600 hover:text-amber-700 hover:bg-amber-50'
                          }`}
                          title="Late"
                        >
                          L
                        </button>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            handleToggleAttendance(s.id, 'Absent');
                          }}
                          className={`w-7 h-7 rounded text-xs font-bold font-mono transition-all flex items-center justify-center cursor-pointer ${
                            currentStatus === 'Absent'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'text-slate-600 hover:text-rose-700 hover:bg-rose-50'
                          }`}
                          title="Absent"
                        >
                          A
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: NOTICES (Mobile) */}
      {activeTab === 'notices' && (
        renderNoticesView()
      )}

      {/* TAB 2: ASSESSMENT (Mobile) */}
      {activeTab === 'marks' && (
        <div className="space-y-2.5">
          {/* Assessment Selector: Mid Term & Final Term */}
          <div className="bg-white rounded-lg border border-slate-200/90 p-2.5 shadow-2xs space-y-2">
            {/* Mid / Final Segmented Switcher & Assessment Dropdown */}
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded border border-slate-200 text-xs font-mono shrink-0">
                <button
                  type="button"
                  onClick={() => handleSelectTerm('mid')}
                  className={`px-2.5 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                    assessmentTerm === 'mid'
                      ? 'bg-[#990000] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Mid Term
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectTerm('final')}
                  className={`px-2.5 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                    assessmentTerm === 'final'
                      ? 'bg-[#990000] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Final Term
                </button>
              </div>

              {/* Assessment Dropdown */}
              <div className="relative flex-1 min-w-[170px]">
                <select
                  value={selectedAssessmentId}
                  onChange={e => setSelectedAssessmentId(e.target.value)}
                  className="w-full appearance-none bg-white border border-slate-300 hover:border-[#990000] text-slate-800 font-semibold text-xs rounded-md pl-3 pr-7 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000] shadow-2xs cursor-pointer truncate transition-colors"
                >
                  {activeTermAssessments.map(asg => {
                    const max = maxMarksMap[asg.id] || asg.defaultMaxMarks;
                    return (
                      <option key={asg.id} value={asg.id}>
                        {asg.name} ({max})
                      </option>
                    );
                  })}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Assessment Config & Metrics Row (Editable Max Marks + Stats matching Desktop) */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs font-mono flex-wrap">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleAssessmentActive(activeAssessment.id)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer transition-all ${
                    activeAssessmentIds.includes(activeAssessment.id)
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-slate-200 text-slate-600 border border-slate-300'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${activeAssessmentIds.includes(activeAssessment.id) ? 'bg-emerald-600' : 'bg-slate-400'}`} />
                  <span>{activeAssessmentIds.includes(activeAssessment.id) ? 'Active' : 'Off'}</span>
                </button>

                <div className="flex items-center gap-1">
                  <span className="text-slate-500 font-sans text-xs">Max:</span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    disabled={!activeAssessmentIds.includes(activeAssessment.id)}
                    value={activeAssessment.maxMarks}
                    onChange={e => handleUpdateMaxMarks(parseInt(e.target.value) || 20)}
                    className={`w-13 text-center font-bold rounded px-1.5 py-0.5 text-xs ${
                      activeAssessmentIds.includes(activeAssessment.id)
                        ? 'bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-[#990000]'
                        : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  />
                </div>
              </div>

              <div className="h-4 w-px bg-slate-300" />

              <div className="flex items-center gap-2.5 text-xs font-bold">
                <span className="text-purple-700">Avg: {marksStats.avg}</span>
                <span className="text-emerald-700">High: {marksStats.highest}</span>
                <span className="text-amber-700">Low: {marksStats.lowest}</span>
              </div>
            </div>
          </div>

          {/* Student Marks List */}
          {filteredStudents.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-lg border border-slate-200 text-xs text-slate-500">
              No registered students found
            </div>
          ) : (
            <div className="space-y-2">
              {filteredStudents.map((s, idx) => {
                const currentMark = getStudentAssessmentMark(s.assignmentMarks, activeAssessment.id) ?? '';

                return (
                  <div
                    key={s.id}
                    onClick={() => handleOpenStudent(s.roll)}
                    className="bg-white rounded-lg border border-slate-200/90 p-2.5 shadow-2xs flex items-center justify-between gap-3 cursor-pointer hover:border-[#990000]/60 active:bg-slate-50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-slate-400">#{idx + 1}</span>
                        <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                          {s.roll}
                        </span>
                        <ChevronRight className="w-3 h-3 text-slate-400 inline" />
                      </div>
                      <p className="text-xs font-semibold text-slate-800 truncate mt-0.5">
                        {s.name}
                      </p>
                    </div>

                    {/* Inline Score Input */}
                    <div
                      className="flex items-center gap-1.5 shrink-0"
                      onClick={e => e.stopPropagation()}
                    >
                      <input
                        type="number"
                        min={0}
                        max={activeAssessment.maxMarks}
                        disabled={!activeAssessmentIds.includes(activeAssessment.id)}
                        value={currentMark}
                        placeholder={activeAssessmentIds.includes(activeAssessment.id) ? '' : 'Off'}
                        onChange={e => {
                          if (!activeAssessmentIds.includes(activeAssessment.id)) return;
                          handleUpdateMarks(s.id, parseFloat(e.target.value) || 0);
                        }}
                        onClick={e => e.stopPropagation()}
                        className={`w-14 text-center font-mono font-bold text-xs rounded px-1.5 py-1 ${
                          activeAssessmentIds.includes(activeAssessment.id)
                            ? 'text-slate-900 bg-slate-50 border border-slate-300 focus:outline-none focus:border-[#990000] focus:bg-white'
                            : 'text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed opacity-60'
                        }`}
                      />
                      <span className="font-mono text-xs text-slate-400">
                        / {activeAssessment.maxMarks}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: FULL SHEET (Mobile) */}
      {activeTab === 'sheet' && (
        <div className="bg-white rounded-lg border border-slate-200/90 p-3 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Semester Continuous Matrix
            </span>
            <button
              onClick={handleExportCSV}
              disabled={students.length === 0}
              className="px-2.5 py-1 rounded bg-[#990000] disabled:bg-slate-300 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3 h-3" />
              <span>Export CSV</span>
            </button>
          </div>

          {students.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              No registered students to display in sheet.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded">
              <table className="w-full text-[11px] font-sans">
                <thead className="bg-slate-50 border-b border-slate-200 font-mono text-[10px] text-slate-600">
                  <tr>
                    <th className="p-2 text-left">Roll</th>
                    <th className="p-2 text-left">Name</th>
                    <th className="p-2 text-center">Att %</th>
                    <th className="p-2 text-center">CT1</th>
                    <th className="p-2 text-center">CT2</th>
                    <th className="p-2 text-center">Asg1</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map(s => (
                    <tr
                      key={s.id}
                      onClick={() => handleOpenStudent(s.roll)}
                      className="hover:bg-slate-50/50 cursor-pointer"
                    >
                      <td className="p-2 font-mono font-bold text-slate-900">
                        <span className="text-[#990000] underline underline-offset-2">{s.roll}</span>
                      </td>
                      <td className="p-2 text-slate-800 truncate max-w-[100px]">{s.name}</td>
                      <td className="p-2 text-center font-mono font-bold text-blue-700">
                        {getStudentOverallRate(s)}%
                      </td>
                      <td className="p-2 text-center font-mono">{s.assignmentMarks?.['ct1'] ?? '—'}</td>
                      <td className="p-2 text-center font-mono">{s.assignmentMarks?.['ct2'] ?? '—'}</td>
                      <td className="p-2 text-center font-mono">{s.assignmentMarks?.['assignment1'] ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );

  // =========================================================================
  // 2. BIG SCREEN DESKTOP VIEW (>= md) — CLEAN, PROFESSIONAL WORKSPACE
  // =========================================================================
  const renderDesktopView = () => (
    <div className="w-full space-y-4 animate-fadeIn">
      {/* Top Banner Card: Clean Course Info & Fast Action Bar */}
      <div className="bg-white border border-slate-200 rounded p-4 shadow-2xs border-t-3 border-t-[#990000]">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100 flex-wrap">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/teacher/courses')}
              className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              title="Back to Assigned Courses"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-xs text-[#990000] bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                  {courseCode}
                </span>
                <span className="font-mono font-semibold text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  Batch {batch} (Section {section})
                </span>
              </div>
              <h1 className="text-base font-bold text-slate-900 tracking-tight mt-1">
                {courseTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mode Switcher Tabs */}
            <div className="bg-slate-100 p-0.5 rounded border border-slate-200 flex items-center text-xs font-bold whitespace-nowrap">
              <button
                onClick={() => setActiveTab('attendance')}
                className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
                  activeTab === 'attendance'
                    ? 'bg-[#990000] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Attendance
              </button>
              <button
                onClick={() => setActiveTab('marks')}
                className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
                  activeTab === 'marks'
                    ? 'bg-[#990000] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Assessment
              </button>
              <button
                onClick={() => setActiveTab('notices')}
                className={`px-3 py-1.5 rounded transition-all cursor-pointer inline-flex items-center gap-1 ${
                  activeTab === 'notices'
                    ? 'bg-[#990000] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>Notice</span>
                {notices.length > 0 && (
                  <span className="w-4 h-4 rounded-full bg-white/20 text-[10px] flex items-center justify-center font-mono">
                    {notices.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => {
                  navigate(
                    `/teacher/courses/batch=${batch}&section=${section}&code=${encodeURIComponent(courseCode)}${
                      studentId ? `?student=${encodeURIComponent(studentId)}&` : '?'
                    }view=sheet`
                  );
                }}
                className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
                  isSheetView
                    ? 'bg-[#990000] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Full Sheet
              </button>
            </div>

            <button
              onClick={() => setIsAddStudentModalOpen(true)}
              className="px-3 py-1.5 rounded bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              title="Add Retake, Recourse, or External Student"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Student</span>
            </button>

            <button
              onClick={() => {
                refetchStudents();
                refetchRegistrations();
              }}
              disabled={isFetchingStudents}
              className="p-1.5 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition-colors cursor-pointer"
              title="Sync Database"
            >
              <RefreshCw className={`w-4 h-4 ${isFetchingStudents ? 'animate-spin text-[#990000]' : ''}`} />
            </button>

            <button
              onClick={handleExportCSV}
              disabled={students.length === 0}
              className="px-3 py-1.5 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              title="Download CSV Spreadsheet"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Desktop Quick Metrics Grid */}
        <div className="grid grid-cols-4 gap-3 pt-3 text-xs font-mono">
          <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
            <span className="text-[10px] uppercase font-sans text-slate-400 block font-semibold">Registered Students</span>
            <span className="font-bold text-slate-900 text-sm">{attendanceStats.total}</span>
          </div>
          <div className="p-2.5 rounded bg-emerald-50/70 border border-emerald-100">
            <span className="text-[10px] uppercase font-sans text-emerald-600 block font-semibold">Present Today</span>
            <span className="font-bold text-emerald-700 text-sm">{attendanceStats.present}</span>
          </div>
          <div className="p-2.5 rounded bg-rose-50/70 border border-rose-100">
            <span className="text-[10px] uppercase font-sans text-rose-600 block font-semibold">Absent</span>
            <span className="font-bold text-rose-700 text-sm">{attendanceStats.absent}</span>
          </div>
          <button
            onClick={() => {
              navigate(
                `/teacher/courses/batch=${batch}&section=${section}&code=${encodeURIComponent(courseCode)}${
                  studentId ? `?student=${encodeURIComponent(studentId)}&` : '?'
                }view=sheet`
              );
            }}
            className="p-2.5 rounded bg-blue-50/70 hover:bg-blue-100/90 border border-blue-200 transition-all cursor-pointer text-left group"
            title="Click to view Batch Date-wise Attendance Sheet"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-sans text-blue-600 block font-semibold group-hover:text-blue-800">
                Attendance Rate
              </span>
              <Users className="w-3.5 h-3.5 text-blue-500 group-hover:scale-110 transition-transform" />
            </div>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="font-bold text-blue-700 text-sm">{attendanceStats.rate}%</span>
              <span className="text-[10px] text-blue-600/80 font-sans group-hover:underline">View All Dates →</span>
            </div>
          </button>
        </div>
      </div>

      {/* Save Notification */}
      {showSaveToast && (
        <div className="bg-emerald-600 text-white text-xs font-semibold py-1 px-3 rounded flex items-center justify-center gap-1.5 shadow-sm animate-fadeIn">
          <Check className="w-3.5 h-3.5" />
          <span>Records saved successfully</span>
        </div>
      )}

      {/* TAB 1: ATTENDANCE TABLE (Desktop) */}
      {activeTab === 'attendance' && (
        <div className="bg-white border border-slate-200 rounded shadow-2xs overflow-hidden">
          {/* Action Toolbar */}
          <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Lecture Date:</span>
              <BrandDatePicker
                value={selectedDate}
                onChange={newDate => handleAddLectureDate(newDate)}
              />

              {students.length > 0 && (
                <>
                  <div className="h-4 w-px bg-slate-300 mx-1" />

                  <button
                    onClick={() => handleMarkAll('Present')}
                    className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Mark All Present
                  </button>
                  <button
                    onClick={() => handleMarkAll('Absent')}
                    className="px-2.5 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Mark All Absent
                  </button>
                </>
              )}
            </div>

            {/* Search Input */}
            {students.length > 0 && (
              <div className="relative w-64">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search roll or name..."
                  className="w-full pl-8 pr-7 py-1 bg-white border border-slate-300 rounded text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#990000]"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Table or Real Empty State */}
          {isLoadingStudents ? (
            <div className="p-12 text-center">
              <RefreshCw className="w-6 h-6 text-[#990000] animate-spin mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-medium">Loading registered students from database...</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-1" />
              <p className="font-bold text-slate-800 text-sm">
                {searchQuery ? 'No matching students found' : 'No registered students in this batch'}
              </p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                {searchQuery
                  ? `No student matching "${searchQuery}" was found in Batch ${batch}.`
                  : `There are no students registered under Batch ${batch} (${teacherDeptCode} department) in the database.`}
              </p>
              <button
                onClick={() => refetchStudents()}
                disabled={isFetchingStudents}
                className="mt-3 px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isFetchingStudents ? 'animate-spin text-[#990000]' : ''}`} />
                <span>Sync with Database</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[11px]">
                  <tr>
                    <th className="py-2.5 px-3 text-left w-12 font-semibold">#</th>
                    <th className="py-2.5 px-3 text-left w-36 font-semibold">Roll No</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Student Name</th>
                    <th className="py-2.5 px-3 text-center w-48 font-semibold">Today's Status</th>
                    <th className="py-2.5 px-3 text-center w-36 font-semibold">Semester Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((s, idx) => {
                    const currentStatus = getStudentDateAttendance(s, selectedDate);
                    const rate = getStudentOverallRate(s);

                    return (
                      <tr
                        key={s.id}
                        onClick={() => handleOpenStudent(s.roll)}
                        className="hover:bg-red-50/20 transition-colors cursor-pointer group"
                      >
                        <td className="py-2 px-3 font-mono text-slate-400 group-hover:text-[#990000]">{idx + 1}</td>
                        <td className="py-2 px-3 font-mono font-bold text-slate-900">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 border border-slate-200 group-hover:bg-[#990000] group-hover:text-white group-hover:border-[#990000] transition-colors">
                            {s.roll}
                          </span>
                        </td>
                        <td className="py-2 px-3 font-medium text-slate-800">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="group-hover:text-[#990000] transition-colors">{s.name}</span>
                              {s.registrationType && s.registrationType !== 'REGULAR' && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200 uppercase">
                                  {s.registrationType} {s.originalBatch ? `(${s.originalBatch})` : ''}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setStudentToDrop(s);
                                }}
                                className="p-1 rounded text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100"
                                title="Remove/Drop student from course"
                              >
                                <UserMinus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-[10px] text-slate-400 opacity-0 group-hover:opacity-100 font-sans transition-opacity">
                                View Student &rarr;
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-2 px-3 text-center" onClick={e => e.stopPropagation()}>
                          <div className="inline-flex rounded-md p-0.5 bg-slate-100 border border-slate-200">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleAttendance(s.id, 'Present');
                              }}
                              className={`px-3 py-0.5 rounded text-xs font-bold font-mono transition-colors cursor-pointer ${
                                currentStatus === 'Present'
                                  ? 'bg-emerald-600 text-white shadow-2xs'
                                  : 'text-slate-600 hover:text-emerald-700'
                              }`}
                            >
                              P
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleAttendance(s.id, 'Late');
                              }}
                              className={`px-3 py-0.5 rounded text-xs font-bold font-mono transition-colors cursor-pointer ${
                                currentStatus === 'Late'
                                  ? 'bg-amber-500 text-white shadow-2xs'
                                  : 'text-slate-600 hover:text-amber-700'
                              }`}
                            >
                              L
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleAttendance(s.id, 'Absent');
                              }}
                              className={`px-3 py-0.5 rounded text-xs font-bold font-mono transition-colors cursor-pointer ${
                                currentStatus === 'Absent'
                                  ? 'bg-rose-600 text-white shadow-2xs'
                                  : 'text-slate-600 hover:text-rose-700'
                              }`}
                            >
                              A
                            </button>
                          </div>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  rate >= 80 ? 'bg-emerald-500' : rate >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                                }`}
                                style={{ width: `${rate}%` }}
                              />
                            </div>
                            <span className="font-mono font-bold text-slate-700 text-xs w-8 text-right">
                              {rate}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB: NOTICES (Desktop) */}
      {activeTab === 'notices' && (
        renderNoticesView()
      )}

      {/* TAB 2: MARKS TABLE (Desktop) */}
      {activeTab === 'marks' && (
        <div className="bg-white border border-slate-200 rounded shadow-2xs overflow-hidden">
          {/* Assessment Selector Strip */}
          <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              {/* Mid / Final Switcher */}
              <div className="flex items-center gap-1 bg-white p-0.5 rounded border border-slate-200 text-xs font-mono">
                <button
                  onClick={() => handleSelectTerm('mid')}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                    assessmentTerm === 'mid'
                      ? 'bg-[#990000] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Mid Term
                </button>
                <button
                  onClick={() => handleSelectTerm('final')}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                    assessmentTerm === 'final'
                      ? 'bg-[#990000] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Final Term
                </button>
              </div>

              <div className="h-5 w-px bg-slate-300 mx-1 hidden sm:block" />

              {/* Assessment Dropdown (Changes dynamically based on Mid / Final) */}
              <div className="relative inline-flex items-center">
                <select
                  value={selectedAssessmentId}
                  onChange={e => setSelectedAssessmentId(e.target.value)}
                  className="appearance-none bg-white border border-slate-300 hover:border-[#990000] text-slate-800 font-semibold text-xs rounded-md pl-3 pr-8 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000] shadow-2xs cursor-pointer transition-colors min-w-[210px]"
                  title="Select Continuous Assessment"
                >
                  {activeTermAssessments.map(asg => {
                    const max = maxMarksMap[asg.id] || asg.defaultMaxMarks;
                    return (
                      <option key={asg.id} value={asg.id}>
                        {asg.name} (Max: {max})
                      </option>
                    );
                  })}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 pointer-events-none" />
              </div>
            </div>

            {/* Assessment Config & Metrics */}
            <div className="flex items-center gap-3 text-xs font-mono">
              {/* Active Toggle Switch */}
              <button
                type="button"
                onClick={() => handleToggleAssessmentActive(activeAssessment.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                  activeAssessmentIds.includes(activeAssessment.id)
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs hover:bg-emerald-200'
                    : 'bg-slate-200 text-slate-600 border border-slate-300 hover:bg-slate-300'
                }`}
                title={activeAssessmentIds.includes(activeAssessment.id) ? 'Assessment is active. Click to disable.' : 'Assessment is disabled. Click to activate.'}
              >
                <span className={`w-2 h-2 rounded-full ${activeAssessmentIds.includes(activeAssessment.id) ? 'bg-emerald-600' : 'bg-slate-400'}`} />
                <span>{activeAssessmentIds.includes(activeAssessment.id) ? 'Active Assessment' : 'Inactive (Off)'}</span>
              </button>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-sans">Max Marks:</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  disabled={!activeAssessmentIds.includes(activeAssessment.id)}
                  value={activeAssessment.maxMarks}
                  onChange={e => handleUpdateMaxMarks(parseInt(e.target.value) || 20)}
                  className={`w-14 text-center font-bold rounded px-1.5 py-0.5 text-xs ${
                    activeAssessmentIds.includes(activeAssessment.id)
                      ? 'bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-[#990000]'
                      : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                />
              </div>

              <div className="h-4 w-px bg-slate-300" />

              <span className="text-purple-700 font-bold">Avg: {marksStats.avg}</span>
              <span className="text-emerald-700 font-bold">High: {marksStats.highest}</span>
              <span className="text-amber-700 font-bold">Low: {marksStats.lowest}</span>
            </div>
          </div>

          {/* Table */}
          {filteredStudents.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              No registered students found in this batch.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[11px]">
                  <tr>
                    <th className="py-2.5 px-3 text-left w-12 font-semibold">#</th>
                    <th className="py-2.5 px-3 text-left w-36 font-semibold">Roll No</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Student Name</th>
                    <th className="py-2.5 px-3 text-center w-40 font-semibold">
                      Marks (Out of {activeAssessment.maxMarks})
                    </th>
                    <th className="py-2.5 px-3 text-center w-28 font-semibold">Percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((s, idx) => {
                    const mark = getStudentAssessmentMark(s.assignmentMarks, activeAssessment.id) ?? '';
                    const pct = typeof mark === 'number' && activeAssessment.maxMarks > 0
                      ? Math.round((mark / activeAssessment.maxMarks) * 100)
                      : null;

                    return (
                      <tr
                        key={s.id}
                        onClick={() => handleOpenStudent(s.roll)}
                        className="hover:bg-red-50/20 transition-colors cursor-pointer group"
                      >
                        <td className="py-2 px-3 font-mono text-slate-400 group-hover:text-[#990000]">{idx + 1}</td>
                        <td className="py-2 px-3 font-mono font-bold text-slate-900">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 border border-slate-200 group-hover:bg-[#990000] group-hover:text-white group-hover:border-[#990000] transition-colors">
                            {s.roll}
                          </span>
                        </td>
                        <td className="py-2 px-3 font-medium text-slate-800 group-hover:text-[#990000] transition-colors">{s.name}</td>
                        <td className="py-2 px-3 text-center" onClick={e => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              max={activeAssessment.maxMarks}
                              disabled={!activeAssessmentIds.includes(activeAssessment.id)}
                              value={mark}
                              placeholder={activeAssessmentIds.includes(activeAssessment.id) ? '' : 'Off'}
                              onChange={e => {
                                if (!activeAssessmentIds.includes(activeAssessment.id)) return;
                                handleUpdateMarks(s.id, parseFloat(e.target.value) || 0);
                              }}
                              onClick={e => e.stopPropagation()}
                              className={`w-16 text-center font-mono font-bold text-xs rounded px-2 py-1 ${
                                activeAssessmentIds.includes(activeAssessment.id)
                                  ? 'bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-[#990000] focus:bg-white'
                                  : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                              }`}
                              title={!activeAssessmentIds.includes(activeAssessment.id) ? 'Assessment is inactive' : undefined}
                            />
                            <span className="font-mono text-slate-400">/ {activeAssessment.maxMarks}</span>
                          </div>
                        </td>
                        <td className="py-2 px-3 text-center font-mono font-bold">
                          {pct !== null ? (
                            <span
                              className={
                                pct >= 80 ? 'text-emerald-700' : pct >= 50 ? 'text-blue-700' : 'text-rose-600'
                              }
                            >
                              {pct}%
                            </span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: FULL SHEET MATRIX (Desktop) */}
      {activeTab === 'sheet' && (
        <div className="bg-white border border-slate-200 rounded shadow-2xs overflow-hidden p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="text-xs font-bold text-slate-900">
              Continuous Assessment Sheet
            </h2>
            <button
              onClick={handleExportCSV}
              disabled={students.length === 0}
              className="px-3 py-1.5 rounded bg-[#990000] hover:bg-[#7a0000] disabled:bg-slate-300 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CSV Sheet</span>
            </button>
          </div>

          {students.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No registered students in this batch.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[11px]">
                  <tr>
                    <th className="p-2.5 text-left w-10">#</th>
                    <th className="p-2.5 text-left w-28">Roll No</th>
                    <th className="p-2.5 text-left min-w-[140px]">Student Name</th>
                    <th className="p-2.5 text-center bg-blue-50/50 text-blue-900">Att Rate</th>
                    {classDates.slice(0, 5).map(d => (
                      <th key={d} className="p-2 text-center text-[10px]">
                        {d.slice(5)}
                      </th>
                    ))}
                    {COURSE_TERM_ASSESSMENTS.map(a => (
                      <th key={a.id} className="p-2 text-center bg-slate-100/60">
                        {a.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {students.map((s, idx) => (
                    <tr
                      key={s.id}
                      onClick={() => handleOpenStudent(s.roll)}
                      className="hover:bg-red-50/20 transition-colors cursor-pointer group"
                    >
                      <td className="p-2 text-slate-400 font-sans group-hover:text-[#990000]">{idx + 1}</td>
                      <td className="p-2 font-bold text-slate-900">
                        <span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 group-hover:bg-[#990000] group-hover:text-white group-hover:border-[#990000] transition-colors">
                          {s.roll}
                        </span>
                      </td>
                      <td className="p-2 text-slate-800 font-sans font-medium group-hover:text-[#990000] transition-colors">{s.name}</td>
                      <td className="p-2 text-center font-bold text-blue-700 bg-blue-50/30">
                        {getStudentOverallRate(s)}%
                      </td>
                      {classDates.slice(0, 5).map(d => {
                        const st = s.attendanceByDate?.[d] || 'Present';
                        return (
                          <td key={d} className="p-2 text-center">
                            <span
                              className={`px-1 rounded font-bold text-[10px] ${
                                st === 'Present'
                                  ? 'text-emerald-700 bg-emerald-50'
                                  : st === 'Late'
                                  ? 'text-amber-700 bg-amber-50'
                                  : 'text-rose-700 bg-rose-50'
                              }`}
                            >
                              {st[0]}
                            </span>
                          </td>
                        );
                      })}
                      {COURSE_TERM_ASSESSMENTS.map(a => (
                        <td key={a.id} className="p-2 text-center bg-slate-50/30 text-slate-800">
                          {s.assignmentMarks?.[a.id] ?? '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <TeacherLayout>
      <div className="space-y-3">
        {isSheetView ? (
          <TeacherBatchAttendancePage
            students={students}
            classDates={classDates}
            courseCode={courseCode}
            courseTitle={courseTitle}
            batch={batch}
            section={section}
            maxMarksMap={maxMarksMap}
            activeAssessmentIds={activeAssessmentIds}
            onToggleAssessmentActive={handleToggleAssessmentActive}
            onUpdateAttendance={handleToggleAttendanceForStudentDate}
            onUpdateAssessmentMarks={handleUpdateAnyStudentAssessmentMark}
            onUpdateMaxMarks={handleUpdateMaxMarksForAssessment}
            onAddLectureDate={handleAddLectureDate}
            onDeleteLectureDate={handleDeleteLectureDate}
            onClearLectureDate={handleClearLectureDate}
            onSelectStudent={handleOpenStudent}
            onBack={() => {
              if (studentId) {
                navigate(
                  `/teacher/courses/batch=${batch}&section=${section}&code=${encodeURIComponent(courseCode)}?student=${encodeURIComponent(studentId)}`
                );
              } else {
                navigate(
                  `/teacher/courses/batch=${batch}&section=${section}&code=${encodeURIComponent(courseCode)}`
                );
              }
            }}
            onExportCSV={handleExportCSV}
          />
        ) : selectedStudent ? (
          <TeacherStudentDetailView
            student={selectedStudent}
            allStudents={students}
            courseCode={courseCode}
            courseTitle={courseTitle}
            batch={batch}
            section={section}
            teacherDeptCode={teacherDeptCode}
            classDates={classDates}
            maxMarksMap={maxMarksMap}
            activeAssessmentIds={activeAssessmentIds}
            onToggleAssessmentActive={handleToggleAssessmentActive}
            onUpdateAttendance={handleUpdateStudentAttendanceForDate}
            onUpdateBatchAttendance={handleToggleAttendanceForStudentDate}
            onUpdateAssessmentMarks={handleUpdateStudentAssessmentMarks}
            onBack={handleBackToBatch}
            onSelectStudent={handleOpenStudent}
            onOpenBatchAttendance={() => {
              navigate(
                `/teacher/courses/batch=${batch}&section=${section}&code=${encodeURIComponent(courseCode)}?student=${encodeURIComponent(selectedStudent.roll)}&view=sheet`
              );
            }}
            prevStudent={prevStudent}
            nextStudent={nextStudent}
            studentIndex={currentStudentIndex}
            totalStudents={students.length}
            onExportCSV={handleExportCSV}
            onDropStudent={(s) => setStudentToDrop(s)}
          />
        ) : studentId && isLoadingStudents ? (
          <div className="bg-white rounded-lg border border-slate-200 p-12 text-center shadow-2xs">
            <RefreshCw className="w-6 h-6 text-[#990000] animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-medium">Loading student records from database...</p>
          </div>
        ) : studentId && !selectedStudent ? (
          <div className="bg-white rounded-lg border border-slate-200 p-10 text-center shadow-2xs space-y-3">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-1" />
            <p className="font-bold text-slate-800 text-sm">Student not found</p>
            <p className="text-xs text-slate-400">
              No registered student with Roll/ID "{studentId}" was found in Batch {batch} ({teacherDeptCode}).
            </p>
            <button
              onClick={handleBackToBatch}
              className="px-3.5 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Course Batch</span>
            </button>
          </div>
        ) : (
          <>
            {/* Mobile View (< md) */}
            <div className="block md:hidden">
              {renderMobileView()}
            </div>

            {/* Big Screen Desktop View (>= md) */}
            <div className="hidden md:block">
              {renderDesktopView()}
            </div>
          </>
        )}
      </div>

      {/* Add Student (Retake/Recourse) Modal */}
      <TeacherAddStudentModal
        isOpen={isAddStudentModalOpen}
        onClose={() => setIsAddStudentModalOpen(false)}
        courseCode={courseCode}
        courseTitle={courseTitle}
        batch={batch}
        section={section}
        teacherDeptCode={teacherDeptCode}
        courseAssignmentId={resolvedAssignmentId}
        onStudentAdded={(newStudent) => {
          // Persist to local enrolledKey
          try {
            const rawEnrolled = localStorage.getItem(enrolledKey);
            const currentList: any[] = rawEnrolled ? JSON.parse(rawEnrolled) : [];
            const exists = currentList.some((s: any) => (s.roll || s.studentId) === newStudent.roll);
            if (!exists) {
              currentList.push({
                id: newStudent.id,
                studentId: newStudent.roll,
                roll: newStudent.roll,
                name: newStudent.name,
                registrationType: newStudent.registrationType,
                originalBatch: newStudent.originalBatch,
                registrationId: newStudent.registrationId,
              });
              localStorage.setItem(enrolledKey, JSON.stringify(currentList));
            }
          } catch {}

          setStudents((prev) => {
            const exists = prev.some((s) => s.roll === newStudent.roll);
            if (exists) return prev;
            const newRecord: ClassStudentItem = {
              id: newStudent.id,
              roll: newStudent.roll,
              name: newStudent.name,
              batch,
              section,
              attendanceStatus: 'Present',
              attendanceByDate: { [TODAY_STR]: 'Present' },
              assignmentMarks: {},
              registrationType: newStudent.registrationType,
              originalBatch: newStudent.originalBatch,
              registrationId: newStudent.registrationId,
            };
            const updated: ClassStudentItem[] = [...prev, newRecord];
            saveRecordsToStorage(updated);
            return updated;
          });
          refetchRegistrations();
        }}
      />

      {/* Confirmation Modal to Drop/Remove Student */}
      {studentToDrop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-sm bg-white rounded-lg border border-slate-200 shadow-xl p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">Remove Student from Course?</h3>
                <p className="text-xs text-slate-600">
                  Are you sure you want to remove{' '}
                  <strong className="text-slate-900">{studentToDrop.name}</strong> ({studentToDrop.roll}) from{' '}
                  <span className="font-mono font-bold text-[#990000]">{courseCode}</span>?
                </p>
                {studentToDrop.registrationType && studentToDrop.registrationType !== 'REGULAR' && (
                  <p className="text-[11px] text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded font-mono font-bold inline-block">
                    {studentToDrop.registrationType} Enrollment
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStudentToDrop(null)}
                disabled={isDroppingStudent}
                className="px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDropStudent}
                disabled={isDroppingStudent}
                className="px-3.5 py-1.5 rounded bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              >
                {isDroppingStudent ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Removing...</span>
                  </>
                ) : (
                  <>
                    <UserMinus className="w-3.5 h-3.5" />
                    <span>Confirm Remove</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  );
};

export default TeacherCourseBatchPage;
