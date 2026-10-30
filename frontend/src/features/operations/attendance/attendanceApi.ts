import { apiSlice } from '../../api/apiSlice';

export const attendanceApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    syncAttendanceSession: builder.mutation({
      query: (data) => ({
        url: '/attendance/sync-session',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Attendance', 'Examination'],
    }),
    getStudentPercentage: builder.query({
      query: ({ courseAssignmentId, studentRoll }) =>
        `/attendance/student-percentage?courseAssignmentId=${courseAssignmentId}&studentRoll=${studentRoll}`,
      providesTags: ['Attendance'],
    }),
    getCourseSessions: builder.query({
      query: (courseAssignmentId: string) => `/attendance/sessions/${courseAssignmentId}`,
      providesTags: ['Attendance'],
    }),
    recordMarks: builder.mutation({
      query: (data) => ({
        url: '/attendance/record-marks',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Attendance'],
    }),
    getUgcGrade: builder.query({
      query: (totalMarks: number) => `/attendance/ugc-grade?totalMarks=${totalMarks}`,
    }),
  }),
});

export const {
  useSyncAttendanceSessionMutation,
  useGetStudentPercentageQuery,
  useGetCourseSessionsQuery,
  useRecordMarksMutation,
  useGetUgcGradeQuery,
} = attendanceApi;

export const useSubmitAttendanceMutation = attendanceApi.useSyncAttendanceSessionMutation;
