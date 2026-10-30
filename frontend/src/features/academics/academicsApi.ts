/**
 * academicsApi.ts
 * RTK Query endpoints for: CourseAssignment, CourseRegistration
 */
import { apiSlice } from '../api/apiSlice';

// ─── Types ─────────────────────────────────────────────────────────────────────
export interface CourseAssignment {
  _id: string;
  departmentId: string;
  courseId: { _id: string; code: string; title: string; credits: number; type: string };
  teacherId: { _id: string; userId: { name: string; email: string }; designation: string; initials?: string };
  batchId: { _id: string; batchName: string; batchCode: string; currentSemester: number };
  section: string;
  semesterNumber: number;
  academicYear: string;
  autoEnrolledCount?: number;
}

export interface CourseRegistration {
  _id: string;
  registrationId?: string;
  courseAssignmentId: string;
  studentId: string | { _id: string; studentId: string; userId: { name: string; email?: string } };
  studentProfileId?: string;
  name?: string;
  email?: string;
  currentSection?: string;
  originalBatch?: string;
  registrationType: 'REGULAR' | 'RETAKE' | 'RECOURSE' | 'IMPROVEMENT';
  status: 'APPROVED' | 'DROPPED';
}

export interface AssignCoursePayload {
  departmentId: string;
  courseId: string;
  teacherId: string;
  batchId: string;
  section: string;
  semesterNumber: number;
  academicYear?: string;
}

export interface AddStudentToCoursePayload {
  courseAssignmentId?: string;
  studentIdRoll?: string;
  studentRoll?: string;
  roll?: string;
  registrationType?: 'REGULAR' | 'RETAKE' | 'RECOURSE' | 'IMPROVEMENT';
  courseCode?: string;
  batch?: string;
  section?: string;
  deptCode?: string;
  teacherId?: string;
}

export interface EnrolledCourseItem {
  registrationId: string;
  registrationType: 'REGULAR' | 'RETAKE' | 'RECOURSE' | 'IMPROVEMENT';
  status: string;
  enrolledAt: string;
  courseAssignmentId: string;
  courseCode: string;
  courseTitle: string;
  credits: number;
  courseType: string;
  batchNumber: string;
  batchName: string;
  section: string;
  academicYear: string;
  departmentCode: string;
  teacherName: string;
  teacherEmail: string;
  teacherInitials: string;
}

