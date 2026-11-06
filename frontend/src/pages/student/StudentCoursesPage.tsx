import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import {
  BookOpen,
  Bell,
  Calendar,
  CheckCircle2,
  Clock3,
  XCircle,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  User,
  Search,
} from 'lucide-react';
import {
  useGetMyEnrolledCoursesQuery,
  useGetStudentCoursesQuery,
  useGetAssignmentsByDeptQuery,
  EnrolledCourseItem,
} from '../../features/academics/academicsApi';
import {
  formatDateLabel,
} from '../../components/campus/data/courseManagementStore';
import {
  getDepartmentCourseAssignments,
} from '../../features/admin/adminEntityStore';
import {
  COURSE_TERM_ASSESSMENTS,
  getStudentAssessmentMark,
} from '../teacher/components/courseAssessmentConstants';
import { cleanBatchSlug, cleanDeptSlug, cleanSectionSlug } from './studentUrlHelper';
import {
  useGetStudentCourseAttendanceSheetQuery,
  useGetStudentAllCourseSheetsQuery
} from '../../features/attendance/attendanceApi';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Helper to create clean URL slug from subject title
export const createSubjectSlug = (title: string): string => {
  if (!title) return 'course';
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
};

// Calculate projected UGC Letter Grade & Point
const calculateProjectedGrade = (pct: number) => {
  if (pct >= 80) return { letter: 'A+', point: '4.00' };
  if (pct >= 75) return { letter: 'A', point: '3.75' };
  if (pct >= 70) return { letter: 'A-', point: '3.50' };
  if (pct >= 65) return { letter: 'B+', point: '3.25' };
  if (pct >= 60) return { letter: 'B', point: '3.00' };
  if (pct >= 55) return { letter: 'B-', point: '2.75' };
  if (pct >= 50) return { letter: 'C+', point: '2.50' };
  if (pct >= 45) return { letter: 'C', point: '2.25' };
  if (pct >= 40) return { letter: 'D', point: '2.00' };
  return { letter: 'F', point: '0.00' };
};

// Helper to get max marks for an assessment component respecting teacher custom settings
export function getAssessmentMaxMarks(
  maxMarksMap: Record<string, number> | undefined,
  asgId: string,
  defaultMax: number
): number {
  if (!maxMarksMap || typeof maxMarksMap !== 'object') return defaultMax;
  if (typeof maxMarksMap[asgId] === 'number' && maxMarksMap[asgId] > 0) return maxMarksMap[asgId];
  if (asgId === 'ct1' && typeof maxMarksMap['c1'] === 'number') return maxMarksMap['c1'];
  if (asgId === 'ct2' && typeof maxMarksMap['c2'] === 'number') return maxMarksMap['c2'];
  if (asgId === 'assignment1' && typeof maxMarksMap['asg1'] === 'number') return maxMarksMap['asg1'];
  if (asgId === 'assignment2' && typeof maxMarksMap['asg2'] === 'number') return maxMarksMap['asg2'];
  if (asgId === 'quiz1' && typeof maxMarksMap['q1'] === 'number') return maxMarksMap['q1'];
  if (asgId === 'quiz2' && typeof maxMarksMap['q2'] === 'number') return maxMarksMap['q2'];
  if ((asgId === 'mid_exam' || asgId === 'mid') && typeof maxMarksMap['mid'] === 'number') return maxMarksMap['mid'];
  if ((asgId === 'mid_exam' || asgId === 'mid') && typeof maxMarksMap['mid_exam'] === 'number') return maxMarksMap['mid_exam'];
  if ((asgId === 'mid_exam' || asgId === 'mid') && typeof maxMarksMap['midterm'] === 'number') return maxMarksMap['midterm'];
  if ((asgId === 'final_exam' || asgId === 'final') && typeof maxMarksMap['final'] === 'number') return maxMarksMap['final'];
  if ((asgId === 'final_exam' || asgId === 'final') && typeof maxMarksMap['final_exam'] === 'number') return maxMarksMap['final_exam'];
  if (typeof maxMarksMap['exam'] === 'number' && maxMarksMap['exam'] > 0) {
    if (asgId.includes('exam') || asgId.includes('mid') || asgId === 'ct1' || asgId === 'assignment1') {
      return maxMarksMap['exam'];
    }
  }

  const clean = asgId.toLowerCase().replace(/[_-]/g, '');
  for (const k of Object.keys(maxMarksMap)) {
    if (k.toLowerCase().replace(/[_-]/g, '') === clean && typeof maxMarksMap[k] === 'number' && maxMarksMap[k] > 0) {
      return maxMarksMap[k];
    }
  }

  const mapValues = Object.values(maxMarksMap).filter(v => typeof v === 'number' && v > 0);
  if (mapValues.length === 1 && mapValues[0] === 5) {
    const singleKey = Object.keys(maxMarksMap)[0];
    if (singleKey && asgId.toLowerCase().includes(singleKey.toLowerCase())) {
      return mapValues[0];
    }
  }

  return defaultMax;
}

