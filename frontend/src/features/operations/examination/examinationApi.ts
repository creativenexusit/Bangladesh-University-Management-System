import { apiSlice } from '../../api/apiSlice';

export const examinationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    evaluateAdmitCard: builder.mutation({
      query: (data) => ({
        url: '/examination/admit-card/evaluate',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Examination'],
    }),
    getStudentAdmitCard: builder.query({
      query: (studentProfileId: string) => `/examination/admit-card/student/${studentProfileId}`,
      providesTags: ['Examination'],
    }),
    coordinatorOverride: builder.mutation({
      query: ({ admitCardId, ...body }) => ({
        url: `/examination/admit-card/${admitCardId}/override`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Examination'],
    }),
    closeSemesterAndPurge: builder.mutation({
      query: (data) => ({
        url: '/examination/close-semester-purge',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [
        'Examination',
        'Routine',
        'Attendance',
        'Academics',
        'Infrastructure',
        'Identity',
      ],
    }),
    getStudentTranscript: builder.query({
      query: (studentProfileId: string) => `/examination/transcript/${studentProfileId}`,
      providesTags: ['Examination'],
    }),
  }),
});

export const {
  useEvaluateAdmitCardMutation,
  useGetStudentAdmitCardQuery,
  useCoordinatorOverrideMutation,
  useCloseSemesterAndPurgeMutation,
  useGetStudentTranscriptQuery,
} = examinationApi;

export const useArchiveSemesterMutation = examinationApi.useCloseSemesterAndPurgeMutation;