// ─── API Slice ─────────────────────────────────────────────────────────────────
export const academicsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Assign (or update) a course to a teacher for a batch+section
    assignCourse: builder.mutation<
      { assignment: CourseAssignment; autoEnrolledCount: number },
      AssignCoursePayload
    >({
      query: (body) => ({ url: '/academics/assign', method: 'POST', body }),
      invalidatesTags: ['Academics'],
    }),

    // Get all assignments for a department
    getAssignmentsByDept: builder.query<{ assignments: CourseAssignment[] }, string>({
      query: (departmentId) => `/academics/assignments/dept/${departmentId}`,
      providesTags: ['Academics'],
      transformResponse: (response: any) => ({
        assignments: response.assignments ?? response,
      }),
    }),

    // Get assignments for a specific teacher
    getAssignmentsByTeacher: builder.query<{ assignments: CourseAssignment[] }, string>({
      query: (teacherProfileId) => `/academics/assignments/teacher/${teacherProfileId}`,
      providesTags: ['Academics'],
      transformResponse: (response: any) => ({
        assignments: response.assignments ?? response,
      }),
    }),

    // Get registered students for a course assignment or query parameters
    getRegistrations: builder.query<
      { count: number; students: CourseRegistration[] },
      string | { courseAssignmentId?: string; courseCode?: string; batch?: string; section?: string; deptCode?: string }
    >({
      query: (arg) => {
        if (typeof arg === 'string') {
          return `/academics/registrations/${arg}`;
        }
        const { courseAssignmentId, ...rest } = arg;
        const params = new URLSearchParams();
        if (rest.courseCode) params.append('courseCode', rest.courseCode);
        if (rest.batch) params.append('batch', rest.batch);
        if (rest.section) params.append('section', rest.section);
        if (rest.deptCode) params.append('deptCode', rest.deptCode);
        const qs = params.toString();
        return `/academics/registrations/${courseAssignmentId || 'by-params'}${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['Academics'],
      transformResponse: (response: any) => ({
        count: response.count ?? (response.students || response.registrations || []).length,
        students: response.students ?? response.registrations ?? (Array.isArray(response) ? response : []),
      }),
    }),

    // Manually add a student (Retake, Recourse, Regular) to a course
    addStudentByRoll: builder.mutation<
      { success: boolean; message: string; registration: any },
      AddStudentToCoursePayload
    >({
      query: (body) => ({
        url: '/academics/registrations/add-by-roll',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Academics'],
    }),

    // Drop/Remove a student from a course
    dropStudent: builder.mutation<{ success: boolean; message: string; dropped: any }, string>({
      query: (registrationId) => ({
        url: `/academics/registrations/drop/${registrationId}`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Academics'],
    }),

    // Get logged-in student's enrolled courses (including Retake, Recourse)
    getMyEnrolledCourses: builder.query<{ courses: EnrolledCourseItem[] }, void>({
      query: () => '/academics/my-courses',
      providesTags: ['Academics'],
      transformResponse: (response: any) => ({
        courses: response.courses ?? [],
      }),
    }),

    // Get enrolled courses for any student by Roll or Profile ID
    getStudentCourses: builder.query<{ courses: EnrolledCourseItem[] }, string>({
      query: (identifier) => `/academics/student-courses/${identifier}`,
      providesTags: ['Academics'],
      transformResponse: (response: any) => ({
        courses: response.courses ?? [],
      }),
    }),

    // Delete all course registrations, assignments, attendance, and assessments
    deleteAllAssignments: builder.mutation<{ success: boolean; message: string }, { departmentId?: string } | void>({
      query: (body) => ({
        url: '/academics/assignments/delete-all',
        method: 'DELETE',
        body: body || {},
      }),
      invalidatesTags: ['Academics'],
    }),

    // Delete a single course assignment and its registrations, attendance, and assessments
    deleteAssignment: builder.mutation<
      { success: boolean; message: string },
      { id: string; deptCode?: string; batchNumber?: string; section?: string; courseCode?: string } | string
    >({
      query: (arg) => {
        if (typeof arg === 'string') {
          return {
            url: `/academics/assignments/${arg}`,
            method: 'DELETE',
          };
        }
        const params = new URLSearchParams();
        if (arg.deptCode) params.set('deptCode', arg.deptCode);
        if (arg.batchNumber) params.set('batchNumber', arg.batchNumber);
        if (arg.section) params.set('section', arg.section);
        if (arg.courseCode) params.set('courseCode', arg.courseCode);
        const qs = params.toString();
        return {
          url: `/academics/assignments/${arg.id}${qs ? `?${qs}` : ''}`,
          method: 'DELETE',
        };
      },
      invalidatesTags: ['Academics'],
    }),

    // Delete all course assignments for a specific batch and section
    deleteBatchAssignments: builder.mutation<
      { success: boolean; message: string },
      { batchNumber: string; section: string; deptCode?: string }
    >({
      query: ({ batchNumber, section, deptCode }) => ({
        url: `/academics/assignments/batch/${batchNumber}/${section}${deptCode ? `?deptCode=${deptCode}` : ''}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Academics'],
    }),
  }),
});

export const {
  useAssignCourseMutation,
  useGetAssignmentsByDeptQuery,
  useGetAssignmentsByTeacherQuery,
  useGetRegistrationsQuery,
  useAddStudentByRollMutation,
  useDropStudentMutation,
  useGetMyEnrolledCoursesQuery,
  useGetStudentCoursesQuery,
  useDeleteAllAssignmentsMutation,
  useDeleteAssignmentMutation,
  useDeleteBatchAssignmentsMutation,
} = academicsApi;