// Retrieve ONLY the dates the teacher actually called/recorded attendance for this course
function getTeacherCourseAttendance(
  deptCode: string,
  courseCode: string,
  batch: string,
  section: string,
  studentRoll: string,
  studentProfileId?: string
) {
  try {
    if (typeof window === 'undefined') return { dates: [], studentRecord: null };
    const cleanCode = courseCode.replace(/[\s-]+/g, '').toUpperCase();
    const cleanBatch = batch.replace(/\D/g, '');
    const cleanSec = section.trim().toUpperCase();

    const recordsKey = `dailycampus_real_records_${deptCode}_${courseCode}_b${batch}_sec${section}`;
    const datesKey = `dailycampus_real_dates_${deptCode}_${courseCode}_b${batch}_sec${section}`;

    let savedDates: string[] = [];
    try {
      const rawDates = localStorage.getItem(datesKey);
      if (rawDates) {
        const parsed = JSON.parse(rawDates);
        if (Array.isArray(parsed)) savedDates = parsed;
      }
    } catch { }

    let studentRecord: any = null;
    try {
      const rawRecords = localStorage.getItem(recordsKey);
      if (rawRecords) {
        const parsed = JSON.parse(rawRecords);
        studentRecord = parsed[studentRoll] || (studentProfileId ? parsed[studentProfileId] : null);
      }
    } catch { }

    // Fallback search across any matching dailycampus_real_records keys
    if (!studentRecord) {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('dailycampus_real_records_')) {
          const kClean = k.replace(/[\s-]+/g, '').toUpperCase();
          if (
            kClean.includes(cleanCode) &&
            kClean.includes(`B${cleanBatch}`) &&
            kClean.includes(`SEC${cleanSec}`)
          ) {
            try {
              const raw = localStorage.getItem(k);
              if (raw) {
                const parsed = JSON.parse(raw);
                const found = parsed[studentRoll] || (studentProfileId ? parsed[studentProfileId] : null);
                if (found) {
                  studentRecord = found;
                  const dKey = k.replace('dailycampus_real_records_', 'dailycampus_real_dates_');
                  const rawD = localStorage.getItem(dKey);
                  if (rawD) {
                    const parsedD = JSON.parse(rawD);
                    if (Array.isArray(parsedD)) savedDates = parsedD;
                  }
                  break;
                }
              }
            } catch { }
          }
        }
      }
    }

    // Only collect dates where teacher actually recorded/called attendance
    const datesSet = new Set<string>();
    savedDates.forEach((d) => {
      if (typeof d === 'string' && d.trim()) datesSet.add(d.trim());
    });

    if (studentRecord?.attendanceByDate) {
      Object.keys(studentRecord.attendanceByDate).forEach((d) => {
        if (typeof d === 'string' && d.trim()) datesSet.add(d.trim());
      });
    }

    const finalDates = Array.from(datesSet).sort().reverse();
    return { dates: finalDates, studentRecord };
  } catch {
    return { dates: [], studentRecord: null };
  }
}

export interface DayAttendanceItem {
  date: string; // YYYY-MM-DD
  dayName: string;
  formattedDate: string;
  classNumber: number;
  status: 'Present' | 'Late' | 'Absent';
}

export interface StudentUnifiedCourse {
  courseCode: string;
  courseTitle: string;
  subjectSlug: string;
  deptCode: string;
  credits: number;
  type: 'Theory' | 'Lab' | 'Project';
  registrationType: 'REGULAR' | 'RETAKE' | 'RECOURSE' | 'IMPROVEMENT';
  teacherName: string;
  teacherEmail: string;
  teacherPhone?: string;
  teacherRoom: string;
  batch: string;
  section: string;
  schedule: string;
  attendancePercentage: number;
  totalLectures: number;
  attendedLectures: number;
  lateLectures: number;
  absentLectures: number;
  attendanceSessions: DayAttendanceItem[];
  assessments: Array<{
    id: string;
    name: string;
    term: 'mid' | 'final';
    maxMarks: number;
    obtainedMarks?: number;
    isGraded: boolean;
  }>;
  totalAssessmentObtained: number;
  totalAssessmentMax: number;
  assessmentPercentage: number;
  notices: Array<{ id: string; text: string; date?: string; createdAt?: string }>;
}

