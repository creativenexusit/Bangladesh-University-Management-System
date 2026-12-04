import { apiSlice } from '../api/apiSlice';

export type CampusPostType = 'JOB' | 'HOSTEL';

export interface CampusPostItem {
  _id: string;
  type: CampusPostType;
  title: string;
  description: string;
  locationOrOrg: string;
  compensationOrRent?: string;
  contactInfo: string;
  tags: string[];
  authorId: string;
  authorName: string;
  authorRole: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCampusPostPayload {
  type: CampusPostType;
  title: string;
  description: string;
  locationOrOrg: string;
  compensationOrRent?: string;
  contactInfo: string;
  tags?: string[];
}

export interface CampusClubItem {
  _id: string;
  deptCode: string;
  name: string;
  description?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  websiteUrl?: string;
  contact1?: { name?: string; phone?: string };
  contact2?: { name?: string; phone?: string };
  createdAt?: string;
}

export interface UpsertCampusClubPayload {
  id?: string;
  deptCode: string;
  name: string;
  description?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  websiteUrl?: string;
  contact1?: { name?: string; phone?: string };
  contact2?: { name?: string; phone?: string };
}

export const campusApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCampusPosts: builder.query<
      { success: boolean; posts: CampusPostItem[] },
      { type?: CampusPostType; search?: string } | void
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params?.type) searchParams.set('type', params.type);
        if (params?.search) searchParams.set('search', params.search);
        const qs = searchParams.toString();
        return `/campus/posts${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['Campus'],
    }),

    getMyCampusPosts: builder.query<{ success: boolean; posts: CampusPostItem[] }, void>({
      query: () => '/campus/posts/mine',
      providesTags: ['Campus'],
    }),

    createCampusPost: builder.mutation<
      { success: boolean; message: string; post: CampusPostItem },
      CreateCampusPostPayload
    >({
      query: (body) => ({
        url: '/campus/posts',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Campus'],
    }),

    deleteCampusPost: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/campus/posts/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Campus'],
    }),

    getCampusClubs: builder.query<
      { success: boolean; clubs: CampusClubItem[] },
      { deptCode?: string; search?: string } | void
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params?.deptCode) searchParams.set('deptCode', params.deptCode);
        if (params?.search) searchParams.set('search', params.search);
        const qs = searchParams.toString();
        return `/campus/clubs${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['Campus'],
    }),

    upsertCampusClub: builder.mutation<
      { success: boolean; club: CampusClubItem },
      UpsertCampusClubPayload
    >({
      query: (body) => ({
        url: '/campus/clubs',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Campus'],
    }),

    deleteCampusClub: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/campus/clubs/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Campus'],
    }),
  }),
});

export const {
  useGetCampusPostsQuery,
  useGetMyCampusPostsQuery,
  useCreateCampusPostMutation,
  useDeleteCampusPostMutation,
  useGetCampusClubsQuery,
  useUpsertCampusClubMutation,
  useDeleteCampusClubMutation,
} = campusApi;
