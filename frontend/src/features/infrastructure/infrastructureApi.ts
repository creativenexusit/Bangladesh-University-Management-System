/**
 * infrastructureApi.ts
 * RTK Query endpoints for: Departments, Batches, Courses, Curriculum, Rooms, Semester Config
 */
import { apiSlice } from '../api/apiSlice';

// ─── Types ─────────────────────────────────────────────────────────────────────
export interface Department {
  _id: string;
  name: string;
  shortCode: string;
  code?: string;
  description?: string;
  officeRoom?: string;
  officeLocation?: string;
  headName?: string;
  headContact?: string;
  email?: string;
  headEmail?: string;
  building?: string;
  status?: 'Active' | 'Accredited' | 'Under Review';
  studentsCount?: number;
  facultyCount?: number;
  roomsCount?: number;
  batchesCount?: number;
  systemType?: 'BI_SEMESTER' | 'TRI_SEMESTER';
  createdAt?: string;
  updatedAt?: string;
}

export type BatchStatus = 'ACTIVE' | 'INACTIVE' | 'GRADUATED';

export interface Batch {
  _id: string;
  departmentId: string | { _id: string; name: string; shortCode: string };
  batchName: string;
  batchCode: string;
  sections: string[];
  currentSemester: number;
  status: BatchStatus;
  studentCount?: number;
}

export interface Course {
  _id: string;
  departmentId: string;
  code: string;
  title: string;
  credits: number;
  type: 'THEORY' | 'LAB' | 'PROJECT' | string;
  semester?: string;
  termCode?: string;
  status?: string;
}

export interface CurriculumCourse {
  _id?: string;
  code: string;
  title: string;
  credit: number;
  type: 'THEORY' | 'LAB' | 'PROJECT';
  prerequisite?: string;
  syllabusOverview?: string;
}

export interface CurriculumSemester {
  year: string;
  semesterNumber: number;
  semesterTerm: string;
  semesterTitle: string;
  courses: CurriculumCourse[];
}

