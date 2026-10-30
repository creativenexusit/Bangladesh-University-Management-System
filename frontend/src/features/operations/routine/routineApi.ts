import { apiSlice } from '../../api/apiSlice';

export const routineApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    updateRoutineSlot: builder.mutation({
      query: (data) => ({
        url: '/routine/slot',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Routine'],
    }),
    getDepartmentSpreadsheet: builder.query({
      query: (departmentId: string) => `/routine/spreadsheet/${departmentId}`,
      providesTags: ['Routine'],
    }),
    getStudentSchedule: builder.query({
      query: ({ batchId, section }) => `/routine/student-schedule?batchId=${batchId}&section=${section || 'A'}`,
      providesTags: ['Routine'],
    }),
    getTeacherSchedule: builder.query({
      query: (teacherProfileId: string) => `/routine/teacher-schedule/${teacherProfileId}`,
      providesTags: ['Routine'],
    }),
    uploadExcelRoutine: builder.mutation({
      query: (data) => ({
        url: '/routine/upload-excel',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Routine'],
    }),
    getNotices: builder.query({
      query: (params?: { category?: string; departmentId?: string }) => {
        const queryParams = new URLSearchParams();
        if (params?.category) queryParams.append('category', params.category);
        if (params?.departmentId) queryParams.append('departmentId', params.departmentId);
        return `/routine/notices?${queryParams.toString()}`;
      },
      providesTags: ['Routine'],
    }),
    getBusSchedules: builder.query({
      query: () => '/routine/bus-schedules',
      providesTags: ['Routine'],
    }),
  }),
});

export const {
  useUpdateRoutineSlotMutation,
  useGetDepartmentSpreadsheetQuery,
  useGetStudentScheduleQuery,
  useGetTeacherScheduleQuery,
  useUploadExcelRoutineMutation,
  useGetNoticesQuery,
  useGetBusSchedulesQuery,
} = routineApi;

export const useGetRoutinesQuery = (args: any) =>
  routineApi.useGetStudentScheduleQuery({
    batchId: args?.batch || '56',
    section: args?.section || 'A',
  });
export const useUploadSpreadsheetMutation = routineApi.useUploadExcelRoutineMutation;
