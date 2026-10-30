import { apiSlice } from '../../api/apiSlice';

export const academicsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    assignCourse: builder.mutation({
      query: (data) => ({
        url: '/academics/assign',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Academics'],
    }),
    getAssignmentsByDept: builder.query({
      query: (departmentId: string) => `/academics/assignments/dept/${departmentId}`,
      providesTags: ['Academics'],
    }),
    getAssignmentsByTeacher: builder.query({
      query: (teacherProfileId: string) => `/academics/assignments/teacher/${teacherProfileId}`,
      providesTags: ['Academics'],
    }),
    getStudentsInCourse: builder.query({
      query: (courseAssignmentId: string) => `/academics/registrations/${courseAssignmentId}`,
      providesTags: ['Academics'],
    }),
    addStudentByRoll: builder.mutation({
      query: (data) => ({
        url: '/academics/registrations/add-by-roll',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Academics'],
    }),
    dropStudent: builder.mutation({
      query: (registrationId: string) => ({
        url: `/academics/registrations/drop/${registrationId}`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Academics'],
    }),
  }),
});

export const {
  useAssignCourseMutation,
  useGetAssignmentsByDeptQuery,
  useGetAssignmentsByTeacherQuery,
  useGetStudentsInCourseQuery,
  useAddStudentByRollMutation,
  useDropStudentMutation,
} = academicsApi;