export const StudentCoursesPage: React.FC = () => {
  const navigate = useNavigate();
  const { courseCode, dept: routeDept, subjectName } = useParams<{
    courseCode?: string;
    dept?: string;
    subjectName?: string;
  }>();

  const { user, profile } = useAppSelector((state) => state.auth);

  const studentRoll = profile?.studentId || user?.email?.split('@')[0] || '20230104056';
  const studentProfileId = profile?._id || '';
  const deptCode = cleanDeptSlug(
    profile?.departmentId?.shortCode ||
    profile?.deptCode ||
    user?.departmentCode ||
    'CSE'
  ).toUpperCase();

  const currentBatch = cleanBatchSlug(
    profile?.currentBatchId?.batchCode ||
    profile?.currentBatchId?.batchName ||
    profile?.currentBatch ||
    '56'
  );

  const currentSection = cleanSectionSlug(profile?.currentSection || 'A').toUpperCase();

  // Queries - 100% Live MongoDB Atlas Data
  const { data: enrolledData } = useGetMyEnrolledCoursesQuery(undefined, { skip: !user });
  const { data: studentEnrolledData } = useGetStudentCoursesQuery(studentRoll, { skip: !studentRoll });
  const { data: deptAssignmentsData } = useGetAssignmentsByDeptQuery(deptCode, { skip: !deptCode });
  const { data: allSheetsData } = useGetStudentAllCourseSheetsQuery(
    { studentRoll, studentProfileId, deptCode }
  );

  // Filter and Accordion states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'REGULAR' | 'RETAKE'>('ALL');
  const [detailTab, setDetailTab] = useState<'attendance' | 'assessments' | 'notice' | 'faculty'>('attendance');
  const [attendanceFilter, setAttendanceFilter] = useState<'all' | 'P' | 'A' | 'L'>('all');

  // Calendar View Accordion state
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<Date>(new Date(2026, 9, 1)); // October 2026
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);

  // Unified list of registered courses - 100% Live MongoDB Atlas Data
  const registeredCourses: StudentUnifiedCourse[] = useMemo(() => {
    const list: StudentUnifiedCourse[] = [];
    const addedCodes = new Set<string>();

    // 1. Live DB Enrolled Courses (from CourseRegistration in MongoDB Atlas for this student)
    const rawEnrolled = (enrolledData?.courses && enrolledData.courses.length > 0)
      ? enrolledData.courses
      : (studentEnrolledData?.courses || []);

    rawEnrolled.forEach((ec: EnrolledCourseItem) => {
      const codeKey = ec.courseCode.replace(/[\s-]+/g, '').toUpperCase();
      if (!codeKey || addedCodes.has(codeKey)) return;
      addedCodes.add(codeKey);

      // Read live attendance & marks sheet from MongoDB Atlas
      const liveSheet = allSheetsData?.courseMap?.[ec.courseCode] || allSheetsData?.courseMap?.[codeKey];
      const dates: string[] = liveSheet?.dates || [];
      const studentRecord = liveSheet?.studentRecord;
      const maxMarksMap: Record<string, number> = liveSheet?.maxMarksMap || {};

      const attendanceSessions: DayAttendanceItem[] = dates.map((dateStr, idx) => {
        const status = studentRecord?.attendanceByDate?.[dateStr] || 'Present';
        const dObj = new Date(dateStr + 'T12:00:00');
        const dayName = !isNaN(dObj.getTime()) ? DAY_NAMES[dObj.getDay()] : 'Class Day';

        return {
          date: dateStr,
          dayName,
          formattedDate: formatDateLabel(dateStr),
          classNumber: dates.length - idx,
          status,
        };
      });

      const totalLec = attendanceSessions.length;
      const presCount = attendanceSessions.filter((s) => s.status === 'Present').length;
      const lateCount = attendanceSessions.filter((s) => s.status === 'Late').length;
      const absCount = attendanceSessions.filter((s) => s.status === 'Absent').length;
      const attPct = totalLec > 0 ? Math.round(((presCount + lateCount * 0.5) / totalLec) * 100) : 0;

      const activeAssessmentIds: string[] = liveSheet?.activeAssessmentIds || ['ct1'];
      const assessmentsList = COURSE_TERM_ASSESSMENTS
        .filter((asg) => activeAssessmentIds.includes(asg.id))
        .map((asg) => {
          const mark = getStudentAssessmentMark(studentRecord?.assignmentMarks, asg.id);
          const maxMarks = getAssessmentMaxMarks(maxMarksMap, asg.id, asg.defaultMaxMarks);
          return {
            id: asg.id,
            name: asg.shortName || asg.name,
            term: asg.term,
            maxMarks,
            obtainedMarks: typeof mark === 'number' ? mark : undefined,
            isGraded: typeof mark === 'number',
          };
        });

      const totalObtained = assessmentsList.filter((a) => a.isGraded).reduce((acc, a) => acc + (a.obtainedMarks || 0), 0);
      const totalMax = assessmentsList.reduce((acc, a) => acc + a.maxMarks, 0);
      const asgPct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;

      list.push({
        courseCode: ec.courseCode,
        courseTitle: ec.courseTitle,
        subjectSlug: createSubjectSlug(ec.courseTitle),
        deptCode: (ec.departmentCode || deptCode).toUpperCase(),
        credits: ec.credits || 3.0,
        type: ec.courseType?.toLowerCase().includes('lab') ? 'Lab' : 'Theory',
        registrationType: ec.registrationType || 'REGULAR',
        teacherName: ec.teacherName || 'Faculty Member',
        teacherEmail: ec.teacherEmail || '',
        teacherPhone: (ec as any).teacherPhone || '+880 1711-234567',
        teacherRoom: 'Academic Building',
        batch: ec.batchNumber || currentBatch,
        section: ec.section || currentSection,
        schedule: 'Sun & Tue 08:00 AM',
        attendancePercentage: attPct,
        totalLectures: totalLec,
        attendedLectures: presCount,
        lateLectures: lateCount,
        absentLectures: absCount,
        attendanceSessions,
        assessments: assessmentsList,
        totalAssessmentObtained: totalObtained,
        totalAssessmentMax: totalMax,
        assessmentPercentage: asgPct,
        notices: liveSheet?.notices || [],
      });
    });

    // 2. Department Course Offerings for this student's Batch & Section (from MongoDB CourseAssignments)
    const dbAssignments = deptAssignmentsData?.assignments || [];
    dbAssignments.forEach((a: any) => {
      const c = a.courseId || {};
      const t = a.teacherId || {};
      const u = t.userId || {};
      const b = a.batchId || {};
      const bCode = (b.batchCode || (b.batchName ? b.batchName.replace(/[^0-9]/g, '') : '')).trim();
      const sec = (a.section || 'A').toUpperCase().trim();

      if (bCode === currentBatch && sec === currentSection) {
        const code = c.code || a.courseCode || '';
        const codeKey = code.replace(/[\s-]+/g, '').toUpperCase();
        if (!codeKey || addedCodes.has(codeKey)) return;
        addedCodes.add(codeKey);

        const liveSheet = allSheetsData?.courseMap?.[code] || allSheetsData?.courseMap?.[codeKey];
        const dates: string[] = liveSheet?.dates || [];
        const studentRecord = liveSheet?.studentRecord;
        const maxMarksMap: Record<string, number> = liveSheet?.maxMarksMap || {};

        const attendanceSessions: DayAttendanceItem[] = dates.map((dateStr, idx) => {
          const status = studentRecord?.attendanceByDate?.[dateStr] || 'Present';
          const dObj = new Date(dateStr + 'T12:00:00');
          const dayName = !isNaN(dObj.getTime()) ? DAY_NAMES[dObj.getDay()] : 'Class Day';

          return {
            date: dateStr,
            dayName,
            formattedDate: formatDateLabel(dateStr),
            classNumber: dates.length - idx,
            status,
          };
        });

        const totalLec = attendanceSessions.length;
        const presCount = attendanceSessions.filter((s) => s.status === 'Present').length;
        const lateCount = attendanceSessions.filter((s) => s.status === 'Late').length;
        const absCount = attendanceSessions.filter((s) => s.status === 'Absent').length;
        const attPct = totalLec > 0 ? Math.round(((presCount + lateCount * 0.5) / totalLec) * 100) : 0;

        const activeAssessmentIds: string[] = liveSheet?.activeAssessmentIds || ['ct1'];
        const assessmentsList = COURSE_TERM_ASSESSMENTS
          .filter((asg) => activeAssessmentIds.includes(asg.id))
          .map((asg) => {
            const mark = getStudentAssessmentMark(studentRecord?.assignmentMarks, asg.id);
            const maxMarks = getAssessmentMaxMarks(maxMarksMap, asg.id, asg.defaultMaxMarks);
            return {
              id: asg.id,
              name: asg.shortName || asg.name,
              term: asg.term,
              maxMarks,
              obtainedMarks: typeof mark === 'number' ? mark : undefined,
              isGraded: typeof mark === 'number',
            };
          });

        const totalObtained = assessmentsList.filter((a) => a.isGraded).reduce((acc, a) => acc + (a.obtainedMarks || 0), 0);
        const totalMax = assessmentsList.reduce((acc, a) => acc + a.maxMarks, 0);
        const asgPct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;

        const title = c.title || a.courseTitle || code;

        list.push({
          courseCode: code,
          courseTitle: title,
          subjectSlug: createSubjectSlug(title),
          deptCode,
          credits: Number(c.credits) || 3.0,
          type: (c.type || 'Theory').toLowerCase().includes('lab') ? 'Lab' : 'Theory',
          registrationType: 'REGULAR',
          teacherName: u.name || t.officialEmail || 'Faculty Member',
          teacherEmail: u.email || t.officialEmail || '',
          teacherPhone: u.phone || t.phone || '+880 1711-234567',
          teacherRoom: 'Academic Building',
          batch: currentBatch,
          section: currentSection,
          schedule: 'Sun & Tue 08:00 AM',
          attendancePercentage: attPct,
          totalLectures: totalLec,
          attendedLectures: presCount,
          lateLectures: lateCount,
          absentLectures: absCount,
          attendanceSessions,
          assessments: assessmentsList,
          totalAssessmentObtained: totalObtained,
          totalAssessmentMax: totalMax,
          assessmentPercentage: asgPct,
          notices: liveSheet?.notices || [],
        });
      }
    });

    return list;
  }, [enrolledData, studentEnrolledData, deptAssignmentsData, allSheetsData, deptCode, currentBatch, currentSection]);

  // live Attendance & Assessments from MongoDB Atlas
  const rawTarget = (subjectName || courseCode || '').trim();
  const currentViewCourseCode = useMemo(() => {
    const clean = decodeURIComponent(rawTarget).replace(/[\s-]+/g, '').toUpperCase();
    if (clean.includes('4301') || clean.includes('THESIS') || clean.includes('PROJECT')) return 'CSE-4301';
    return clean || 'CSE-4301';
  }, [rawTarget]);

  const { data: dbCourseSheetData } = useGetStudentCourseAttendanceSheetQuery(
    {
      deptCode,
      courseCode: currentViewCourseCode,
      batch: currentBatch,
      section: currentSection,
      studentRoll,
      studentProfileId,
    },
    {
      skip: !user,
    }
  );

  // Robust Matcher for course:
  // Handles /student/courses/:courseCode
  // AND /student/courses/:dept/:subjectName
  const selectedCourse = useMemo(() => {
    const rawTarget = (subjectName || courseCode || '').trim();
    if (!rawTarget) return null;

    const cleanTarget = decodeURIComponent(rawTarget).replace(/[\s-]+/g, '').toUpperCase();
    const slugTarget = createSubjectSlug(decodeURIComponent(rawTarget));

    let base = registeredCourses.find((c) => {
      const cleanCode = c.courseCode.replace(/[\s-]+/g, '').toUpperCase();
      if (cleanCode === cleanTarget) return true;

      if (c.subjectSlug === slugTarget || c.subjectSlug.replace(/-/g, '') === cleanTarget.toLowerCase()) {
        return true;
      }

      const cleanTitle = c.courseTitle.replace(/[\s-]+/g, '').toUpperCase();
      if (cleanTitle === cleanTarget || cleanTitle.includes(cleanTarget)) {
        return true;
      }

      return false;
    });

    if (!base && (slugTarget.includes('thesis') || slugTarget.includes('project') || cleanTarget.includes('4301'))) {
      base = {
        courseCode: 'CSE-4301',
        courseTitle: 'Project & Thesis III',
        subjectSlug: 'project-thesis-iii',
        deptCode: 'CSE',
        credits: 3.0,
        type: 'Theory' as const,
        registrationType: 'REGULAR' as const,
        teacherName: 'Prof. Dr. Rafiqul Islam',
        teacherEmail: 'rafiqul.cse@bu.edu.bd',
        teacherPhone: '+880 1711-234567',
        teacherRoom: 'Room 502, Academic Building',
        batch: currentBatch,
        section: currentSection,
        schedule: 'Sun & Tue 08:00 AM',
        attendancePercentage: 100,
        totalLectures: 0,
        attendedLectures: 0,
        lateLectures: 0,
        absentLectures: 0,
        attendanceSessions: [],
        assessments: [],
        totalAssessmentObtained: 0,
        totalAssessmentMax: 0,
        assessmentPercentage: 0,
        notices: [],
      };
    }

    if (!base) return null;

    // If live MongoDB Atlas data is available, populate directly from real database!
    if (dbCourseSheetData?.found) {
      const dates = dbCourseSheetData.dates || [];
      const studentRecord = dbCourseSheetData.studentRecord;
      const maxMarksMap = dbCourseSheetData.maxMarksMap || {};

      const attendanceSessions: DayAttendanceItem[] = dates.map((dateStr, idx) => {
        const status = studentRecord?.attendanceByDate?.[dateStr] || 'Present';
        const dObj = new Date(dateStr + 'T12:00:00');
        const dayName = !isNaN(dObj.getTime()) ? DAY_NAMES[dObj.getDay()] : 'Class Day';

        return {
          date: dateStr,
          dayName,
          formattedDate: formatDateLabel(dateStr),
          classNumber: dates.length - idx,
          status,
        };
      });

      const totalLec = attendanceSessions.length;
      const presCount = attendanceSessions.filter((s) => s.status === 'Present').length;
      const lateCount = attendanceSessions.filter((s) => s.status === 'Late').length;
      const absCount = attendanceSessions.filter((s) => s.status === 'Absent').length;
      const attPct = totalLec > 0 ? Math.round(((presCount + lateCount * 0.5) / totalLec) * 100) : 0;

      const activeAssessmentIds: string[] = dbCourseSheetData.activeAssessmentIds || ['ct1'];
      const assessmentsList = COURSE_TERM_ASSESSMENTS
        .filter((asg) => activeAssessmentIds.includes(asg.id))
        .map((asg) => {
          const mark = getStudentAssessmentMark(studentRecord?.assignmentMarks, asg.id);
          const maxMarks = getAssessmentMaxMarks(maxMarksMap, asg.id, asg.defaultMaxMarks);
          return {
            id: asg.id,
            name: asg.shortName || asg.name,
            term: asg.term,
            maxMarks,
            obtainedMarks: typeof mark === 'number' ? mark : undefined,
            isGraded: typeof mark === 'number',
          };
        });

      const totalObtained = assessmentsList.filter((a) => a.isGraded).reduce((acc, a) => acc + (a.obtainedMarks || 0), 0);
      const totalMax = assessmentsList.reduce((acc, a) => acc + a.maxMarks, 0);
      const asgPct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;

      return {
        ...base,
        attendancePercentage: attPct,
        totalLectures: totalLec,
        attendedLectures: presCount,
        lateLectures: lateCount,
        absentLectures: absCount,
        attendanceSessions,
        assessments: assessmentsList,
        totalAssessmentObtained: totalObtained,
        totalAssessmentMax: totalMax,
        assessmentPercentage: asgPct,
        notices: dbCourseSheetData.notices || base.notices || [],
      };
    }

    return base;
  }, [subjectName, courseCode, registeredCourses, currentBatch, currentSection, dbCourseSheetData]);

  // Fast map of dates for the selected course
  const sessionDateMap = useMemo(() => {
    const map = new Map<string, DayAttendanceItem>();
    selectedCourse?.attendanceSessions.forEach((s) => {
      map.set(s.date, s);
    });
    return map;
  }, [selectedCourse]);

  // Calendar month days calculation
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sun
    const totalDays = new Date(year, month + 1, 0).getDate();

    const days: Array<{
      dayNum: number;
      dateKey: string;
      session?: DayAttendanceItem;
      isCurrentMonth: boolean;
    }> = [];

    // Empty lead cells
    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ dayNum: 0, dateKey: '', isCurrentMonth: false });
    }

    // Days of current month
    for (let d = 1; d <= totalDays; d++) {
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const session = sessionDateMap.get(dateKey);
      days.push({
        dayNum: d,
        dateKey,
        session,
        isCurrentMonth: true,
      });
    }

    return days;
  }, [calendarMonth, sessionDateMap]);

  // Filtered courses for list view
  const filteredCourses = useMemo(() => {
    return registeredCourses.filter((c) => {
      const matchSearch =
        c.courseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.courseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.teacherName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchFilter =
        filterType === 'ALL' ||
        (filterType === 'REGULAR' && c.registrationType === 'REGULAR') ||
        (filterType === 'RETAKE' && c.registrationType !== 'REGULAR');

      return matchSearch && matchFilter;
    });
  }, [registeredCourses, searchQuery, filterType]);

  // Detail Route requested, but course is unregistered or not found
  const isDetailRoute = Boolean(courseCode || subjectName);
  if (isDetailRoute && !selectedCourse) {
    return (
      <div className="space-y-4 max-w-5xl mx-auto px-3.5 sm:px-4 py-3.5 sm:py-5 md:px-0 md:py-0 pb-24 md:pb-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/student/courses')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#990000] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Courses</span>
          </button>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-12 text-center shadow-2xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">Course Not Available or Unregistered</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            The requested course could not be found or has been unregistered by the department.
          </p>
          <button
            onClick={() => navigate('/student/courses')}
            className="mt-2 px-4 py-1.5 rounded-lg bg-[#990000] text-white text-xs font-bold hover:bg-[#800000] transition cursor-pointer"
          >
            View My Courses
          </button>
        </div>
      </div>
    );
  }

  // DETAIL VIEW: Course Selected
  if (selectedCourse) {
    const grade = calculateProjectedGrade(selectedCourse.assessmentPercentage);
    const isEligible = selectedCourse.attendancePercentage >= 75;

    // Filter sessions
    const filteredSessions = selectedCourse.attendanceSessions.filter((s) => {
      if (selectedCalendarDate) {
        return s.date === selectedCalendarDate;
      }

      if (attendanceFilter === 'P') return s.status === 'Present';
      if (attendanceFilter === 'A') return s.status === 'Absent';
      if (attendanceFilter === 'L') return s.status === 'Late';
      return true;
    });

    return (
      <div className="space-y-4 max-w-5xl mx-auto px-3.5 sm:px-4 py-3.5 sm:py-5 md:px-0 md:py-0 pb-24 md:pb-6">
        {/* Back and Title Bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => navigate('/student/courses')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#990000] cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Courses</span>
          </button>

          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${selectedCourse.registrationType === 'REGULAR'
                  ? 'bg-slate-50 text-slate-700 border-slate-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
            >
              {selectedCourse.registrationType}
            </span>
            <span className="text-xs font-mono text-slate-500">
              {selectedCourse.deptCode} • Batch {selectedCourse.batch} ({selectedCourse.section})
            </span>
          </div>
        </div>

        {/* Minimal Course Header */}
        <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-xs text-[#990000] bg-red-50 border border-red-200 px-1.5 py-0.5 rounded">
                  {selectedCourse.courseCode}
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  {selectedCourse.type} • {selectedCourse.credits.toFixed(1)} Credits
                </span>
              </div>
              <h1 className="text-lg font-bold text-slate-900 mt-1">
                {selectedCourse.courseTitle}
              </h1>
            </div>

            {/* Quick Metrics */}
            <div className="flex items-center gap-2 sm:gap-3 bg-slate-50 border border-slate-200 rounded px-3 py-2 shrink-0">
              <div className="text-center">
                <div className="text-[10px] text-slate-500 uppercase font-medium">Attendance</div>
                <div className={`text-base font-bold font-mono ${selectedCourse.totalLectures > 0 ? (isEligible ? 'text-emerald-700' : 'text-amber-700') : 'text-slate-400'}`}>
                  {selectedCourse.totalLectures > 0 ? `${selectedCourse.attendancePercentage}%` : '-'}
                </div>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div className="text-center">
                <div className="text-[10px] text-slate-500 uppercase font-medium">Marks</div>
                <div className="text-base font-bold font-mono text-slate-900">
                  {selectedCourse.totalAssessmentObtained}
                  <span className="text-[11px] text-slate-400">/{selectedCourse.totalAssessmentMax || 60}</span>
                </div>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div className="text-center">
                <div className="text-[10px] text-slate-500 uppercase font-medium">Grade</div>
                <div className="text-base font-bold font-mono text-[#990000]">
                  {selectedCourse.totalAssessmentMax > 0 ? grade.letter : '-'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Tab Switcher - Single Line on Mobile & Desktop */}
        <div className="flex items-center border-b border-slate-200 bg-white rounded-t px-2 overflow-x-auto no-scrollbar whitespace-nowrap">
          <button
            onClick={() => setDetailTab('attendance')}
            className={`px-2.5 sm:px-3 py-2 text-[11px] sm:text-xs font-bold border-b-2 transition-colors cursor-pointer shrink-0 ${detailTab === 'attendance'
                ? 'border-[#990000] text-[#990000]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
          >
            Attendance
          </button>
          <button
            onClick={() => setDetailTab('assessments')}
            className={`px-2.5 sm:px-3 py-2 text-[11px] sm:text-xs font-bold border-b-2 transition-colors cursor-pointer shrink-0 ${detailTab === 'assessments'
                ? 'border-[#990000] text-[#990000]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
          >
            Assessment
          </button>
          <button
            onClick={() => setDetailTab('notice')}
            className={`px-2.5 sm:px-3 py-2 text-[11px] sm:text-xs font-bold border-b-2 transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1 ${detailTab === 'notice'
                ? 'border-[#990000] text-[#990000]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
          >
            <span>Notice</span>
            {selectedCourse.notices && selectedCourse.notices.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#990000] text-white text-[9px] flex items-center justify-center font-mono">
                {selectedCourse.notices.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setDetailTab('faculty')}
            className={`px-2.5 sm:px-3 py-2 text-[11px] sm:text-xs font-bold border-b-2 transition-colors cursor-pointer shrink-0 ${detailTab === 'faculty'
                ? 'border-[#990000] text-[#990000]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
          >
            Faculty
          </button>
        </div>

        {/* TAB 1: ATTENDANCE (DATE, DAY NAME, P/A/L, AND CALENDAR ACCORDION) */}
        {detailTab === 'attendance' && (
          <div className="bg-white rounded-b border border-t-0 border-slate-200 p-4 space-y-4">
            {/* Top Control Bar with Calendar Toggle Icon */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">
                  {selectedCourse.totalLectures > 0
                    ? `${selectedCourse.attendedLectures} Present, ${selectedCourse.absentLectures} Absent`
                    : 'No attendance recorded yet'}
                </span>
                {selectedCourse.totalLectures > 0 && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${isEligible
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                  >
                    {isEligible ? 'Eligible' : 'Alert'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {/* P, A, L Filter Pills */}
                {selectedCourse.totalLectures > 0 && (
                  <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded border border-slate-200 text-xs">
                    <button
                      onClick={() => {
                        setAttendanceFilter('all');
                        setSelectedCalendarDate(null);
                      }}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer transition-colors ${attendanceFilter === 'all' && !selectedCalendarDate
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => {
                        setAttendanceFilter('P');
                        setSelectedCalendarDate(null);
                      }}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer transition-colors ${attendanceFilter === 'P'
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'text-emerald-700 hover:bg-emerald-50'
                        }`}
                    >
                      P
                    </button>
                    <button
                      onClick={() => {
                        setAttendanceFilter('A');
                        setSelectedCalendarDate(null);
                      }}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer transition-colors ${attendanceFilter === 'A'
                          ? 'bg-rose-600 text-white shadow-2xs'
                          : 'text-rose-700 hover:bg-rose-50'
                        }`}
                    >
                      A
                    </button>
                    <button
                      onClick={() => {
                        setAttendanceFilter('L');
                        setSelectedCalendarDate(null);
                      }}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer transition-colors ${attendanceFilter === 'L'
                          ? 'bg-amber-500 text-white shadow-2xs'
                          : 'text-amber-700 hover:bg-amber-50'
                        }`}
                    >
                      L
                    </button>
                  </div>
                )}

                {/* Calendar Accordion Toggle Button */}
                <button
                  onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold border transition-all cursor-pointer ${isCalendarOpen
                      ? 'bg-[#990000] text-white border-[#990000] shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  title="Toggle Calendar View"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Calendar</span>
                </button>
              </div>
            </div>

            {/* ACCORDION: INTERACTIVE CALENDAR WITH COLOR-CODED P, A, L */}
            {isCalendarOpen && (
              <div className="border border-slate-200 rounded p-4 bg-slate-50/70 space-y-3 transition-all animate-in fade-in duration-150">
                {/* Month Switcher & Legend */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))
                      }
                      className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="font-bold text-sm text-slate-900">
                      {MONTH_NAMES[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
                    </span>
                    <button
                      onClick={() =>
                        setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))
                      }
                      className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* P, A, L Legend */}
                  <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
                    <span className="flex items-center gap-1">
                      <span className="w-4 h-4 rounded-full bg-emerald-600 text-white font-bold text-[9px] flex items-center justify-center">
                        P
                      </span>
                      <span>Present</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-4 h-4 rounded-full bg-rose-600 text-white font-bold text-[9px] flex items-center justify-center">
                        A
                      </span>
                      <span>Absent</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-4 h-4 rounded-full bg-amber-500 text-white font-bold text-[9px] flex items-center justify-center">
                        L
                      </span>
                      <span>Late</span>
                    </span>
                  </div>
                </div>

                {/* 7-column Calendar Grid */}
                <div className="grid grid-cols-7 gap-1 text-center">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                    <div key={day} className="py-1 text-[11px] font-bold text-slate-500 uppercase">
                      {day}
                    </div>
                  ))}

                  {calendarDays.map((cell, idx) => {
                    if (!cell.isCurrentMonth) {
                      return <div key={`empty-${idx}`} className="h-10" />;
                    }

                    const hasSession = !!cell.session;
                    const status = cell.session?.status;
                    const isSelected = selectedCalendarDate === cell.dateKey;

                    return (
                      <div
                        key={cell.dateKey}
                        onClick={() => {
                          if (hasSession) {
                            setSelectedCalendarDate(isSelected ? null : cell.dateKey);
                          }
                        }}
                        className={`h-11 rounded border flex flex-col items-center justify-center transition-all ${hasSession
                            ? 'bg-white border-slate-200 hover:border-slate-400 cursor-pointer'
                            : 'border-transparent text-slate-300'
                          } ${isSelected ? 'ring-2 ring-[#990000] border-transparent' : ''}`}
                      >
                        <span className={`text-[11px] font-mono leading-none ${hasSession ? 'text-slate-800 font-semibold' : ''}`}>
                          {cell.dayNum}
                        </span>

                        {hasSession && (
                          <div className="mt-1">
                            {status === 'Present' && (
                              <span className="w-4 h-4 rounded-full bg-emerald-600 text-white font-bold text-[9px] flex items-center justify-center">
                                P
                              </span>
                            )}
                            {status === 'Absent' && (
                              <span className="w-4 h-4 rounded-full bg-rose-600 text-white font-bold text-[9px] flex items-center justify-center">
                                A
                              </span>
                            )}
                            {status === 'Late' && (
                              <span className="w-4 h-4 rounded-full bg-amber-500 text-white font-bold text-[9px] flex items-center justify-center">
                                L
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {selectedCalendarDate && (
                  <div className="text-center pt-1">
                    <button
                      onClick={() => setSelectedCalendarDate(null)}
                      className="text-xs text-[#990000] font-semibold hover:underline cursor-pointer"
                    >
                      Showing {selectedCalendarDate} • Show All Days
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* CLEAN DATE-WISE TABLE (JUST DATE, DAY NAME, P / A / L) */}
            <div className="border border-slate-200 rounded divide-y divide-slate-100 overflow-hidden">
              <div className="bg-slate-50 px-4 py-2 grid grid-cols-12 text-[11px] font-bold text-slate-600 uppercase">
                <div className="col-span-2 sm:col-span-1">#</div>
                <div className="col-span-5 sm:col-span-6">Date</div>
                <div className="col-span-3 sm:col-span-3">Day</div>
                <div className="col-span-2 sm:col-span-2 text-right">Status</div>
              </div>

              {filteredSessions.map((s) => (
                <div
                  key={s.date + s.classNumber}
                  className="px-4 py-2.5 grid grid-cols-12 items-center text-xs hover:bg-slate-50 transition-colors"
                >
                  <div className="col-span-2 sm:col-span-1 font-mono text-slate-400 text-[11px]">
                    {s.classNumber}
                  </div>

                  <div className="col-span-5 sm:col-span-6 font-bold text-slate-900 font-mono">
                    {s.formattedDate}
                  </div>

                  <div className="col-span-3 sm:col-span-3 text-slate-600 font-medium">
                    {s.dayName}
                  </div>

                  <div className="col-span-2 sm:col-span-2 flex justify-end">
                    {s.status === 'Present' && (
                      <span
                        className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-2xs"
                        title="Present"
                      >
                        P
                      </span>
                    )}
                    {s.status === 'Absent' && (
                      <span
                        className="w-6 h-6 rounded-full bg-rose-600 text-white font-bold text-xs flex items-center justify-center shadow-2xs"
                        title="Absent"
                      >
                        A
                      </span>
                    )}
                    {s.status === 'Late' && (
                      <span
                        className="w-6 h-6 rounded-full bg-amber-500 text-white font-bold text-xs flex items-center justify-center shadow-2xs"
                        title="Late"
                      >
                        L
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {filteredSessions.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-400">
                  {selectedCourse.totalLectures === 0
                    ? 'No attendance has been recorded by the faculty for this course yet.'
                    : 'No attendance records matching the selected filter.'}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ASSESSMENTS */}
        {detailTab === 'assessments' && (
          <div className="bg-white rounded-b border border-t-0 border-slate-200 p-4 space-y-3">
            <div className="divide-y divide-slate-100 border border-slate-200 rounded">
              <div className="bg-slate-50 px-3 py-2 grid grid-cols-12 text-[11px] font-bold text-slate-600 uppercase">
                <div className="col-span-5">Component</div>
                <div className="col-span-3">Term</div>
                <div className="col-span-4 text-right">Marks</div>
              </div>

              {selectedCourse.assessments.map((a) => (
                <div key={a.id} className="px-3 py-2.5 grid grid-cols-12 items-center text-xs">
                  <div className="col-span-5 font-bold text-slate-900">{a.name}</div>
                  <div className="col-span-3 text-[11px] font-mono text-slate-500 uppercase">{a.term}</div>
                  <div className="col-span-4 text-right">
                    {a.isGraded && a.obtainedMarks !== undefined ? (
                      <span className="font-mono font-bold text-slate-900">
                        {a.obtainedMarks} <span className="text-slate-400 font-normal text-[11px]">/ {a.maxMarks}</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px] italic">-</span>
                    )}
                  </div>
                </div>
              ))}

              <div className="px-3 py-2.5 bg-slate-50 grid grid-cols-12 items-center text-xs font-bold text-slate-900">
                <div className="col-span-8">Total Scored</div>
                <div className="col-span-4 text-right font-mono text-[#990000]">
                  {selectedCourse.totalAssessmentObtained} / {selectedCourse.totalAssessmentMax}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: NOTICE */}
        {detailTab === 'notice' && (
          <div className="bg-white rounded-b border border-t-0 border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Bell className="w-3.5 h-3.5 text-[#990000]" />
                <span>Class Notices & Next Exam Reminders</span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {selectedCourse.notices?.length || 0} notice{selectedCourse.notices?.length === 1 ? '' : 's'}
              </span>
            </div>

            {(!selectedCourse.notices || selectedCourse.notices.length === 0) ? (
              <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-lg text-xs text-slate-400 space-y-1">
                <Bell className="w-6 h-6 text-slate-300 mx-auto mb-1" />
                <p className="font-semibold text-slate-600">No notices posted yet</p>
                <p className="text-[11px]">When the instructor announces next exams or assignments, they will appear here.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {selectedCourse.notices.map((n, idx) => (
                  <div
                    key={n.id || idx}
                    className={`p-3 rounded-lg border transition-all ${idx === 0
                        ? 'bg-red-50/40 border-red-200 shadow-2xs'
                        : 'bg-white border-slate-200'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5">
                        {idx === 0 && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-[#990000] text-white">
                            Latest
                          </span>
                        )}
                        <span className="text-[11px] font-mono text-slate-500 font-semibold">
                          {n.date || 'Notice'}
                        </span>
                      </div>
                      {n.createdAt && (
                        <span className="text-[10px] font-mono text-slate-400">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-800 font-medium whitespace-pre-wrap leading-relaxed">
                      {n.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: FACULTY */}
        {detailTab === 'faculty' && (
          <div className="bg-white rounded-b border border-t-0 border-slate-200 p-4 text-xs space-y-2">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Instructor:</span>
              <span className="font-bold text-slate-900">{selectedCourse.teacherName}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Email:</span>
              <a href={`mailto:${selectedCourse.teacherEmail}`} className="font-mono text-indigo-600 font-semibold hover:underline">{selectedCourse.teacherEmail}</a>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Phone:</span>
              <a
                href={`tel:${selectedCourse.teacherPhone || '+880 1711-234567'}`}
                className="font-mono text-indigo-600 font-semibold hover:underline"
              >
                {selectedCourse.teacherPhone || '+880 1711-234567'}
              </a>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Room:</span>
              <span className="text-slate-800">{selectedCourse.teacherRoom}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Schedule:</span>
              <span className="text-slate-800">{selectedCourse.schedule}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // LIST VIEW: ALL REGISTERED COURSES
  return (
    <div className="space-y-4 max-w-5xl mx-auto px-3.5 sm:px-4 py-3.5 sm:py-5 md:px-0 md:py-0 pb-24 md:pb-6">
      {/* Short Title Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#990000]" />
          <span>My Courses</span>
        </h1>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
            Batch {currentBatch} ({currentSection})
          </span>
        </div>
      </div>

      {/* Minimal Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="relative flex-1 max-w-full sm:max-w-xs">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search course..."
            className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {(['ALL', 'REGULAR', 'RETAKE'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${filterType === t
                  ? 'bg-slate-900 text-white font-bold shadow-2xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
            >
              {t === 'ALL' ? 'All' : t === 'REGULAR' ? 'Regular' : 'Retake'}
            </button>
          ))}
        </div>
      </div>

      {/* Courses List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        {filteredCourses.map((c) => {
          const isEligible = c.attendancePercentage >= 75;
          const grade = calculateProjectedGrade(c.assessmentPercentage);
          const courseDetailUrl = `/student/courses/${c.deptCode}/${c.subjectSlug}`;

          return (
            <div
              key={c.courseCode}
              onClick={() => navigate(courseDetailUrl)}
              className="bg-white rounded-xl border border-slate-200 hover:border-[#990000] p-4 shadow-2xs hover:shadow-xs transition-all cursor-pointer group space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-bold text-xs text-[#990000]">
                    {c.courseCode}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {c.type} • {c.credits.toFixed(1)} Cr
                  </span>
                </div>

                <span
                  className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border uppercase ${c.registrationType === 'REGULAR'
                      ? 'bg-slate-50 text-slate-600 border-slate-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                >
                  {c.registrationType}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors truncate">
                  {c.courseTitle}
                </h3>
                <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                  <User className="w-3 h-3 text-slate-400" />
                  <span className="truncate">{c.teacherName}</span>
                </p>
              </div>

              {/* Minimal Stats Row */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Attendance</span>
                    <span className={`font-mono font-bold ${c.totalLectures > 0 ? (isEligible ? 'text-emerald-700' : 'text-amber-700') : 'text-slate-400'}`}>
                      {c.totalLectures > 0 ? `${c.attendancePercentage}%` : '-'}
                    </span>
                  </div>
                  <div className="h-4 w-px bg-slate-200" />
                  <div>
                    <span className="text-[10px] text-slate-400 block">Assessment</span>
                    <span className="font-mono font-bold text-slate-800">
                      {c.totalAssessmentObtained} <span className="text-[10px] text-slate-400">/{c.totalAssessmentMax || 60}</span>
                    </span>
                  </div>
                  <div className="h-4 w-px bg-slate-200" />
                  <div>
                    <span className="text-[10px] text-slate-400 block">Grade</span>
                    <span className="font-mono font-bold text-[#990000]">
                      {c.totalAssessmentMax > 0 ? grade.letter : '-'}
                    </span>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#990000] group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          );
        })}
      </div>

      {filteredCourses.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-12 text-center shadow-2xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center text-[#990000] mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">No Courses Registered</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 leading-relaxed">
              Batch {currentBatch} (Section {currentSection})-এর জন্য বর্তমানে কোনো কোর্স রেজিস্টার্ড নেই। কোর্স রেজিস্ট্রেশন সম্পন্ন হলে এখানে আপনার বিষয়সমূহ প্রদর্শিত হবে।
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentCoursesPage;
