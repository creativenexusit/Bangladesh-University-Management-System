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

export interface Assessment {
  _id: string;
  courseAssignmentId: string;
  title: string;
  type: 'CT-1' | 'CT-2' | 'CT-3' | 'ASSIGNMENT' | 'QUIZ' | 'MIDTERM' | 'FINAL';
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

// ─── API Slice ─────────────────────────────────────────────────────────────────
export const attendanceApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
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
