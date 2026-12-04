import { apiSlice } from '../api/apiSlice';

export const identityApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/identity/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['Identity'],
    }),
    studentFirstLogin: builder.mutation({
      query: (data) => ({
        url: '/identity/student-first-login',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Identity'],
    }),
    switchStudentBatch: builder.mutation({
      query: (data) => ({
        url: '/identity/switch-batch',
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Identity', 'Routine'],
    }),
    getExpiredStudents: builder.query({
      query: (departmentId?: string) => ({
        url: `/identity/expired-students${departmentId ? `?departmentId=${departmentId}` : ''}`,
      }),
      providesTags: ['Identity'],
    }),
    deleteOrArchiveStudent: builder.mutation({
      query: ({ studentProfileId, action }) => ({
        url: `/identity/expired-students/${studentProfileId}`,
        method: 'DELETE',
        body: { action },
      }),
      invalidatesTags: ['Identity'],
    }),
    changePassword: builder.mutation<
      { success: boolean; message: string },
      { currentPassword?: string; newPassword: string; userId?: string }
    >({
      query: (body) => ({
        url: '/identity/change-password',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Identity'],
    }),
    createTeacher: builder.mutation<
      { success: boolean; message: string; user: any; profile: any },
      any
    >({
      query: (body) => ({
        url: '/identity/teachers',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Identity'],
    }),
    updateTeacher: builder.mutation<
      { success: boolean; message: string; user: any; profile: any },
      { id: string } & any
    >({
      query: ({ id, ...body }) => ({
        url: `/identity/teachers/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Identity'],
    }),
    deleteTeacher: builder.mutation<
      { success: boolean; message: string },
      string
    >({
      query: (id) => ({
        url: `/identity/teachers/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Identity'],
    }),
    toggleTeacherStatus: builder.mutation<
      { success: boolean; status: string },
      string
    >({
      query: (id) => ({
        url: `/identity/teachers/${id}/status`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Identity'],
    }),
    getMyTeacherProfile: builder.query<
      { success: boolean; user: any; profile: any },
      void
    >({
      query: () => '/identity/teachers/me',
      providesTags: ['Identity'],
    }),
    getTeachers: builder.query<
      { success: boolean; count: number; teachers: any[] },
      string | void
    >({
      query: (departmentId) => ({
        url: `/identity/teachers${departmentId ? `?departmentId=${departmentId}` : ''}`,
      }),
      providesTags: ['Identity'],
    }),

    // Student CRUD
    getStudents: builder.query<
      { success: boolean; count: number; students: any[] },
      { departmentId?: string; deptCode?: string; batch?: string; section?: string; search?: string } | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.departmentId) queryParams.append('departmentId', params.departmentId);
        if (params?.deptCode) queryParams.append('deptCode', params.deptCode);
        if (params?.batch) queryParams.append('batch', params.batch);
        if (params?.section) queryParams.append('section', params.section);
        if (params?.search) queryParams.append('search', params.search);
        const qs = queryParams.toString();
        return `/identity/students${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['Identity'],
    }),
    createStudent: builder.mutation<
      { success: boolean; message: string; student: any },
      any
    >({
      query: (body) => ({
        url: '/identity/students',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Identity'],
    }),
    updateStudent: builder.mutation<
      { success: boolean; message: string; student: any },
      { id: string } & any
    >({
      query: ({ id, ...body }) => ({
        url: `/identity/students/${id}`,
        method: 'PUT',
        body: body.data !== undefined ? body.data : body,
      }),
      invalidatesTags: ['Identity'],
    }),
    deleteStudent: builder.mutation<
      { success: boolean; message: string },
      string
    >({
      query: (id) => ({
        url: `/identity/students/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Identity'],
    }),
    bulkUpsertStudents: builder.mutation<
      {
        success: boolean;
        message: string;
        total: number;
        updatedCount: number;
        createdCount: number;
        errors?: string[];
      },
      { deptCode?: string; departmentId?: string; students: any[] }
    >({
      query: (body) => ({
        url: '/identity/students/bulk',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Identity'],
    }),
  }),
});

export const {
  useLoginMutation,
  useStudentFirstLoginMutation,
  useSwitchStudentBatchMutation,
  useGetExpiredStudentsQuery,
  useDeleteOrArchiveStudentMutation,
  useChangePasswordMutation,
  useCreateTeacherMutation,
  useUpdateTeacherMutation,
  useDeleteTeacherMutation,
  useToggleTeacherStatusMutation,
  useGetMyTeacherProfileQuery,
  useGetTeachersQuery,
  useGetStudentsQuery,
  useCreateStudentMutation,
  useUpdateStudentMutation,
  useDeleteStudentMutation,
  useBulkUpsertStudentsMutation,
} = identityApi;

export const useVerifyFirstLoginMutation = identityApi.useStudentFirstLoginMutation;
export const useUpdateProfileMutation = identityApi.useSwitchStudentBatchMutation;
