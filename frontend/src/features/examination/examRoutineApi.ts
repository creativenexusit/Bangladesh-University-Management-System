
import { apiSlice } from '../api/apiSlice';

export interface ExamRoutineSlotItem {
  _id?: string;
  id?: string;
  departmentCode?: string;
  deptCode?: string;
  departmentId?: string;
  institution?: string;
  examTitle: string;
  term: string;
  academicYear?: string;
  academicSystem?: 'Trimester' | 'Semester';
  semesterNumber?: number;
  sessionType: 'Midterm' | 'Final' | 'Special';
  examType: 'MIDTERM' | 'FINAL' | 'CT-1' | 'CT-2' | 'CT-3';
  dayNumber: string;
  examDate: string;
  examDateStr?: string;
  dayOfWeek?: string;
  programType: string;
  timeSlot: string;
  batch: string;
  section: string;
  courseCode: string;
  courseTitle: string;
  roomCode: string;
  invigilator: string;
  invigilatorCode?: string;
  coInvigilators?: string;
  studentCount: number;
  colorTag?: string;
  status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
}

export const examRoutineApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getExamRoutines: builder.query<
      { exams: ExamRoutineSlotItem[] },
      { deptCode?: string; term?: string; sessionType?: string; batch?: string; status?: string } | void
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params?.deptCode) qs.set('deptCode', params.deptCode);
        if (params?.term) qs.set('term', params.term);
        if (params?.sessionType) qs.set('sessionType', params.sessionType);
        if (params?.batch) qs.set('batch', params.batch);
        if (params?.status) qs.set('status', params.status);
        const q = qs.toString();
        return `/examination/routine/all${q ? `?${q}` : ''}`;
      },
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ exams: res.exams ?? res }),
    }),

    getDeptExamRoutines: builder.query<
      { exams: ExamRoutineSlotItem[] },
      { departmentId: string; batch?: string; status?: string; term?: string; sessionType?: string }
    >({
      query: ({ departmentId, ...params }) => {
        const qs = new URLSearchParams();
        if (params.batch) qs.set('batch', params.batch);
        if (params.status) qs.set('status', params.status);
        if (params.term) qs.set('term', params.term);
        if (params.sessionType) qs.set('sessionType', params.sessionType);
        const q = qs.toString();
        return `/examination/routine/dept/${departmentId}${q ? `?${q}` : ''}`;
      },
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ exams: res.exams ?? res }),
    }),

    getStudentExamRoutines: builder.query<
      { exams: ExamRoutineSlotItem[] },
      { batch: string; section?: string; deptCode?: string }
    >({
      query: ({ batch, section = 'A', deptCode }) => {
        const qs = new URLSearchParams({ batch, section });
        if (deptCode) qs.set('deptCode', deptCode);
        return `/examination/routine/student?${qs.toString()}`;
      },
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ exams: res.exams ?? res }),
    }),

    getTeacherExamRoutines: builder.query<{ exams: ExamRoutineSlotItem[] }, string>({
      query: (teacherIdentifier) => `/examination/routine/teacher/${encodeURIComponent(teacherIdentifier)}`,
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ exams: res.exams ?? res }),
    }),

    upsertExamRoutineSlot: builder.mutation<{ exam: ExamRoutineSlotItem }, Partial<ExamRoutineSlotItem>>({
      query: (body) => ({ url: '/examination/routine/slot', method: 'POST', body }),
      invalidatesTags: ['Routine'],
    }),

    deleteExamRoutineSlot: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({ url: `/examination/routine/slot/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Routine'],
    }),

    bulkPublishExamRoutines: builder.mutation<
      { published: number },
      { departmentCode: string; term?: string; sessionType?: string }
    >({
      query: (body) => ({ url: '/examination/routine/publish', method: 'POST', body }),
      invalidatesTags: ['Routine'],
    }),

    seedExcelExamRoutines: builder.mutation<{ success: boolean; message: string; count: number }, void>({
      query: () => ({ url: '/examination/routine/seed-excel', method: 'POST' }),
      invalidatesTags: ['Routine'],
    }),
  }),
});

export const {
  useGetExamRoutinesQuery,
  useGetDeptExamRoutinesQuery,
  useGetStudentExamRoutinesQuery,
  useGetTeacherExamRoutinesQuery,
  useUpsertExamRoutineSlotMutation,
  useDeleteExamRoutineSlotMutation,
  useBulkPublishExamRoutinesMutation,
  useSeedExcelExamRoutinesMutation,
} = examRoutineApi;