export interface Curriculum {
  _id: string;
  departmentId: string | { _id: string; name: string; shortCode: string };
  curriculumTitle: string;
  systemType?: string;
  totalCredits: number;
  structure: CurriculumSemester[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Room {
  _id: string;
  roomCode?: string;
  roomNumber?: string;
  title: string;
  building: string;
  buildingName?: string;
  floor: string;
  type: string;
  roomType?: string;
  department?: string;
  capacity: number;
  facilities?: string[];
  status: string;
  notes?: string;
}

export interface SemesterConfig {
  _id: string;
  departmentId: string;
  systemType: 'BI_SEMESTER' | 'TRI_SEMESTER';
  totalSemesters: number;
  currentActiveSemester: number;
  currentTerm: 'Spring' | 'Summer' | 'Fall';
  academicYear: string;
  isRegistrationOpen: boolean;
}

export interface SemesterAdvanceResult {
  batchId: string;
  batchCode: string;
  previousSemester: number;
  newSemester: number;
  updatedStudentsCount: number;
}

export interface AdministrationOffice {
  _id?: string;
  id: string;
  type: 'leadership' | 'service';
  department: string;
  name?: string;
  designation?: string;
  title?: string;
  room?: string;
  location?: string;
  phones: string[];
  email: string;
  order?: number;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface AdministrationDocument {
  _id?: string;
  id: string;
  dept: string;
  title: string;
  bnTitle?: string;
  collectionDesk: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  timeline: string;
  fee?: string;
  steps: string[];
  requiredDocs: string[];
  order?: number;
  status?: 'ACTIVE' | 'INACTIVE';
}

// ─── API Slice ─────────────────────────────────────────────────────────────────
export const infrastructureApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Departments
    getDepartments: builder.query<{ departments: Department[] }, void>({
      query: () => '/infrastructure/departments',
      providesTags: ['Infrastructure'],
    }),
    getDepartmentById: builder.query<{ department: Department }, string>({
      query: (id) => `/infrastructure/departments/${id}`,
      providesTags: ['Infrastructure'],
    }),
    createDepartment: builder.mutation<{ department: Department }, Partial<Department>>({
      query: (body) => ({ url: '/infrastructure/departments', method: 'POST', body }),
      invalidatesTags: ['Infrastructure'],
    }),
    updateDepartment: builder.mutation<
      { department: Department },
      { id: string } & Partial<Department>
    >({
      query: ({ id, ...body }) => ({
        url: `/infrastructure/departments/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    deleteDepartment: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/infrastructure/departments/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Infrastructure'],
    }),

    // Batches
    getAllBatches: builder.query<{ batches: Batch[] }, { departmentId?: string; deptCode?: string } | void>({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.departmentId) queryParams.append('departmentId', params.departmentId);
        if (params?.deptCode) queryParams.append('deptCode', params.deptCode);
        const qs = queryParams.toString();
        return `/infrastructure/batches${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['Infrastructure'],
    }),
    getBatchesByDept: builder.query<{ batches: Batch[] }, string>({
      query: (departmentId) => `/infrastructure/batches/dept/${departmentId}`,
      providesTags: ['Infrastructure'],
    }),
    createBatch: builder.mutation<{ success: boolean; message: string; batch: Batch }, any>({
      query: (body) => ({ url: '/infrastructure/batches', method: 'POST', body }),
      invalidatesTags: ['Infrastructure'],
    }),
    updateBatch: builder.mutation<
      { success: boolean; message: string; batch: Batch },
      { id: string } & any
    >({
      query: ({ id, ...body }) => ({
        url: `/infrastructure/batches/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    deleteBatch: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/infrastructure/batches/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Infrastructure'],
    }),

    // Courses
    getAllCourses: builder.query<{ courses: Course[] }, { departmentId?: string; deptCode?: string } | void>({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.departmentId) queryParams.append('departmentId', params.departmentId);
        if (params?.deptCode) queryParams.append('deptCode', params.deptCode);
        const qs = queryParams.toString();
        return `/infrastructure/courses${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['Infrastructure'],
    }),
    getCoursesByDept: builder.query<{ courses: Course[] }, string>({
      query: (departmentId) => `/infrastructure/courses/dept/${departmentId}`,
      providesTags: ['Infrastructure'],
    }),
    createCourse: builder.mutation<{ course: Course }, Partial<Course>>({
      query: (body) => ({ url: '/infrastructure/courses', method: 'POST', body }),
      invalidatesTags: ['Infrastructure'],
    }),
    updateCourse: builder.mutation<{ course: Course }, { id: string } & Partial<Course>>({
      query: ({ id, ...body }) => ({
        url: `/infrastructure/courses/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    deleteCourse: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/infrastructure/courses/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Infrastructure'],
    }),

    // Curriculum
    getCurriculum: builder.query<{ curriculum: Curriculum }, string>({
      query: (departmentId) => `/infrastructure/curriculum/${departmentId}`,
      providesTags: ['Infrastructure'],
    }),
    addCurriculumCourse: builder.mutation<
      { success: boolean; message: string; curriculum: Curriculum },
      {
        departmentId: string;
        year: string;
        termCode: string;
        courseCode: string;
        courseTitle: string;
        credits: number;
        type?: string;
      }
    >({
      query: ({ departmentId, ...body }) => ({
        url: `/infrastructure/curriculum/${departmentId}/courses`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    updateCurriculumCourse: builder.mutation<
      { success: boolean; message: string; curriculum: Curriculum },
      {
        departmentId: string;
        courseId: string;
        year?: string;
        termCode?: string;
        courseCode?: string;
        courseTitle?: string;
        credits?: number;
        type?: string;
      }
    >({
      query: ({ departmentId, courseId, ...body }) => ({
        url: `/infrastructure/curriculum/${departmentId}/courses/${courseId}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    deleteCurriculumCourse: builder.mutation<
      { success: boolean; message: string; curriculum: Curriculum },
      { departmentId: string; courseId: string }
    >({
      query: ({ departmentId, courseId }) => ({
        url: `/infrastructure/curriculum/${departmentId}/courses/${courseId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    updateCurriculum: builder.mutation<
      { curriculum: Curriculum },
      { departmentId: string; curriculumTitle: string; structure: CurriculumSemester[] }
    >({
      query: ({ departmentId, ...body }) => ({
        url: `/infrastructure/curriculum/${departmentId}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),

    // Student Semester Status by Batch
    getStudentSemesterStatus: builder.query<{ students: any[] }, string>({
      query: (batchId) => `/infrastructure/semester/students/${batchId}`,
      providesTags: ['Infrastructure'],
    }),

    // Semester Config
    getSemesterConfig: builder.query<{ config: SemesterConfig }, string>({
      query: (departmentId) => `/infrastructure/semester/config/${departmentId}`,
      providesTags: ['Infrastructure'],
    }),
    updateSemesterConfig: builder.mutation<
      { config: SemesterConfig },
      { departmentId: string } & Partial<SemesterConfig>
    >({
      query: ({ departmentId, ...body }) => ({
        url: `/infrastructure/semester/config/${departmentId}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),

    // Semester Advance (critical — updates all students in batch)
    advanceSemester: builder.mutation<
      { success: boolean; message: string; data: SemesterAdvanceResult },
      { departmentId: string; batchId: string }
    >({
      query: (body) => ({ url: '/infrastructure/semester/advance', method: 'POST', body }),
      invalidatesTags: ['Infrastructure', 'Academics'],
    }),

    // Rooms
    getRooms: builder.query<{ rooms: Room[] }, void>({
      query: () => '/infrastructure/rooms',
      providesTags: ['Infrastructure'],
    }),
    createRoom: builder.mutation<{ room: Room }, Partial<Room>>({
      query: (body) => ({ url: '/infrastructure/rooms', method: 'POST', body }),
      invalidatesTags: ['Infrastructure'],
    }),
    updateRoom: builder.mutation<{ room: Room }, { id: string } & Partial<Room>>({
      query: ({ id, ...body }) => ({
        url: `/infrastructure/rooms/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    deleteRoom: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/infrastructure/rooms/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Infrastructure'],
    }),

    // Administration Offices & Authorities
    getAdminOffices: builder.query<{ success: boolean; count: number; offices: AdministrationOffice[] }, void>({
      query: () => '/infrastructure/administration/offices',
      providesTags: ['Infrastructure'],
    }),
    createAdminOffice: builder.mutation<{ success: boolean; office: AdministrationOffice }, Partial<AdministrationOffice>>({
      query: (body) => ({
        url: '/infrastructure/administration/offices',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    updateAdminOffice: builder.mutation<
      { success: boolean; office: AdministrationOffice },
      { id: string } & Partial<AdministrationOffice>
    >({
      query: ({ id, ...body }) => ({
        url: `/infrastructure/administration/offices/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    deleteAdminOffice: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/infrastructure/administration/offices/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Infrastructure'],
    }),

    // Administration Documents & Forms
    getAdminDocs: builder.query<{ success: boolean; count: number; documents: AdministrationDocument[] }, void>({
      query: () => '/infrastructure/administration/documents',
      providesTags: ['Infrastructure'],
    }),
    createAdminDoc: builder.mutation<{ success: boolean; document: AdministrationDocument }, Partial<AdministrationDocument>>({
      query: (body) => ({
        url: '/infrastructure/administration/documents',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    updateAdminDoc: builder.mutation<
      { success: boolean; document: AdministrationDocument },
      { id: string } & Partial<AdministrationDocument>
    >({
      query: ({ id, ...body }) => ({
        url: `/infrastructure/administration/documents/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Infrastructure'],
    }),
    deleteAdminDoc: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/infrastructure/administration/documents/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Infrastructure'],
    }),
  }),
});

export const {
  useGetDepartmentsQuery,
  useGetDepartmentByIdQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
  useGetAllBatchesQuery,
  useGetBatchesByDeptQuery,
  useCreateBatchMutation,
  useUpdateBatchMutation,
  useDeleteBatchMutation,
  useGetAllCoursesQuery,
  useGetCoursesByDeptQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
  useGetCurriculumQuery,
  useAddCurriculumCourseMutation,
  useUpdateCurriculumCourseMutation,
  useDeleteCurriculumCourseMutation,
  useUpdateCurriculumMutation,
  useGetRoomsQuery,
  useCreateRoomMutation,
  useUpdateRoomMutation,
  useDeleteRoomMutation,
  useGetSemesterConfigQuery,
  useUpdateSemesterConfigMutation,
  useAdvanceSemesterMutation,
  useGetStudentSemesterStatusQuery,
  useGetAdminOfficesQuery,
  useCreateAdminOfficeMutation,
  useUpdateAdminOfficeMutation,
  useDeleteAdminOfficeMutation,
  useGetAdminDocsQuery,
  useCreateAdminDocMutation,
  useUpdateAdminDocMutation,
  useDeleteAdminDocMutation,
} = infrastructureApi;
