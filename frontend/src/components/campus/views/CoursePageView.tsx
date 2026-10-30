import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Plus,
  Save,
  Calendar,
  X,
  FileCheck,
  Table,
  List,
  CheckCircle2,
  Clock3,
  XCircle,
  BarChart2,
  Search,
  Download,
  Users,
  Award,
  ChevronDown,
  FileSpreadsheet,
  CheckSquare,
  ExternalLink,
} from 'lucide-react';
import { CampusRole, ROLE_THEMES, getActiveCampusRole } from '../CampusTypes';
import {
  StudentItem,
  CourseAssignmentDef,
  AssessmentItemDef,
  STANDARD_ASSESSMENTS,
  getTeacherAssignedCourses,
  getStudentsForBatchSection,
  saveStudentRoster,
  getStudentEnrolledCourses,
  DEFAULT_ASSIGNMENTS,
  STANDARD_CLASS_DATES,
  formatDateLabel,
  formatDateWithDay,
  formatShortDate,
} from '../data/courseManagementStore';

interface CoursePageViewProps {
  role?: CampusRole;
  onBack?: () => void;
}

export const CoursePageView: React.FC<CoursePageViewProps> = ({ role, onBack }) => {
  const navigate = useNavigate();
  const params = useParams<{ courseCode?: string; batch?: string; section?: string }>();
  const [searchParams] = useSearchParams();

  const currentRole = role || getActiveCampusRole();
  const theme = ROLE_THEMES[currentRole];

  // Mode: Faculty or Student
  const [viewMode, setViewMode] = useState<'teacher' | 'student'>(
    currentRole === 'teacher' ? 'teacher' : 'student'
  );

  useEffect(() => {
    if (role === 'teacher') setViewMode('teacher');
    else if (role === 'student') setViewMode('student');
  }, [role]);

  // Search query for student roll/name
  const [searchQuery, setSearchQuery] = useState('');

  // Robust extractor for any URL format:
  // - /teacher/courses/batch=57&section=A
  // - /teacher/courses/batch=57and section A
  // - /teacher/courses/57/A
  // - /teacher/courses/CSE-2101/57/A
  // - /teacher/courses?batch=57&section=A
  const extractRouteState = () => {
    const rawPath = typeof window !== 'undefined' ? decodeURIComponent(window.location.pathname || '') : '';
    const search = typeof window !== 'undefined' ? window.location.search || '' : '';
    const sp = new URLSearchParams(search);

    let b = sp.get('batch') || '';
    let sec = sp.get('section') || '';
    let code = sp.get('code') || sp.get('courseCode') || '';

    // Check react-router params if present
    if (!b && params.batch) b = params.batch;
    if (!sec && params.section) sec = params.section;
    if (!code && params.courseCode) code = params.courseCode;

    // Check wildcard param or pathname
    const wildcard = (params as Record<string, string | undefined>)['*'] || '';
    const targetString = wildcard || (rawPath.includes('/teacher/courses/') ? rawPath.split('/teacher/courses/')[1] : '');

    if (targetString) {
      if (!b) {
        const batchMatch =
          targetString.match(/batch[=:\s-]*(\d+)/i) ||
          targetString.match(/\b(\d{2,3})\b/);
        if (batchMatch) {
          b = batchMatch[1] || batchMatch[0];
        }
      }
      if (!sec) {
        const secMatch =
          targetString.match(/section[=:\s-]*([A-Za-z0-9]+)/i) ||
          targetString.match(/(?:and|\&|\/)\s*section\s*([A-Za-z0-9]+)/i) ||
          targetString.match(/(?:and|\&|\/)\s*([A-Za-z])(?:\/|$|\s)/i);
        if (secMatch) {
          sec = secMatch[1].toUpperCase();
        } else {
          const parts = targetString.split('/').filter(Boolean);
          if (parts.length >= 2 && /^[A-Za-z]$/i.test(parts[parts.length - 1])) {
            sec = parts[parts.length - 1].toUpperCase();
          }
        }
      }
      if (!code) {
        const codeMatch = targetString.match(/(CSE|EEE|SWE|BBA|ME|CE)[-\s]?\d{4}/i);
        if (codeMatch) {
          code = codeMatch[0].replace('-', ' ');
        }
      }
    }

    if (b) {
      const numMatch = b.match(/\d+/);
      b = numMatch ? numMatch[0] : b.replace(/batch[=:]?/i, '').trim();
    }
    if (sec) {
      sec = sec.replace(/section[=:\s]*/i, '').trim().toUpperCase().slice(0, 2);
    }
    if (code) {
      code = code.replace(/[-_]/g, ' ').trim();
    }

    const isSheet =
      sp.get('view') === 'sheet' ||
      sp.get('sheet') === 'true' ||
      rawPath.toLowerCase().includes('/sheet') ||
      rawPath.toLowerCase().includes('/attendance-sheet');

    return { b, sec, code, isSheet };
  };

  const initialRoute = extractRouteState();

  // Selected batch management for teacher
  const [selectedCourseCode, setSelectedCourseCode] = useState<string>(initialRoute.code);
  const [selectedBatch, setSelectedBatch] = useState<string>(initialRoute.b);
  const [selectedSection, setSelectedSection] = useState<string>(initialRoute.sec);

  // Dedicated Attendance Sheet page view
  const [isSheetView, setIsSheetView] = useState<boolean>(initialRoute.isSheet);

  // Selected course for student
  const [selectedStudentCourseCode, setSelectedStudentCourseCode] = useState<string>(initialRoute.code);

  // Sync state with URL changes
  useEffect(() => {
    const { b, sec, code, isSheet } = extractRouteState();
    if (b !== selectedBatch) setSelectedBatch(b);
    if (sec !== selectedSection) setSelectedSection(sec);
    if (code && code !== selectedCourseCode) setSelectedCourseCode(code);
    if (isSheet !== isSheetView) setIsSheetView(isSheet);

    if (viewMode === 'student' && code) {
      setSelectedStudentCourseCode(code);
    }
  }, [params, searchParams, window.location.pathname, viewMode]);

  // Student view tabs: Attendance or Assignments
  const [activeTab, setActiveTab] = useState<'attendance' | 'assignments'>('attendance');

  // Teacher Batch Tabs:
  // 1. 'today-attendance': Today's attendance by default, date can be changed
  // 2. 'assessment-marks': Assessment marks with dropdown (CT1, CT2, etc.) & configurable total marks
  const [activeBatchTab, setActiveBatchTab] = useState<'today-attendance' | 'assessment-marks'>('today-attendance');

  // Configurable Max Marks for standard assessments (assiment o koto mark er hobe oi o dite parbe)
  const [assessmentMaxMarksMap, setAssessmentMaxMarksMap] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    STANDARD_ASSESSMENTS.forEach((a) => {
      map[a.id] = a.maxMarks;
    });
    return map;
  });

  const handleUpdateAssessmentMaxMarks = (assessmentId: string, newMax: number) => {
    const sanitized = Math.max(1, Math.min(500, newMax));
    setAssessmentMaxMarksMap((prev) => ({
      ...prev,
      [assessmentId]: sanitized,
    }));
  };

  // Selected Assessment from dropdown (CT 1, CT 2, Presentation 1, etc.)
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>('ct1');
  const [assessmentViewMode, setAssessmentViewMode] = useState<'entry' | 'report'>('entry');

  // Teacher Attendance: Selected Date (Default is Today's lecture date)
  const [selectedDate, setSelectedDate] = useState<string>(STANDARD_CLASS_DATES[0]);
  const [classDatesList, setClassDatesList] = useState<string[]>([...STANDARD_CLASS_DATES]);

  // Teacher Data
  const teacherCourses = useMemo(() => getTeacherAssignedCourses(), []);

  // Currently selected course object for teacher
  const currentTeacherCourse = useMemo(() => {
    if (selectedCourseCode) {
      const match = teacherCourses.find(
        (c) =>
          c.courseCode.replace(/[\s-]+/g, '').toLowerCase() ===
          selectedCourseCode.replace(/[\s-]+/g, '').toLowerCase()
      );
      if (match) return match;
    }
    if (selectedBatch) {
      const bNum = parseInt(selectedBatch.replace(/\D/g, ''), 10);
      const matchBatch = teacherCourses.find((c) =>
        c.assignedBatches.some(
          (b) =>
            b.batchNumber === bNum &&
            (!selectedSection || b.section.toUpperCase() === selectedSection.toUpperCase())
        )
      );
      if (matchBatch) return matchBatch;
    }
    return teacherCourses[0];
  }, [selectedCourseCode, selectedBatch, selectedSection, teacherCourses]);

  // Currently selected batch allocation for teacher
  const currentBatchAllocation = useMemo(() => {
    if (!currentTeacherCourse || !selectedBatch) return null;
    const bNum = parseInt(selectedBatch.replace(/\D/g, ''), 10);
    return (
      currentTeacherCourse.assignedBatches.find(
        (b) =>
          b.batchNumber === bNum &&
          (!selectedSection || b.section.toUpperCase() === selectedSection.toUpperCase())
      ) || currentTeacherCourse.assignedBatches[0]
    );
  }, [currentTeacherCourse, selectedBatch, selectedSection]);

  // Students roster for active batch
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [activeAssignmentId, setActiveAssignmentId] = useState<string>('asg-1');
  const [isAttendanceSaved, setIsAttendanceSaved] = useState(false);
  const [isMarksSaved, setIsMarksSaved] = useState(false);

  // Add Assignment Modal
  const [isAddAssignmentOpen, setIsAddAssignmentOpen] = useState(false);
  const [newAsgTitle, setNewAsgTitle] = useState('');
  const [newAsgMarks, setNewAsgMarks] = useState('20');
  const [newAsgDate, setNewAsgDate] = useState('05 Nov 2026');

  // Teacher Attendance: Status filter on selected date
  const [teacherStatusFilter, setTeacherStatusFilter] = useState<'all' | 'Present' | 'Late' | 'Absent'>('all');

  // Student Attendance: Status filter
  const [studentStatusFilter, setStudentStatusFilter] = useState<'all' | 'Present' | 'Late' | 'Absent'>('all');

  // Cross-view sync tick
  const [syncTick, setSyncTick] = useState(0);

  useEffect(() => {
    const handleSync = () => {
      setSyncTick((t) => t + 1);
      if (selectedBatch && selectedSection) {
        setStudents(getStudentsForBatchSection(selectedBatch, selectedSection));
      }
    };
    window.addEventListener('dailycampus_data_update', handleSync);
    return () => window.removeEventListener('dailycampus_data_update', handleSync);
  }, [selectedBatch, selectedSection]);

  // Load students when batch changes
  useEffect(() => {
    if (selectedBatch && selectedSection) {
      const list = getStudentsForBatchSection(selectedBatch, selectedSection);
      setStudents(list);
    }
  }, [selectedBatch, selectedSection]);

  // Student Courses Data
  const studentCourses = useMemo(
    () => getStudentEnrolledCourses(),
    [isAttendanceSaved, isMarksSaved, syncTick, viewMode]
  );

  // Selected Student Course
  const currentStudentCourse = useMemo(() => {
    if (!selectedStudentCourseCode) return null;
    return (
      studentCourses.find(
        (c) =>
          c.courseCode.replace(/\s+/g, '').toLowerCase() ===
          selectedStudentCourseCode.replace(/\s+/g, '').toLowerCase()
      ) || studentCourses[0]
    );
  }, [selectedStudentCourseCode, studentCourses]);

  // Toggle Attendance for a specific student on a specific date
  const handleToggleAttendance = (
    studentId: string,
    targetDate: string,
    status: 'Present' | 'Late' | 'Absent'
  ) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          const updatedHistory = { ...(s.attendanceByDate || {}), [targetDate]: status };
          return {
            ...s,
            attendanceByDate: updatedHistory,
            attendanceStatus: targetDate === selectedDate ? status : s.attendanceStatus,
          };
        }
        return s;
      })
    );
    setIsAttendanceSaved(false);
  };

  // Mark all present on active selectedDate
  const handleMarkAllPresentOnDate = () => {
    setStudents((prev) =>
      prev.map((s) => ({
        ...s,
        attendanceByDate: { ...(s.attendanceByDate || {}), [selectedDate]: 'Present' },
        attendanceStatus: 'Present',
      }))
    );
    setIsAttendanceSaved(false);
  };

  // Add a new custom date
  const handleCustomDateSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    if (newDate) {
      if (!classDatesList.includes(newDate)) {
        setClassDatesList((prev) => [newDate, ...prev]);
      }
      setSelectedDate(newDate);
    }
  };

  const handleSaveAttendance = () => {
    saveStudentRoster(students);
    setIsAttendanceSaved(true);
    setTimeout(() => setIsAttendanceSaved(false), 2500);
  };

  // Assignment Marks Update
  const handleMarksChange = (studentId: string, assignmentId: string, value: number) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          return {
            ...s,
            assignmentMarks: {
              ...s.assignmentMarks,
              [assignmentId]: value,
            },
            submissionStatus: {
              ...s.submissionStatus,
              [assignmentId]: 'Submitted',
            },
          };
        }
        return s;
      })
    );
    setIsMarksSaved(false);
  };

  const handleSaveMarks = () => {
    saveStudentRoster(students);
    setIsMarksSaved(true);
    setTimeout(() => setIsMarksSaved(false), 2500);
  };

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsgTitle.trim() || !currentBatchAllocation) return;

    const newAsg: CourseAssignmentDef = {
      id: `asg-${Date.now()}`,
      title: newAsgTitle.trim(),
      maxMarks: parseInt(newAsgMarks, 10) || 20,
      dueDate: newAsgDate.trim(),
    };

    currentBatchAllocation.assignments.push(newAsg);
    setActiveAssignmentId(newAsg.id);
    setIsAddAssignmentOpen(false);
    setNewAsgTitle('');
  };

  // Open batch handler with clean URL push
  const handleOpenBatch = (courseCode: string, batchNumber: number | string, section: string) => {
    setSelectedCourseCode(courseCode);
    setSelectedBatch(String(batchNumber));
    setSelectedSection(section);
    setSearchQuery('');
    navigate(`/teacher/courses/batch=${batchNumber}&section=${section}`);
  };

  // Navigation handlers
  const handleBack = () => {
    if (selectedBatch) {
      setSelectedBatch('');
      setSelectedSection('');
      setSelectedCourseCode('');
      setSearchQuery('');
      navigate('/teacher/courses');
    } else if (selectedStudentCourseCode) {
      setSelectedStudentCourseCode('');
      navigate('/student/courses');
    } else {
      if (onBack) onBack();
      else navigate('/');
    }
  };

  // Export Attendance Register as CSV (Semester Sheet download)
  const handleExportAttendanceCSV = () => {
    if (!currentTeacherCourse || students.length === 0) return;
    const dateHeaders = classDatesList.map((d) => `"${formatDateLabel(d)}"`);
    const headerLine = ['Roll', 'Name', ...dateHeaders, 'Total Present', 'Total Absent', 'Percentage'].join(',');
    const rows = students.map((s) => {
      const dateValues = classDatesList.map(
        (d) => `"${s.attendanceByDate?.[d] || s.attendanceStatus || 'Present'}"`
      );
      const presentCount = classDatesList.filter(
        (d) => (s.attendanceByDate?.[d] || s.attendanceStatus) === 'Present'
      ).length;
      const absentCount = classDatesList.filter(
        (d) => (s.attendanceByDate?.[d] || s.attendanceStatus) === 'Absent'
      ).length;
      const pct = Math.round((presentCount / classDatesList.length) * 100);
      return [`"${s.roll}"`, `"${s.name}"`, ...dateValues, presentCount, absentCount, `"${pct}%"`].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headerLine, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `${currentTeacherCourse.courseCode}_Batch_${selectedBatch}_${selectedSection}_Semester_Attendance_Sheet.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Consolidated Assessment Marks Report as CSV
  const handleExportMarksReportCSV = () => {
    if (!currentTeacherCourse || students.length === 0) return;
    const assessmentHeaders = STANDARD_ASSESSMENTS.map(
      (a) => `"${a.shortName} (Max ${assessmentMaxMarksMap[a.id] ?? a.maxMarks})"`
    );
    const headerLine = [
      'Roll',
      'Name',
      ...assessmentHeaders,
      'Total Marks Obtained',
      'Total Max Marks',
      'Percentage',
      'Grade',
    ].join(',');

    const totalMaxPossible = STANDARD_ASSESSMENTS.reduce(
      (acc, a) => acc + (assessmentMaxMarksMap[a.id] ?? a.maxMarks),
      0
    );

    const rows = students.map((s) => {
      const marksVals = STANDARD_ASSESSMENTS.map((a) => {
        const val = s.assignmentMarks?.[a.id];
        return typeof val === 'number' ? val : 0;
      });
      const studentTotal = marksVals.reduce((acc, v) => acc + v, 0);
      const pct = Math.round((studentTotal / totalMaxPossible) * 100);
      const grade =
        pct >= 80 ? 'A+' : pct >= 75 ? 'A' : pct >= 70 ? 'A-' : pct >= 65 ? 'B+' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : 'F';

      return [
        `"${s.roll}"`,
        `"${s.name}"`,
        ...marksVals,
        studentTotal,
        totalMaxPossible,
        `"${pct}%"`,
        `"${grade}"`,
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headerLine, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `${currentTeacherCourse.courseCode}_Batch_${selectedBatch}_${selectedSection}_Assessment_Marks_Report.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Present and Absent Counts for the ACTIVE selectedDate
  const dateAttendanceCounts = useMemo(() => {
    const present = students.filter(
      (s) => (s.attendanceByDate?.[selectedDate] || s.attendanceStatus) === 'Present'
    ).length;
    const late = students.filter(
      (s) => (s.attendanceByDate?.[selectedDate] || s.attendanceStatus) === 'Late'
    ).length;
    const absent = students.filter(
      (s) => (s.attendanceByDate?.[selectedDate] || s.attendanceStatus) === 'Absent'
    ).length;
    const rate =
      students.length > 0
        ? Math.round(((present + late * 0.5) / students.length) * 100)
        : 0;
    return { present, late, absent, rate };
  }, [students, selectedDate]);

  // Date-wise attendance stats for each date in classDatesList
  const dateWiseStats = useMemo(() => {
    const stats: Record<string, { present: number; late: number; absent: number; total: number; rate: number }> = {};
    classDatesList.forEach((d) => {
      let present = 0;
      let late = 0;
      let absent = 0;
      students.forEach((s) => {
        const st = s.attendanceByDate?.[d] || s.attendanceStatus || 'Present';
        if (st === 'Present') present++;
        else if (st === 'Late') late++;
        else if (st === 'Absent') absent++;
      });
      const total = students.length || 1;
      const rate = Math.round(((present + late * 0.5) / total) * 100);
      stats[d] = { present, late, absent, total: students.length, rate };
    });
    return stats;
  }, [students, classDatesList]);

  // Filtered students on selectedDate by teacherStatusFilter and searchQuery
  const filteredStudentsOnDate = useMemo(() => {
    let list = students;
    if (teacherStatusFilter !== 'all') {
      list = list.filter((s) => {
        const st = s.attendanceByDate?.[selectedDate] || s.attendanceStatus || 'Present';
        return st === teacherStatusFilter;
      });
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q));
    }
    return list;
  }, [students, selectedDate, teacherStatusFilter, searchQuery]);

  // Filtered students for Assignments marks entry
  const filteredStudentsForMarks = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q));
  }, [students, searchQuery]);

  // Filtered students for Matrix Table view
  const matrixStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q));
  }, [students, searchQuery]);

  // Student Attendance helpers
  const studentSessions = useMemo(() => {
    if (!currentStudentCourse) return [];
    return currentStudentCourse.attendanceSessions || [];
  }, [currentStudentCourse]);

  const studentAttendanceCounts = useMemo(() => {
    const present = studentSessions.filter((s) => s.status === 'Present').length;
    const late = studentSessions.filter((s) => s.status === 'Late').length;
    const absent = studentSessions.filter((s) => s.status === 'Absent').length;
    const total = studentSessions.length;
    const rate = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 0;
    return { present, late, absent, total, rate };
  }, [studentSessions]);

  const filteredStudentSessions = useMemo(() => {
    if (studentStatusFilter === 'all') return studentSessions;
    return studentSessions.filter((s) => s.status === studentStatusFilter);
  }, [studentSessions, studentStatusFilter]);

  // Active Assessment from Dropdown (CT 1, CT 2, Presentation 1, etc.) with custom maxMarks
  const activeAssessmentDef = useMemo(() => {
    const base =
      STANDARD_ASSESSMENTS.find((a) => a.id === selectedAssessmentId) ||
      STANDARD_ASSESSMENTS[0];
    const customMax = assessmentMaxMarksMap[base.id] ?? base.maxMarks;
    return {
      ...base,
      maxMarks: customMax,
    };
  }, [selectedAssessmentId, assessmentMaxMarksMap]);

  // Active Assessment performance metrics for professional header
  const assessmentMetrics = useMemo(() => {
    if (!students || students.length === 0) {
      return { total: 0, submitted: 0, avg: '0', highest: 0, lowest: 0 };
    }
    let totalMarks = 0;
    let highest = 0;
    let lowest = activeAssessmentDef.maxMarks;
    let submittedCount = 0;

    students.forEach((s) => {
      const m = s.assignmentMarks?.[activeAssessmentDef.id];
      const status = s.submissionStatus?.[activeAssessmentDef.id] || 'Submitted';
      if (status === 'Submitted' || typeof m === 'number') {
        submittedCount++;
      }
      if (typeof m === 'number') {
        totalMarks += m;
        if (m > highest) highest = m;
        if (m < lowest) lowest = m;
      }
    });

    const avg = submittedCount > 0 ? (totalMarks / students.length).toFixed(1) : '0';
    return {
      total: students.length,
      submitted: submittedCount,
      avg,
      highest,
      lowest: lowest === activeAssessmentDef.maxMarks && totalMarks === 0 ? 0 : lowest,
    };
  }, [students, activeAssessmentDef]);

  return (
    <div className="w-full min-h-screen bg-[#f4f7fb] flex flex-col font-sans select-none pb-28">
      {/* 1. TOP HEADER (Simple, Clean, Minimal) */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleBack}
              className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              {selectedBatch && currentTeacherCourse ? (
                <h1 className="text-sm font-bold text-slate-900 leading-tight">
                  {currentTeacherCourse.courseCode} • Batch {selectedBatch} ({selectedSection})
                </h1>
              ) : selectedStudentCourseCode && currentStudentCourse ? (
                <h1 className="text-sm font-bold text-slate-900 leading-tight">
                  {currentStudentCourse.courseCode}
                </h1>
              ) : (
                <h1 className="text-sm font-bold text-slate-900 leading-tight">
                  {viewMode === 'teacher' ? 'Assigned Courses' : 'Enrolled Courses'}
                </h1>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Switcher */}
            <div className="bg-slate-100 p-0.5 rounded border border-slate-200 flex items-center text-[11px] font-bold">
              <button
                onClick={() => {
                  setViewMode('teacher');
                  setSelectedBatch('');
                  setSelectedStudentCourseCode('');
                }}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  viewMode === 'teacher'
                    ? 'bg-[#990000] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Faculty
              </button>
              <button
                onClick={() => {
                  setViewMode('student');
                  setSelectedBatch('');
                  setSelectedStudentCourseCode('');
                }}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  viewMode === 'student'
                    ? 'bg-[#990000] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Student
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. BODY CONTENT */}
      <div className="w-full max-w-5xl mx-auto px-4 py-4 flex-1">
        {/* ========================================================================= */}
        {/* TEACHER VIEW - BATCH MANAGEMENT (DATE-WISE ATTENDANCE & ASSIGNMENTS)     */}
        {/* ========================================================================= */}
        {viewMode === 'teacher' && selectedBatch && currentTeacherCourse && isSheetView ? (
          /* ========================================================================= */
          /* DEDICATED NEW PAGE: SEMESTER ATTENDANCE SHEET (EXCEL SHEET STYLE)        */
          /* ========================================================================= */
          <div className="space-y-3">
            {/* Header: Back Button, Title, Download, Save */}
            <div className="bg-white rounded p-3.5 border border-slate-200 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setIsSheetView(false);
                    navigate(`/teacher/courses/batch=${selectedBatch}&section=${selectedSection}`);
                  }}
                  className="px-2.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Batch</span>
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-[#990000]">
                      {currentTeacherCourse.courseCode} • Batch {selectedBatch} ({selectedSection})
                    </span>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      Semester Sheet (Excel View)
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-slate-900 mt-0.5">
                    {currentTeacherCourse.courseTitle}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap ml-auto">
                <div className="relative w-44">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter roll or name..."
                    className="w-full pl-8 pr-7 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-[#990000] font-medium"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <button
                  onClick={handleExportAttendanceCSV}
                  title="Download attendance sheet as Excel / CSV"
                  className="px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Excel (CSV)</span>
                </button>

                <button
                  onClick={handleSaveAttendance}
                  className="px-3 py-1.5 rounded bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
                >
                  {isAttendanceSaved ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>Save</span>
                </button>
              </div>
            </div>

            {/* Spreadsheet Table */}
            <div className="bg-white rounded border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto max-h-[75vh]">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-100 text-slate-700 font-mono uppercase text-[10px] sticky top-0 z-20 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3 whitespace-nowrap sticky left-0 bg-slate-100 z-20 border-b border-r border-slate-200 font-bold">
                        Roll
                      </th>
                      <th className="py-2.5 px-3 whitespace-nowrap sticky left-16 bg-slate-100 z-20 border-b border-r border-slate-200 font-bold">
                        Name
                      </th>
                      {classDatesList.map((d) => (
                        <th
                          key={d}
                          className="py-2 px-2 text-center whitespace-nowrap border-b border-slate-200 min-w-[50px]"
                          title={`Lecture Date: ${formatDateLabel(d)}`}
                        >
                          <div className="font-bold">{formatShortDate(d)}</div>
                          {d === STANDARD_CLASS_DATES[0] && (
                            <span className="text-[8px] bg-red-100 text-[#990000] px-1 py-0.2 rounded font-sans font-bold">
                              Today
                            </span>
                          )}
                        </th>
                      ))}
                      <th className="py-2.5 px-3 text-center whitespace-nowrap border-b border-l border-slate-200 bg-slate-100 text-emerald-700 font-bold">
                        Present
                      </th>
                      <th className="py-2.5 px-3 text-center whitespace-nowrap border-b border-slate-200 bg-slate-100 text-rose-700 font-bold">
                        Absent
                      </th>
                      <th className="py-2.5 px-3 text-center whitespace-nowrap border-b border-slate-200 bg-slate-100 text-[#990000] font-bold">
                        %
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {matrixStudents.map((student) => {
                      const presentCount = classDatesList.filter(
                        (d) =>
                          (student.attendanceByDate?.[d] ||
                            student.attendanceStatus) === 'Present'
                      ).length;
                      const absentCount = classDatesList.filter(
                        (d) =>
                          (student.attendanceByDate?.[d] ||
                            student.attendanceStatus) === 'Absent'
                      ).length;
                      const percent = Math.round(
                        (presentCount / classDatesList.length) * 100
                      );

                      return (
                        <tr
                          key={student.id}
                          className="hover:bg-slate-50/80 transition-colors group"
                        >
                          <td className="py-2 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap sticky left-0 bg-white group-hover:bg-slate-50 z-10 border-r border-slate-200">
                            {student.roll}
                          </td>
                          <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap sticky left-16 bg-white group-hover:bg-slate-50 z-10 border-r border-slate-200">
                            {student.name}
                          </td>

                          {classDatesList.map((d) => {
                            const st =
                              student.attendanceByDate?.[d] ||
                              student.attendanceStatus ||
                              'Present';
                            return (
                              <td key={d} className="py-1.5 px-1 text-center">
                                <button
                                  onClick={() =>
                                    handleToggleAttendance(
                                      student.id,
                                      d,
                                      st === 'Present'
                                        ? 'Absent'
                                        : st === 'Absent'
                                        ? 'Late'
                                        : 'Present'
                                    )
                                  }
                                  title={`${formatDateLabel(d)}: ${st} (Click to toggle)`}
                                  className={`w-6 h-6 rounded font-mono text-[10px] font-bold cursor-pointer transition-colors inline-flex items-center justify-center ${
                                    st === 'Present'
                                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                      : st === 'Late'
                                      ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                      : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                                  }`}
                                >
                                  {st === 'Present' ? 'P' : st === 'Late' ? 'L' : 'A'}
                                </button>
                              </td>
                            );
                          })}

                          <td className="py-2 px-3 text-center font-mono font-bold text-emerald-700 whitespace-nowrap border-l border-slate-100">
                            {presentCount}
                          </td>
                          <td className="py-2 px-3 text-center font-mono font-bold text-rose-600 whitespace-nowrap">
                            {absentCount}
                          </td>
                          <td className="py-2 px-3 text-center font-mono font-bold text-[#990000] whitespace-nowrap">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                percent >= 75
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {percent}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-slate-50 border-t-2 border-slate-200 font-mono text-[11px] font-bold text-slate-800 sticky bottom-0 z-20">
                    <tr>
                      <td colSpan={2} className="py-2.5 px-3 whitespace-nowrap sticky left-0 bg-slate-50 z-20 border-r border-slate-200 font-sans">
                        Class Present Total
                      </td>
                      {classDatesList.map((d) => {
                        const st = dateWiseStats[d];
                        return (
                          <td
                            key={d}
                            className="py-2.5 px-1 text-center font-bold text-emerald-700 whitespace-nowrap"
                          >
                            {st ? `${st.present}` : '-'}
                          </td>
                        );
                      })}
                      <td className="py-2.5 px-3 text-center text-emerald-700 border-l border-slate-200 font-bold">
                        -
                      </td>
                      <td className="py-2.5 px-3 text-center text-rose-700 font-bold">
                        -
                      </td>
                      <td className="py-2.5 px-3 text-center text-[#990000] font-bold whitespace-nowrap">
                        {students.length > 0
                          ? `${Math.round(
                              (students.reduce((acc, s) => {
                                const p = classDatesList.filter(
                                  (d) =>
                                    (s.attendanceByDate?.[d] ||
                                      s.attendanceStatus) === 'Present'
                                ).length;
                                return acc + p / classDatesList.length;
                              }, 0) /
                                students.length) *
                                100
                            )}%`
                          : '-'}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        ) : viewMode === 'teacher' && selectedBatch && currentTeacherCourse ? (
          /* ========================================================================= */
          /* MAIN BATCH MANAGEMENT PAGE (DAILY ATTENDANCE & ASSESSMENTS)              */
          /* ========================================================================= */
          <div className="space-y-3">
            {/* Batch Header (Simple Text Design, No Subtitles) */}
            <div className="bg-white rounded p-4 border border-slate-200 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <span className="text-xs font-bold font-mono text-[#990000]">
                  {currentTeacherCourse.courseCode} • Batch {selectedBatch} ({selectedSection})
                </span>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  {currentTeacherCourse.courseTitle}
                </h2>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  {currentBatchAllocation?.room && (
                    <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {currentBatchAllocation.room}
                    </span>
                  )}
                  {currentBatchAllocation?.schedule && (
                    <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {currentBatchAllocation.schedule}
                    </span>
                  )}
                  <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {students.length} Students Enrolled
                  </span>
                </div>
              </div>

              {/* Navigation Tabs: Daily Attendance | Assessment & Marks | Attendance Sheet (New Page) ↗ */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="bg-slate-100 p-1 rounded border border-slate-200 flex items-center text-xs font-bold shrink-0 gap-1 overflow-x-auto">
                  <button
                    onClick={() => setActiveBatchTab('today-attendance')}
                    className={`px-3 py-1.5 rounded transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                      activeBatchTab === 'today-attendance'
                        ? 'bg-[#990000] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span>Daily Attendance</span>
                  </button>
                  <button
                    onClick={() => setActiveBatchTab('assessment-marks')}
                    className={`px-3 py-1.5 rounded transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                      activeBatchTab === 'assessment-marks'
                        ? 'bg-[#990000] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Assessment & Marks</span>
                  </button>
                </div>

                <a
                  href={`/teacher/courses/batch=${selectedBatch}&section=${selectedSection}/sheet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors flex items-center gap-1.5 border border-emerald-300 cursor-pointer whitespace-nowrap"
                  title="Open complete attendance sheet in a new page/tab"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Attendance Sheet ↗</span>
                </a>
              </div>
            </div>

            {/* TAB 1: DAILY ATTENDANCE (SIMPLE, CLEAN) */}
            {activeBatchTab === 'today-attendance' && (
              <div className="space-y-3">
                {/* Unified Top Control Bar for Today / Selected Date */}
                <div className="bg-white rounded p-3 sm:px-4 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-[#990000] bg-red-50/60 px-2.5 py-1 rounded border border-red-200">
                        {formatDateWithDay(selectedDate)}
                      </span>
                      {selectedDate === STANDARD_CLASS_DATES[0] && (
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#990000] text-white">
                          Today
                        </span>
                      )}
                      <div className="flex items-center gap-1.5 ml-1">
                        <span className="text-[11px] font-bold text-slate-500">Change Date:</span>
                        <input
                          type="date"
                          value={selectedDate}
                          onChange={handleCustomDateSelect}
                          className="px-2.5 py-1 text-xs font-bold font-mono bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded cursor-pointer transition-colors"
                          title="Pick any lecture date to give/update attendance"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 text-xs font-bold font-mono text-slate-700 bg-slate-50 px-2.5 py-1 rounded border border-slate-200">
                        <span className="text-emerald-700">{dateAttendanceCounts.present} Present</span>
                        <span>•</span>
                        <span className="text-amber-700">{dateAttendanceCounts.late} Late</span>
                        <span>•</span>
                        <span className="text-rose-700">{dateAttendanceCounts.absent} Absent</span>
                        <span>•</span>
                        <span className="text-[#990000]">{dateAttendanceCounts.rate}%</span>
                      </div>

                      <button
                        onClick={handleMarkAllPresentOnDate}
                        className="px-3 py-1.5 rounded bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        All Present
                      </button>
                      <button
                        onClick={handleSaveAttendance}
                        className="px-3.5 py-1.5 rounded bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        {isAttendanceSaved ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Saved!</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-3.5 h-3.5" />
                            <span>Save</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Filter Chips & Search Bar for Selected Date */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        onClick={() => setTeacherStatusFilter('all')}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                          teacherStatusFilter === 'all'
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        All ({students.length})
                      </button>
                      <button
                        onClick={() => setTeacherStatusFilter('Present')}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                          teacherStatusFilter === 'Present'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        Present ({dateAttendanceCounts.present})
                      </button>
                      <button
                        onClick={() => setTeacherStatusFilter('Late')}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                          teacherStatusFilter === 'Late'
                            ? 'bg-amber-600 text-white'
                            : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                        }`}
                      >
                        Late ({dateAttendanceCounts.late})
                      </button>
                      <button
                        onClick={() => setTeacherStatusFilter('Absent')}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                          teacherStatusFilter === 'Absent'
                            ? 'bg-rose-700 text-white'
                            : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        }`}
                      >
                        Absent ({dateAttendanceCounts.absent})
                      </button>
                    </div>

                    {/* Search by Roll or Name */}
                    <div className="relative min-w-[170px] sm:w-52">
                      <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Filter roll or name..."
                        className="w-full pl-8 pr-7 py-1 text-xs bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-[#990000] font-medium"
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                    {/* Students List for Selected Date */}
                    <div className="bg-white rounded border border-slate-200 overflow-hidden divide-y divide-slate-100">
                      {filteredStudentsOnDate.length === 0 ? (
                        <div className="p-6 text-center text-xs font-semibold text-slate-400">
                          No students in this filter
                        </div>
                      ) : (
                        filteredStudentsOnDate.map((student) => {
                          const status =
                            student.attendanceByDate?.[selectedDate] ||
                            student.attendanceStatus ||
                            'Present';
                          const attendedDatesCount = classDatesList.filter(
                            (d) =>
                              (student.attendanceByDate?.[d] ||
                                student.attendanceStatus) === 'Present'
                          ).length;
                          const studentPct = Math.round(
                            (attendedDatesCount / classDatesList.length) * 100
                          );

                          return (
                            <div
                              key={student.id}
                              className="p-3 sm:px-4 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-900 leading-tight">
                                  {student.name}
                                </span>
                                <span className="text-[11px] font-mono text-slate-500">
                                  • {student.roll}
                                </span>
                                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                                  {attendedDatesCount}/{classDatesList.length} ({studentPct}%)
                                </span>
                              </div>

                              {/* Status Toggle Buttons for Active Date */}
                              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded border border-slate-200 shrink-0">
                                <button
                                  onClick={() =>
                                    handleToggleAttendance(student.id, selectedDate, 'Present')
                                  }
                                  className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                                    status === 'Present'
                                      ? 'bg-emerald-700 text-white'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  P
                                </button>
                                <button
                                  onClick={() =>
                                    handleToggleAttendance(student.id, selectedDate, 'Late')
                                  }
                                  className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                                    status === 'Late'
                                      ? 'bg-amber-600 text-white'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  L
                                </button>
                                <button
                                  onClick={() =>
                                    handleToggleAttendance(student.id, selectedDate, 'Absent')
                                  }
                                  className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                                    status === 'Absent'
                                      ? 'bg-rose-700 text-white'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  A
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

            {/* TAB 3: ASSESSMENTS & MARKS (DROPDOWN + MARKS ENTRY + MARKSHEET REPORT WITH CSV DOWNLOAD) */}
            {activeBatchTab === 'assessment-marks' && (
              <div className="space-y-3">
                {/* Control bar: Assessment Dropdown, Mode Toggle, Download Report, Save Marks */}
                <div className="bg-white rounded p-3 border border-slate-200 flex items-center justify-between gap-3 flex-wrap">
                  {/* Dropdown for Assessments (CT1, CT2, Presentation1, Presentation2, etc.) */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <label htmlFor="assessment-select" className="text-xs font-bold text-slate-700 whitespace-nowrap">
                      Assessment:
                    </label>
                    <div className="relative">
                      <select
                        id="assessment-select"
                        value={selectedAssessmentId}
                        onChange={(e) => setSelectedAssessmentId(e.target.value)}
                        className="appearance-none pl-3 pr-8 py-1.5 rounded bg-slate-50 hover:bg-slate-100 text-slate-900 border border-slate-300 text-xs font-semibold cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors"
                      >
                        {STANDARD_ASSESSMENTS.map((asg) => {
                          const max = assessmentMaxMarksMap[asg.id] ?? asg.maxMarks;
                          return (
                            <option key={asg.id} value={asg.id}>
                              {asg.name} ({asg.shortName} • Max {max})
                            </option>
                          );
                        })}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    </div>

                    {/* Total / Max Marks input for this assessment */}
                    <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded border border-slate-200">
                      <label htmlFor="assessment-max-marks-input" className="text-[11px] font-semibold text-slate-700 whitespace-nowrap">
                        Total Marks:
                      </label>
                      <input
                        id="assessment-max-marks-input"
                        type="number"
                        min={1}
                        max={500}
                        value={activeAssessmentDef.maxMarks}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          handleUpdateAssessmentMaxMarks(
                            activeAssessmentDef.id,
                            isNaN(val) ? 0 : Math.max(1, val)
                          );
                        }}
                        className="w-14 text-center font-mono font-bold text-xs py-0.5 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#990000] text-slate-900"
                        title="Set total / max marks for this assessment"
                      />
                    </div>

                    {/* Mode Toggle: Entry vs Report */}
                    <div className="bg-slate-100 p-0.5 rounded border border-slate-200 flex items-center text-xs font-bold ml-1">
                      <button
                        onClick={() => setAssessmentViewMode('entry')}
                        className={`px-3 py-1 rounded transition-colors cursor-pointer ${
                          assessmentViewMode === 'entry'
                            ? 'bg-[#990000] text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Marks Entry
                      </button>
                      <button
                        onClick={() => setAssessmentViewMode('report')}
                        className={`px-3 py-1 rounded transition-colors cursor-pointer ${
                          assessmentViewMode === 'report'
                            ? 'bg-[#990000] text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                        title="Consolidated Marksheet Report ('port')"
                      >
                        Marksheet Report
                      </button>
                    </div>
                  </div>

                  {/* Actions: Download CSV & Save Marks */}
                  <div className="flex items-center gap-2 ml-auto flex-wrap">
                    <button
                      onClick={handleExportMarksReportCSV}
                      title="Download complete semester marks report as CSV"
                      className="px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Report (CSV)</span>
                    </button>

                    <button
                      onClick={handleSaveMarks}
                      className="px-3 py-1.5 rounded bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      {isMarksSaved ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Saved!</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Marks</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Sub-view 1: Marks Entry Mode */}
                {assessmentViewMode === 'entry' && (
                  <div className="space-y-3">
                    {/* Active Assessment Info & Performance Summary */}
                    <div className="bg-white border border-slate-200 rounded p-3.5 px-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">
                              {activeAssessmentDef.name}
                            </span>
                            <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                              {activeAssessmentDef.category}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-[11px] font-mono text-slate-500">
                            <span className="font-bold text-[#990000]">
                              Max Marks: {activeAssessmentDef.maxMarks}
                            </span>
                            <span>•</span>
                            <span>Total Students: {students.length}</span>
                          </div>
                        </div>

                        <div className="relative min-w-[170px] sm:w-52">
                          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search student or roll..."
                            className="w-full pl-8 pr-7 py-1 text-xs bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-[#990000] font-medium"
                          />
                          {searchQuery && (
                            <button
                              onClick={() => setSearchQuery('')}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Performance Summary Bar */}
                      <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100 text-center font-mono">
                        <div className="bg-slate-50 p-2 rounded border border-slate-200">
                          <span className="text-[10px] text-slate-500 block font-sans">Enrolled</span>
                          <span className="text-sm font-bold text-slate-800">{assessmentMetrics.total}</span>
                        </div>
                        <div className="bg-emerald-50/70 p-2 rounded border border-emerald-200">
                          <span className="text-[10px] text-emerald-700 block font-sans">Graded</span>
                          <span className="text-sm font-bold text-emerald-800">{assessmentMetrics.submitted}</span>
                        </div>
                        <div className="bg-red-50/50 p-2 rounded border border-red-200">
                          <span className="text-[10px] text-[#990000] block font-sans">Class Avg</span>
                          <span className="text-sm font-bold text-[#990000]">{assessmentMetrics.avg}</span>
                        </div>
                        <div className="bg-amber-50/70 p-2 rounded border border-amber-200">
                          <span className="text-[10px] text-amber-700 block font-sans">Highest</span>
                          <span className="text-sm font-bold text-amber-800">{assessmentMetrics.highest}/{activeAssessmentDef.maxMarks}</span>
                        </div>
                      </div>
                    </div>

                    {/* Students Marks Table */}
                    <div className="bg-white rounded border border-slate-200 overflow-hidden divide-y divide-slate-100">
                      {filteredStudentsForMarks.length === 0 ? (
                        <div className="p-6 text-center text-xs font-semibold text-slate-400">
                          No students found matching "{searchQuery}"
                        </div>
                      ) : (
                        filteredStudentsForMarks.map((student) => {
                          const marks = student.assignmentMarks[activeAssessmentDef.id] ?? '';
                          const pct =
                            typeof marks === 'number' && activeAssessmentDef.maxMarks > 0
                              ? Math.round((marks / activeAssessmentDef.maxMarks) * 100)
                              : null;
                          const grade =
                            pct !== null
                              ? pct >= 80 ? 'A+' : pct >= 75 ? 'A' : pct >= 70 ? 'A-' : pct >= 65 ? 'B+' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : 'F'
                              : null;

                          return (
                            <div
                              key={student.id}
                              className="p-3 sm:px-4 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
                            >
                              <div>
                                <span className="text-xs font-bold text-slate-900 block leading-tight">
                                  {student.name}
                                </span>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[11px] font-mono text-slate-500">
                                    {student.roll}
                                  </span>
                                  {grade && (
                                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                                      Grade {grade}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Marks Input */}
                              <div className="flex items-center gap-2">
                                {pct !== null && (
                                  <span className="text-[10px] font-mono font-bold text-slate-500 hidden sm:inline">
                                    ({pct}%)
                                  </span>
                                )}
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="number"
                                    min={0}
                                    max={activeAssessmentDef.maxMarks}
                                    value={marks}
                                    onChange={(e) =>
                                      handleMarksChange(
                                        student.id,
                                        activeAssessmentDef.id,
                                        parseFloat(e.target.value) || 0
                                      )
                                    }
                                    className="w-16 text-center font-mono font-bold text-xs py-1.5 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-[#990000]"
                                  />
                                  <span className="text-xs font-mono text-slate-400 font-bold">
                                    / {activeAssessmentDef.maxMarks}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* Sub-view 2: Consolidated Marksheet Report ("port") */}
                {assessmentViewMode === 'report' && (() => {
                  const reportTotalMaxMarks = STANDARD_ASSESSMENTS.reduce(
                    (acc, a) => acc + (assessmentMaxMarksMap[a.id] ?? a.maxMarks),
                    0
                  );

                  return (
                    <div className="bg-white rounded border border-slate-200 overflow-hidden">
                      <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded bg-red-50 text-[#990000] flex items-center justify-center border border-red-200">
                            <Award className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">
                              Consolidated Assessment Marksheet Report
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">
                              12 Assessments • Max {reportTotalMaxMarks} Marks • {filteredStudentsForMarks.length} Students
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={handleExportMarksReportCSV}
                          title="Download complete marks report as CSV"
                          className="px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ml-auto"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Marksheet (CSV)</span>
                        </button>
                      </div>

                      <div className="overflow-x-auto max-h-[70vh]">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead className="bg-slate-100 text-slate-700 font-mono uppercase text-[10px] sticky top-0 z-20 border-b border-slate-200">
                            <tr>
                              <th className="py-2.5 px-3 whitespace-nowrap sticky left-0 bg-slate-100 z-20 border-b border-r border-slate-200 font-bold">
                                Roll
                              </th>
                              <th className="py-2.5 px-3 whitespace-nowrap sticky left-16 bg-slate-100 z-20 border-b border-r border-slate-200 font-bold">
                                Name
                              </th>
                              {STANDARD_ASSESSMENTS.map((asg) => {
                                const max = assessmentMaxMarksMap[asg.id] ?? asg.maxMarks;
                                return (
                                  <th
                                    key={asg.id}
                                    className="py-2.5 px-2 text-center whitespace-nowrap border-b border-slate-200 min-w-[58px]"
                                    title={`${asg.name} (Max ${max})`}
                                  >
                                    <div className="font-bold">{asg.shortName}</div>
                                    <div className="text-[9px] text-slate-400 font-sans">/{max}</div>
                                  </th>
                                );
                              })}
                              <th className="py-2.5 px-3 text-center whitespace-nowrap border-b border-l border-slate-200 bg-slate-100 text-[#990000] font-bold">
                                Total /{reportTotalMaxMarks}
                              </th>
                              <th className="py-2.5 px-3 text-center whitespace-nowrap border-b border-slate-200 bg-slate-100 text-slate-800 font-bold">
                                %
                              </th>
                              <th className="py-2.5 px-3 text-center whitespace-nowrap border-b border-slate-200 bg-slate-100 text-slate-800 font-bold">
                                Grade
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredStudentsForMarks.map((student) => {
                              const studentTotal = STANDARD_ASSESSMENTS.reduce((acc, a) => {
                                const val = student.assignmentMarks?.[a.id];
                                return acc + (typeof val === 'number' ? val : 0);
                              }, 0);
                              const pct =
                                reportTotalMaxMarks > 0
                                  ? Math.round((studentTotal / reportTotalMaxMarks) * 100)
                                  : 0;
                              const grade =
                                pct >= 80 ? 'A+' : pct >= 75 ? 'A' : pct >= 70 ? 'A-' : pct >= 65 ? 'B+' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : 'F';

                              return (
                                <tr
                                  key={student.id}
                                  className="hover:bg-slate-50/80 transition-colors group font-mono text-[11px]"
                                >
                                  <td className="py-2 px-3 text-slate-600 whitespace-nowrap sticky left-0 bg-white group-hover:bg-slate-50 z-10 border-r border-slate-200 font-mono">
                                    {student.roll}
                                  </td>
                                  <td className="py-2 px-3 font-sans font-semibold text-slate-900 whitespace-nowrap sticky left-16 bg-white group-hover:bg-slate-50 z-10 border-r border-slate-200">
                                    {student.name}
                                  </td>

                                  {STANDARD_ASSESSMENTS.map((asg) => {
                                    const val = student.assignmentMarks?.[asg.id];
                                    return (
                                      <td key={asg.id} className="py-2 px-1 text-center whitespace-nowrap">
                                        <span
                                          className={`px-1.5 py-0.5 rounded font-bold ${
                                            typeof val === 'number'
                                              ? 'text-slate-800'
                                              : 'text-slate-300'
                                          }`}
                                        >
                                          {typeof val === 'number' ? val : '-'}
                                        </span>
                                      </td>
                                    );
                                  })}

                                  <td className="py-2 px-3 text-center font-bold text-[#990000] whitespace-nowrap border-l border-slate-100 bg-red-50/30">
                                    {studentTotal}
                                  </td>
                                  <td className="py-2 px-3 text-center font-bold text-slate-700 whitespace-nowrap">
                                    {pct}%
                                  </td>
                                  <td className="py-2 px-3 text-center whitespace-nowrap">
                                    <span
                                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                        grade.startsWith('A')
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          : grade.startsWith('B')
                                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                                      }`}
                                    >
                                      {grade}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                          <tfoot className="bg-slate-50 border-t-2 border-slate-200 font-mono text-[11px] font-bold text-slate-800 sticky bottom-0 z-20">
                            <tr>
                              <td colSpan={2} className="py-2.5 px-3 whitespace-nowrap sticky left-0 bg-slate-50 z-20 border-r border-slate-200 font-sans">
                                Class Average
                              </td>
                              {STANDARD_ASSESSMENTS.map((asg) => {
                                const avg =
                                  students.length > 0
                                    ? (
                                        students.reduce((acc, s) => {
                                          const v = s.assignmentMarks?.[asg.id];
                                          return acc + (typeof v === 'number' ? v : 0);
                                        }, 0) / students.length
                                      ).toFixed(1)
                                    : '-';
                                return (
                                  <td
                                    key={asg.id}
                                    className="py-2.5 px-1 text-center font-bold text-[#990000] whitespace-nowrap"
                                  >
                                    {avg}
                                  </td>
                                );
                              })}
                              <td className="py-2.5 px-3 text-center text-[#990000] font-black border-l border-slate-200">
                                {students.length > 0
                                  ? (
                                      students.reduce((acc, s) => {
                                        const tot = STANDARD_ASSESSMENTS.reduce((sub, a) => {
                                          const v = s.assignmentMarks?.[a.id];
                                          return sub + (typeof v === 'number' ? v : 0);
                                        }, 0);
                                        return acc + tot;
                                      }, 0) / students.length
                                    ).toFixed(1)
                                    : '-'}
                              </td>
                              <td className="py-2.5 px-3 text-center text-[#990000] font-black whitespace-nowrap">
                                {students.length > 0 && reportTotalMaxMarks > 0
                                  ? `${Math.round(
                                      (students.reduce((acc, s) => {
                                        const tot = STANDARD_ASSESSMENTS.reduce((sub, a) => {
                                          const v = s.assignmentMarks?.[a.id];
                                          return sub + (typeof v === 'number' ? v : 0);
                                        }, 0);
                                        return acc + tot / reportTotalMaxMarks;
                                      }, 0) /
                                        students.length) *
                                        100
                                    )}%`
                                  : '-'}
                              </td>
                              <td className="py-2.5 px-3 text-center text-[#990000] font-black">
                                -
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        ) : viewMode === 'teacher' ? (
          /* ========================================================================= */
          /* TEACHER VIEW - ASSIGNED COURSES LIST (SIMPLE TEXT DESIGN, NO SUBTITLES)  */
          /* ========================================================================= */
          <div className="space-y-3">
            {teacherCourses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded p-4 border border-slate-200 space-y-3"
              >
                <div>
                  <span className="text-xs font-bold font-mono text-[#990000]">
                    {course.courseCode}
                  </span>
                  <h2 className="text-base font-bold text-slate-900 mt-0.5">
                    {course.courseTitle}
                  </h2>
                </div>

                {/* Direct Batches (Simple Text Design) */}
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {course.assignedBatches.map((batchAlloc) => (
                    <button
                      key={`${batchAlloc.batch}-${batchAlloc.section}`}
                      onClick={() =>
                        handleOpenBatch(
                          course.courseCode,
                          batchAlloc.batchNumber,
                          batchAlloc.section
                        )
                      }
                      className="px-3.5 py-1.5 rounded bg-slate-100 hover:bg-[#990000] hover:text-white text-slate-800 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>
                        {batchAlloc.batch} ({batchAlloc.section})
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : selectedStudentCourseCode && currentStudentCourse ? (
          /* ========================================================================= */
          /* STUDENT VIEW - COURSE PROGRESS & DATE-WISE ATTENDANCE                    */
          /* ========================================================================= */
          <div className="space-y-3">
            {/* Course Header (Simple Text Design, No Subtitles) */}
            <div className="bg-white rounded p-4 border border-slate-200 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold font-mono text-[#990000]">
                  {currentStudentCourse.courseCode}
                </span>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  {currentStudentCourse.courseTitle}
                </h2>
              </div>

              {/* Attendance & Assignments Tabs */}
              <div className="bg-slate-100 p-0.5 rounded border border-slate-200 flex items-center text-xs font-bold shrink-0">
                <button
                  onClick={() => setActiveTab('attendance')}
                  className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
                    activeTab === 'attendance'
                      ? 'bg-[#990000] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Attendance
                </button>
                <button
                  onClick={() => setActiveTab('assignments')}
                  className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
                    activeTab === 'assignments'
                      ? 'bg-[#990000] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Marks
                </button>
              </div>
            </div>

            {/* TAB 1: STUDENT DATE-WISE ATTENDANCE */}
            {activeTab === 'attendance' && (
              <div className="space-y-3">
                {/* 1. Overall Summary Card */}
                <div className="bg-white rounded p-4 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-0.5">
                        ATTENDANCE RATE
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-slate-900 font-mono">
                          {studentAttendanceCounts.rate}%
                        </span>
                        <span className="text-xs text-slate-500 font-medium">
                          ({studentAttendanceCounts.present} of {studentAttendanceCounts.total} sessions)
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded border ${
                        studentAttendanceCounts.rate >= 75
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {studentAttendanceCounts.rate >= 75 ? 'Exam Eligible' : 'Shortage Alert'}
                    </span>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="w-full h-2 bg-slate-100 rounded overflow-hidden flex">
                    <div
                      style={{ width: `${studentAttendanceCounts.rate}%` }}
                      className={`h-full transition-all duration-300 ${
                        studentAttendanceCounts.rate >= 75 ? 'bg-emerald-600' : 'bg-rose-600'
                      }`}
                    />
                  </div>

                  {/* Attendance Counters Breakdown */}
                  <div className="grid grid-cols-4 gap-2 pt-1 border-t border-slate-100 text-center font-mono">
                    <div className="bg-slate-50 p-2 rounded border border-slate-200">
                      <span className="text-[10px] text-slate-500 block font-sans">Total</span>
                      <span className="text-sm font-bold text-slate-800">
                        {studentAttendanceCounts.total}
                      </span>
                    </div>
                    <div className="bg-emerald-50/70 p-2 rounded border border-emerald-200">
                      <span className="text-[10px] text-emerald-700 block font-sans">Present</span>
                      <span className="text-sm font-bold text-emerald-800">
                        {studentAttendanceCounts.present}
                      </span>
                    </div>
                    <div className="bg-amber-50/70 p-2 rounded border border-amber-200">
                      <span className="text-[10px] text-amber-700 block font-sans">Late</span>
                      <span className="text-sm font-bold text-amber-800">
                        {studentAttendanceCounts.late}
                      </span>
                    </div>
                    <div className="bg-rose-50/70 p-2 rounded border border-rose-200">
                      <span className="text-[10px] text-rose-700 block font-sans">Absent</span>
                      <span className="text-sm font-bold text-rose-800">
                        {studentAttendanceCounts.absent}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Visual Date-Wise Presence Ribbon */}
                <div className="bg-white rounded p-3 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700">
                      Class Sessions Timeline
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {studentSessions.length} recorded dates
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                    {studentSessions.map((sess) => (
                      <div
                        key={sess.date}
                        className={`px-2 py-1 rounded text-center shrink-0 border transition-colors ${
                          sess.status === 'Present'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : sess.status === 'Late'
                            ? 'bg-amber-50 border-amber-200 text-amber-800'
                            : 'bg-rose-50 border-rose-200 text-rose-800'
                        }`}
                      >
                        <span className="text-[10px] font-mono font-bold block">
                          {formatShortDate(sess.date)}
                        </span>
                        <span className="text-[9px] font-bold uppercase">
                          {sess.status === 'Present' ? 'P' : sess.status === 'Late' ? 'L' : 'A'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Filter Chips for Date-wise Log */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <button
                    onClick={() => setStudentStatusFilter('all')}
                    className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                      studentStatusFilter === 'all'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    All Sessions ({studentAttendanceCounts.total})
                  </button>
                  <button
                    onClick={() => setStudentStatusFilter('Present')}
                    className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                      studentStatusFilter === 'Present'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-50'
                    }`}
                  >
                    Present ({studentAttendanceCounts.present})
                  </button>
                  <button
                    onClick={() => setStudentStatusFilter('Late')}
                    className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                      studentStatusFilter === 'Late'
                        ? 'bg-amber-600 text-white'
                        : 'bg-white text-amber-700 border border-amber-200 hover:bg-amber-50'
                    }`}
                  >
                    Late ({studentAttendanceCounts.late})
                  </button>
                  <button
                    onClick={() => setStudentStatusFilter('Absent')}
                    className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                      studentStatusFilter === 'Absent'
                        ? 'bg-rose-700 text-white'
                        : 'bg-white text-rose-700 border border-rose-200 hover:bg-rose-50'
                    }`}
                  >
                    Absent ({studentAttendanceCounts.absent})
                  </button>
                </div>

                {/* 4. Date-wise Sessions Log Cards */}
                <div className="bg-white rounded border border-slate-200 overflow-hidden divide-y divide-slate-100">
                  {filteredStudentSessions.length === 0 ? (
                    <div className="p-6 text-center text-xs font-semibold text-slate-400">
                      No sessions found for this filter
                    </div>
                  ) : (
                    filteredStudentSessions.map((sess) => (
                      <div
                        key={sess.date}
                        className="p-3 sm:px-4 flex items-center justify-between gap-3 text-xs hover:bg-slate-50/50 transition-colors"
                      >
                        <div>
                          <span className="font-semibold text-slate-900 block leading-snug">
                            {sess.topic}
                          </span>
                          <span className="text-[11px] text-slate-500 font-mono mt-0.5 block">
                            {formatDateWithDay(sess.date)}
                          </span>
                        </div>

                        <div className="shrink-0">
                          {sess.status === 'Present' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Present</span>
                            </span>
                          ) : sess.status === 'Late' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                              <Clock3 className="w-3.5 h-3.5" />
                              <span>Late</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Absent</span>
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: STUDENT ASSIGNMENTS & MARKS */}
            {activeTab === 'assignments' && (
              <div className="space-y-3">
                <div className="space-y-2">
                  {currentStudentCourse.assignments.map((asg) => (
                    <div
                      key={asg.id}
                      className="bg-white rounded p-3.5 border border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                          {asg.status}
                        </span>
                        <h4 className="text-sm font-semibold text-slate-900">
                          {asg.title}
                        </h4>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-base font-bold font-mono text-[#990000]">
                          {asg.obtainedMarks}
                        </span>
                        <span className="text-xs font-mono text-slate-400 font-bold">
                          {' '}
                          / {asg.maxMarks}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ========================================================================= */
          /* STUDENT VIEW - ENROLLED COURSES LIST                                      */
          /* ========================================================================= */
          <div className="space-y-3">
            {studentCourses.map((course) => (
              <div
                key={course.courseCode}
                onClick={() => setSelectedStudentCourseCode(course.courseCode)}
                className="bg-white rounded p-4 border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-between gap-3"
              >
                <div>
                  <span className="text-xs font-bold font-mono text-[#990000]">
                    {course.courseCode}
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 mt-0.5 leading-snug">
                    {course.courseTitle}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-bold font-mono text-emerald-700">
                    {course.attendancePercentage}%
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. MODAL: ADD ASSIGNMENT */}
      {isAddAssignmentOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded max-w-sm w-full p-4 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">
                New Assignment
              </h3>
              <button
                onClick={() => setIsAddAssignmentOpen(false)}
                className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={newAsgTitle}
                  onChange={(e) => setNewAsgTitle(e.target.value)}
                  placeholder="e.g. Assignment 3: Graph Traversal"
                  className="w-full px-3 py-1.5 rounded bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#990000]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Max Marks
                  </label>
                  <input
                    type="number"
                    required
                    value={newAsgMarks}
                    onChange={(e) => setNewAsgMarks(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#990000]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Due Date
                  </label>
                  <input
                    type="text"
                    required
                    value={newAsgDate}
                    onChange={(e) => setNewAsgDate(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#990000]"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddAssignmentOpen(false)}
                  className="flex-1 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 rounded bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-semibold cursor-pointer"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoursePageView;
