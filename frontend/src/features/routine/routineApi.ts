/**
 * routineApi.ts
 * RTK Query endpoints for: Class Routine + Exam Routine
 */
import { apiSlice } from '../api/apiSlice';

// ─── Types ─────────────────────────────────────────────────────────────────────
export interface ClassRoutineSlot {
  _id: string;
  id?: string;
  departmentId?: any;
  deptCode?: string;
  departmentName?: string;
  batchId?: any;
  batch?: string;
  section: string;
  courseAssignmentId?: any;
  courseCode?: string;
  courseTitle?: string;
  teacherId?: any;
  teacherName?: string;
  teacherCode?: string;
  roomId?: any;
  roomCode?: string;
  floor?: string;
  dayOfWeek: 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string;
  endTime: string;
  slotId?: string;
  colorTag?: string;
  proxyTeacherId?: any;
}

export interface ClassRoutineUpsertPayload {
  id?: string;
  routineId?: string;
  departmentId?: string;
  deptCode?: string;
  department?: string;
  batchId?: string;
  batch: string;
  section: string;
  courseAssignmentId?: string;
  courseCode: string;
  courseTitle: string;
  teacherId?: string;
  teacherName: string;
  teacherCode?: string;
  roomId?: string;
  roomCode: string;
  floor?: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotId?: string;
  colorTag?: string;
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

export interface BusSchedule {
  _id: string;
  busNumber: string;
  routeTitle: string;
  scheduleCategory?: 'REGULAR' | 'EXAM_MIDTERM' | 'SPECIAL';
  effectiveDates?: string;
  dayGroup: string;
  operatingDays?: string[];
  direction: 'PERMANENT_TO_MAIN' | 'MAIN_TO_PERMANENT' | 'CITY_PICKUP' | 'CITY_DROP';
  shift?: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'SHUTTLE';
  departureTime: string;
  startPoint: string;
  endPoint: string;
  stops: string[];
  driverName: string;
  driverPhone: string;
  note?: string;
  order?: number;
  status: 'ACTIVE' | 'SUSPENDED' | 'DELAYED';
  createdAt?: string;
  updatedAt?: string;
}

export interface BusDriver {
  _id: string;
  name: string;
  phone: string;
  assignedBus?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt?: string;
  updatedAt?: string;
}

export interface ExamRoutineUpsertPayload {
  id?: string;
  _id?: string;
  departmentId?: string;
  departmentCode?: string;
  deptCode?: string;
  institution?: string;
  examTitle?: string;
  term?: string;
  academicYear?: string;
  academicSystem?: 'Trimester' | 'Semester';
  sessionType?: 'Midterm' | 'Final' | 'Special';
  examType?: 'MIDTERM' | 'FINAL' | 'CT-1' | 'CT-2' | 'CT-3';
  dayNumber?: string;
  examDate?: string;
  examDateStr?: string;
  dayOfWeek?: string;
  programType?: string;
  timeSlot?: string;
  startTime?: string;
  endTime?: string;
  batch?: string;
  batchId?: string;
  section?: string;
  courseCode?: string;
  courseTitle?: string;
  roomId?: string;
  roomCode?: string;
  invigilatorId?: string | null;
  invigilator?: string;
  invigilatorCode?: string;
  coInvigilators?: string;
  studentCount?: number;
  colorTag?: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
  semesterNumber?: number;
}

// ─── API Slice ─────────────────────────────────────────────────────────────────
export const routineApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ── Class Routine ──────────────────────────────────────────────────────────
    getAllRoutines: builder.query<
      { routines: ClassRoutineSlot[] },
      { departmentId?: string; deptCode?: string } | void
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params?.departmentId) qs.set('departmentId', params.departmentId);
        if (params?.deptCode) qs.set('deptCode', params.deptCode);
        const q = qs.toString();
        return `/routine/all${q ? `?${q}` : ''}`;
      },
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ routines: res.routines ?? res }),
    }),

    getDepartmentSpreadsheet: builder.query<{ routines: ClassRoutineSlot[] }, string>({
      query: (departmentId) => `/routine/spreadsheet/${departmentId}`,
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ routines: res.routines ?? res }),
    }),

    getStudentClassSchedule: builder.query<
      { routines: ClassRoutineSlot[] },
      { batchId?: string; batch?: string; deptCode?: string; section?: string }
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params.batchId) qs.set('batchId', params.batchId);
        if (params.batch) qs.set('batch', params.batch);
        if (params.deptCode) qs.set('deptCode', params.deptCode);
        if (params.section) qs.set('section', params.section);
        return `/routine/student-schedule?${qs.toString()}`;
      },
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

    deleteClassSlot: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/routine/slot/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Routine'],
    }),

    // ── Exam Routine ───────────────────────────────────────────────────────────
    getAllExamRoutines: builder.query<
      { exams: any[] },
      { deptCode?: string; term?: string; sessionType?: string; batch?: string; status?: string } | void
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params?.deptCode) qs.set('deptCode', params.deptCode);
        if (params?.term) qs.set('term', params.term);
        if (params?.sessionType) qs.set('sessionType', params.sessionType);
        if (params?.batch) qs.set('batch', params.batch);
        if (params?.status) qs.set('status', params.status);
        const query = qs.toString();
        return `/routine/exam-schedule/all${query ? `?${query}` : ''}`;
      },
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({ exams: res.exams ?? res }),
    }),

    seedExcelExams: builder.mutation<{ success: boolean; message: string; count: number }, void>({
      query: () => ({ url: '/routine/exam-schedule/seed-excel', method: 'POST' }),
      invalidatesTags: ['Routine'],
    }),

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

    // Bus Schedules
    getBusSchedules: builder.query<
      { success: boolean; count: number; schedules: BusSchedule[] },
      { dayGroup?: string; direction?: string; status?: string } | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.dayGroup && params.dayGroup !== 'ALL') queryParams.append('dayGroup', params.dayGroup);
        if (params?.direction && params.direction !== 'ALL') queryParams.append('direction', params.direction);
        if (params?.status && params.status !== 'ALL') queryParams.append('status', params.status);
        const qs = queryParams.toString();
        return `/routine/bus-schedules${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['Routine'],
    }),

    getBusScheduleById: builder.query<{ success: boolean; schedule: BusSchedule }, string>({
      query: (id) => `/routine/bus-schedules/${id}`,
      providesTags: ['Routine'],
    }),

    createBusSchedule: builder.mutation<{ success: boolean; schedule: BusSchedule }, Partial<BusSchedule>>({
      query: (body) => ({
        url: '/routine/bus-schedules',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Routine'],
    }),

    updateBusSchedule: builder.mutation<
      { success: boolean; schedule: BusSchedule },
      { id: string } & Partial<BusSchedule>
    >({
      query: ({ id, ...body }) => ({
        url: `/routine/bus-schedules/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Routine'],
    }),

    deleteBusSchedule: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/routine/bus-schedules/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Routine'],
    }),

    // Bus Drivers
    getBusDrivers: builder.query<{ success: boolean; count: number; drivers: BusDriver[] }, void>({
      query: () => '/routine/bus-drivers',
      providesTags: ['Routine'],
    }),

    createBusDriver: builder.mutation<{ success: boolean; driver: BusDriver }, Partial<BusDriver>>({
      query: (body) => ({
        url: '/routine/bus-drivers',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Routine'],
    }),

    updateBusDriver: builder.mutation<{ success: boolean; driver: BusDriver }, { id: string } & Partial<BusDriver>>({
      query: ({ id, ...body }) => ({
        url: `/routine/bus-drivers/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Routine'],
    }),

    deleteBusDriver: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/routine/bus-drivers/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Routine'],
    }),
  }),
});

export const {
  useGetAllRoutinesQuery,
  useGetDepartmentSpreadsheetQuery,
  useGetStudentClassScheduleQuery,
  useGetTeacherClassScheduleQuery,
  useUpsertClassSlotMutation,
  useDeleteClassSlotMutation,
  useGetAllExamRoutinesQuery,
  useSeedExcelExamsMutation,
  useGetDeptExamScheduleQuery,
  useGetStudentExamScheduleQuery,
  useGetTeacherExamScheduleQuery,
  useUpsertExamSlotMutation,
  useDeleteExamSlotMutation,
  useBulkPublishExamsMutation,
  useGetBusSchedulesQuery,
  useGetBusScheduleByIdQuery,
  useCreateBusScheduleMutation,
  useUpdateBusScheduleMutation,
  useDeleteBusScheduleMutation,
  useGetBusDriversQuery,
  useCreateBusDriverMutation,
  useUpdateBusDriverMutation,
  useDeleteBusDriverMutation,
} = routineApi;
