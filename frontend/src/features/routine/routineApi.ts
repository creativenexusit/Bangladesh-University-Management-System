/**
 * routineApi.ts
 * RTK Query endpoints for: Class Routine + Exam Routine
 */
import { apiSlice } from '../api/apiSlice';

// ─── Types ─────────────────────────────────────────────────────────────────────
export interface ClassRoutineSlot {
  _id: string;
  departmentId: string;
  batchId: { _id: string; batchName: string; batchCode: string };
  section: string;
  courseAssignmentId: {
    _id: string;
    courseId: { code: string; title: string; type: string };
    teacherId: { userId: { name: string }; designation: string };
  };
  roomId: { _id: string; roomCode: string; title: string };
  dayOfWeek: 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string;
  endTime: string;
  proxyTeacherId?: string | null;
}

export interface ClassRoutineUpsertPayload {
  departmentId: string;
  batchId: string;
  section: string;
  courseAssignmentId: string;
  roomId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  proxyTeacherId?: string | null;
}

export interface ExamRoutineSlot {
  _id: string;
  departmentId: string;
  batchId: { _id: string; batchName: string; batchCode: string };
  section: string;
  courseAssignmentId: {
    _id: string;
    courseId: { code: string; title: string; credits: number; type: string };
    teacherId: { userId: { name: string } };
  };
  roomId: { _id: string; roomCode: string; title: string; capacity: number };
  examDate: string;
  startTime: string;
  endTime: string;
  examType: 'MIDTERM' | 'FINAL' | 'CT-1' | 'CT-2' | 'CT-3';
  status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
  invigilatorId?: string | null;
  semesterNumber: number;
  academicYear: string;
}

export interface ExamRoutineUpsertPayload {
  departmentId: string;
  batchId: string;
  section: string;
  courseAssignmentId: string;
  roomId: string;
  examDate: string;
  startTime: string;
  endTime: string;
  examType: 'MIDTERM' | 'FINAL' | 'CT-1' | 'CT-2' | 'CT-3';
  invigilatorId?: string | null;
  semesterNumber: number;
  academicYear?: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
}

// ─── API Slice ─────────────────────────────────────────────────────────────────
export const routineApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ── Class Routine ──────────────────────────────────────────────────────────
    getDepartmentSpreadsheet: builder.query<{ routines: ClassRoutineSlot[] }, string>({
      query: (departmentId) => `/routine/spreadsheet/${departmentId}`,
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ routines: res.routines ?? res }),
    }),

    getStudentClassSchedule: builder.query<
      { routines: ClassRoutineSlot[] },
      { batchId: string; section?: string }
    >({
      query: ({ batchId, section = 'A' }) =>
        `/routine/student-schedule?batchId=${batchId}&section=${section}`,
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ routines: res.routines ?? res }),
    }),

    getTeacherClassSchedule: builder.query<{ routines: ClassRoutineSlot[] }, string>({
      query: (teacherProfileId) => `/routine/teacher-schedule/${teacherProfileId}`,
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ routines: res.routines ?? res }),
    }),

    upsertClassSlot: builder.mutation<{ routine: ClassRoutineSlot }, ClassRoutineUpsertPayload>({
      query: (body) => ({ url: '/routine/slot', method: 'POST', body }),
      invalidatesTags: ['Routine'],
    }),

    // ── Exam Routine ───────────────────────────────────────────────────────────
    getDeptExamSchedule: builder.query<
      { exams: ExamRoutineSlot[] },
      { departmentId: string; semesterNumber?: number; batchId?: string; status?: string; academicYear?: string }
    >({
      query: ({ departmentId, ...params }) => {
        const qs = new URLSearchParams();
        if (params.semesterNumber) qs.set('semesterNumber', String(params.semesterNumber));
        if (params.batchId) qs.set('batchId', params.batchId);
        if (params.status) qs.set('status', params.status);
        if (params.academicYear) qs.set('academicYear', params.academicYear);
        const query = qs.toString();
        return `/routine/exam-schedule/dept/${departmentId}${query ? `?${query}` : ''}`;
      },
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ exams: res.exams ?? res }),
    }),

    getStudentExamSchedule: builder.query<
      { exams: ExamRoutineSlot[] },
      { batchId: string; section?: string; semesterNumber?: number }
    >({
      query: ({ batchId, section = 'A', semesterNumber }) => {
        const qs = new URLSearchParams({ batchId, section });
        if (semesterNumber) qs.set('semesterNumber', String(semesterNumber));
        return `/routine/exam-schedule/student?${qs.toString()}`;
      },
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ exams: res.exams ?? res }),
    }),

    getTeacherExamSchedule: builder.query<{ exams: ExamRoutineSlot[] }, string>({
      query: (teacherProfileId) => `/routine/exam-schedule/teacher/${teacherProfileId}`,
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ exams: res.exams ?? res }),
    }),

    upsertExamSlot: builder.mutation<{ exam: ExamRoutineSlot }, ExamRoutineUpsertPayload>({
      query: (body) => ({ url: '/routine/exam-slot', method: 'POST', body }),
      invalidatesTags: ['Routine'],
    }),

    deleteExamSlot: builder.mutation<{ success: boolean }, string>({
      query: (examRoutineId) => ({
        url: `/routine/exam-slot/${examRoutineId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Routine'],
    }),

    bulkPublishExams: builder.mutation<
      { published: number },
      { departmentId: string; semesterNumber: number; academicYear?: string }
    >({
      query: (body) => ({ url: '/routine/exam-schedule/publish', method: 'POST', body }),
      invalidatesTags: ['Routine'],
    }),
  }),
});

export const {
  useGetDepartmentSpreadsheetQuery,
  useGetStudentClassScheduleQuery,
  useGetTeacherClassScheduleQuery,
  useUpsertClassSlotMutation,
  useGetDeptExamScheduleQuery,
  useGetStudentExamScheduleQuery,
  useGetTeacherExamScheduleQuery,
  useUpsertExamSlotMutation,
  useDeleteExamSlotMutation,
  useBulkPublishExamsMutation,
} = routineApi;
