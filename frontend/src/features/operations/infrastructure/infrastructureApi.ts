import { apiSlice } from '../../api/apiSlice';

export const infrastructureApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDepartments: builder.query({
      query: () => '/infrastructure/departments',
      providesTags: ['Infrastructure'],
    }),
    createDepartment: builder.mutation({
      query: (data) => ({
        url: '/infrastructure/departments',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    getCurriculum: builder.query({
      query: (departmentId: string) => `/infrastructure/curriculum/${departmentId}`,
      providesTags: ['Infrastructure'],
    }),
    updateCurriculum: builder.mutation({
      query: ({ departmentId, ...body }) => ({
        url: `/infrastructure/curriculum/${departmentId}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    getRooms: builder.query({
      query: () => '/infrastructure/rooms',
      providesTags: ['Infrastructure'],
    }),
    getEmptyRooms: builder.query({
      query: ({ dayOfWeek, timeSlot }) =>
        `/infrastructure/rooms/empty?dayOfWeek=${dayOfWeek}&timeSlot=${timeSlot}`,
      providesTags: ['Infrastructure', 'Routine'],
    }),
    getBatchesByDept: builder.query({
      query: (departmentId: string) => `/infrastructure/batches/dept/${departmentId}`,
      providesTags: ['Infrastructure'],
    }),
    getCoursesByDept: builder.query({
      query: (departmentId: string) => `/infrastructure/courses/dept/${departmentId}`,
      providesTags: ['Infrastructure'],
    }),
  }),
});

export const {
  useGetDepartmentsQuery,
  useCreateDepartmentMutation,
  useGetCurriculumQuery,
  useUpdateCurriculumMutation,
  useGetRoomsQuery,
  useGetEmptyRoomsQuery,
  useGetBatchesByDeptQuery,
  useGetCoursesByDeptQuery,
} = infrastructureApi;

export const useCreateCurriculumMutation = infrastructureApi.useUpdateCurriculumMutation;
