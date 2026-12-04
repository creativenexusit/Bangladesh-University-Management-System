/**
 * attendanceApi.ts
 * RTK Query endpoints for: Attendance Sessions, Assessments, Marks, Admit Cards, Transcripts
 */
import { apiSlice } from '../api/apiSlice';

// ─── Types ─────────────────────────────────────────────────────────────────────
export interface AttendanceSession {
  _id: string;
  sessionUUID: string;
  courseAssignmentId: string;
  date: string;
  slot: string;
  topic?: string;
  absentStudentIds: string[];
  totalStudents: number;
  takenByTeacherId: string;
  isProxy: boolean;
  syncStatus: 'SYNCED' | 'PENDING_REVIEW';
}

export type AssessmentType =
  | 'CT-1'
  | 'CT-2'
  | 'ASSIGNMENT-1'
  | 'ASSIGNMENT-2'
  | 'PRESENTATION-1'
  | 'PRESENTATION-2'
  | 'QUIZ-1'
  | 'QUIZ-2'
  | 'CLASS_PERFORMANCE-1'
  | 'CLASS_PERFORMANCE-2'
  | 'VIVA-1'
  | 'VIVA-2'
  | 'MIDTERM'
  | 'FINAL';

export interface Assessment {
  _id: string;
  courseAssignmentId: string;
  title: string;
  type: AssessmentType;
  totalMarks: number;
  weightage: number;
  date: string;
}

export interface SyncSessionPayload {
  sessionUUID: string;
  courseAssignmentId: string;
  date: string;
  slot: string;
  topic?: string;
  absentStudentIds: string[];
  totalStudents: number;
  isProxy?: boolean;
}

export interface RecordMarksPayload {
  assessmentId: string;
  marks: Array<{ studentId: string; marksObtained: number; isAbsent?: boolean }>;
}

export interface CourseNoticeItem {
  id: string;
  text: string;
  date?: string;
  createdAt?: string;
}

export interface CourseSheetPayload {
  deptCode: string;
  courseCode: string;
  batch: string;
  section: string;
  courseAssignmentId?: string;
  lectureDates: string[];
  records: Record<string, any>;
  maxMarksMap: Record<string, number>;
  activeAssessmentIds?: string[];
  notices?: CourseNoticeItem[];
}

export interface CourseSheetResponse {
  success: boolean;
  sheet: {
    _id?: string;
    deptCode: string;
    courseCode: string;
    batch: string;
    section: string;
    courseAssignmentId?: string;
    lectureDates: string[];
    records: Record<string, any>;
    maxMarksMap: Record<string, number>;
    activeAssessmentIds?: string[];
    notices?: CourseNoticeItem[];
  };
}

export interface StudentSheetResponse {
  success: boolean;
  found: boolean;
  dates: string[];
  studentRecord: any;
  maxMarksMap: Record<string, number>;
  activeAssessmentIds?: string[];
  notices?: CourseNoticeItem[];
}

// ─── API Slice ─────────────────────────────────────────────────────────────────
export const attendanceApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Live Course Attendance & Assessment Sheet from MongoDB Atlas
    getCourseAttendanceSheet: builder.query<
      CourseSheetResponse,
      { deptCode: string; courseCode: string; batch: string; section?: string; courseAssignmentId?: string }
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params.deptCode) qs.set('deptCode', params.deptCode);
        if (params.courseCode) qs.set('courseCode', params.courseCode);
        if (params.batch) qs.set('batch', params.batch);
        if (params.section) qs.set('section', params.section);
        if (params.courseAssignmentId) qs.set('courseAssignmentId', params.courseAssignmentId);
        return `/attendance/course-sheet?${qs.toString()}`;
      },
      providesTags: ['Attendance'],
    }),

    saveCourseAttendanceSheet: builder.mutation<
      { success: boolean; message: string; sheet: any },
      CourseSheetPayload
    >({
      query: (body) => ({ url: '/attendance/course-sheet', method: 'POST', body }),
      invalidatesTags: ['Attendance'],
    }),

        getStudentAllCourseSheets: builder.query<
      { success: boolean; courseMap: Record<string, any> },
      { studentRoll?: string; studentProfileId?: string; deptCode?: string }
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params.studentRoll) qs.set('studentRoll', params.studentRoll);
        if (params.studentProfileId) qs.set('studentProfileId', params.studentProfileId);
        if (params.deptCode) qs.set('deptCode', params.deptCode);
        return `/attendance/student-all-courses?${qs.toString()}`;
      },
      providesTags: ['Attendance'],
    }),

    getStudentCourseAttendanceSheet: builder.query<
      StudentSheetResponse,
      {
        deptCode: string;
        courseCode: string;
        batch: string;
        section?: string;
        studentRoll?: string;
        studentProfileId?: string;
      }
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params.deptCode) qs.set('deptCode', params.deptCode);
        if (params.courseCode) qs.set('courseCode', params.courseCode);
        if (params.batch) qs.set('batch', params.batch);
        if (params.section) qs.set('section', params.section);
        if (params.studentRoll) qs.set('studentRoll', params.studentRoll);
        if (params.studentProfileId) qs.set('studentProfileId', params.studentProfileId);
        return `/attendance/student-sheet?${qs.toString()}`;
      },
      providesTags: ['Attendance'],
    }),


    // Sync an attendance session (offline-first idempotency key)
    syncAttendanceSession: builder.mutation<
      { session: AttendanceSession },
      SyncSessionPayload
    >({
      query: (body) => ({ url: '/attendance/sync-session', method: 'POST', body }),
      invalidatesTags: ['Attendance'],
    }),

    // Get student attendance percentage
    getStudentAttendance: builder.query<
      { attendanceData: any[] },
      { studentId?: string; courseAssignmentId?: string }
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params.studentId) qs.set('studentId', params.studentId);
        if (params.courseAssignmentId) qs.set('courseAssignmentId', params.courseAssignmentId);
        return `/attendance/student-percentage?${qs.toString()}`;
      },
      providesTags: ['Attendance'],
    }),

    // Get all sessions for a course assignment
    getCourseSessions: builder.query<{ sessions: AttendanceSession[] }, string>({
      query: (courseAssignmentId) => `/attendance/sessions/${courseAssignmentId}`,
      providesTags: ['Attendance'],
    }),

    // Create an assessment (CT, Assignment, Quiz, Midterm, Final)
    createAssessment: builder.mutation<{ assessment: Assessment }, Omit<Assessment, '_id'>>({
      query: (body) => ({ url: '/attendance/assessments', method: 'POST', body }),
      invalidatesTags: ['Attendance'],
    }),

    // Record marks for an assessment
    recordMarks: builder.mutation<{ success: boolean; saved: number }, RecordMarksPayload>({
      query: (body) => ({ url: '/attendance/record-marks', method: 'POST', body }),
      invalidatesTags: ['Attendance'],
    }),

    // Get UGC grade for a mark value
    getUGCGrade: builder.query<{ grade: string; gradePoint: number }, number>({
      query: (marks) => `/attendance/ugc-grade?marks=${marks}`,
    }),

    // Admit Card (exam eligibility based on attendance)
    evaluateAdmitCard: builder.mutation<
      { admitCard: any },
      { studentProfileId: string; semesterNumber: number; academicYear: string }
    >({
      query: (body) => ({ url: '/examination/admit-card/evaluate', method: 'POST', body }),
      invalidatesTags: ['Examination'],
    }),

    getStudentAdmitCard: builder.query<{ admitCard: any }, string>({
      query: (studentProfileId) => `/examination/admit-card/student/${studentProfileId}`,
      providesTags: ['Examination'],
    }),

    // Student transcript / semester archive
    getStudentTranscript: builder.query<{ archives: any[] }, string>({
      query: (studentProfileId) => `/examination/transcript/${studentProfileId}`,
      providesTags: ['Examination'],
    }),
  }),
});

export const {
  useGetCourseAttendanceSheetQuery,
  useSaveCourseAttendanceSheetMutation,
  useGetStudentCourseAttendanceSheetQuery,
  useGetStudentAllCourseSheetsQuery,

  useSyncAttendanceSessionMutation,
  useGetStudentAttendanceQuery,
  useGetCourseSessionsQuery,
  useCreateAssessmentMutation,
  useRecordMarksMutation,
  useGetUGCGradeQuery,
  useEvaluateAdmitCardMutation,
  useGetStudentAdmitCardQuery,
  useGetStudentTranscriptQuery,
} = attendanceApi;
