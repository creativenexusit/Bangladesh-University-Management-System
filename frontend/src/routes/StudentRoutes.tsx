import React from 'react';
import { Route } from 'react-router-dom';
import { CampusDashboardView, CoursePageView, CampusSubpageWrapper } from '../pages/general';
import { StudentLayout } from '../pages/student/StudentLayout';
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage';
import { StudentRoutinePage } from '../pages/student/StudentRoutinePage';
import { StudentAttendancePage } from '../pages/student/StudentAttendancePage';
import { StudentCurriculumPage } from '../pages/student/StudentCurriculumPage';
import { StudentProfilePage } from '../pages/student/StudentProfilePage';
import { StudentFacultyPage } from '../pages/student/StudentFacultyPage';
import { StudentExamRoutinePage } from '../pages/student/StudentExamRoutinePage';
import { StudentCoursesPage } from '../pages/student/StudentCoursesPage';

export const StudentRoutes = (
  <React.Fragment key="student-routes">
    {/* Student Mobile Dashboard View */}
    <Route path="/student" element={<CampusDashboardView initialRole="student" />} />

    {/* Dedicated Student Portal Modular Pages */}
    <Route
      path="/student/portal"
      element={
        <StudentLayout>
          <StudentDashboardPage />
        </StudentLayout>
      }
    />
    <Route
      path="/student/profile"
      element={
        <StudentLayout>
          <StudentProfilePage />
        </StudentLayout>
      }
    />
    <Route
      path="/student/courses"
      element={
        <StudentLayout>
          <StudentCoursesPage />
        </StudentLayout>
      }
    />
    <Route
      path="/student/courses/:dept/:subjectName"
      element={
        <StudentLayout>
          <StudentCoursesPage />
        </StudentLayout>
      }
    />
    <Route
      path="/student/courses/:courseCode"
      element={
        <StudentLayout>
          <StudentCoursesPage />
        </StudentLayout>
      }
    />
    <Route
      path="/student/routine"
      element={
        <StudentLayout>
          <StudentRoutinePage />
        </StudentLayout>
      }
    />
    <Route
      path="/student/exam-routine"
      element={
        <StudentLayout>
          <StudentExamRoutinePage />
        </StudentLayout>
      }
    />
    <Route
      path="/student/exam"
      element={
        <StudentLayout>
          <StudentExamRoutinePage />
        </StudentLayout>
      }
    />
    <Route
      path="/student/faculty"
      element={
        <StudentLayout>
          <StudentFacultyPage />
        </StudentLayout>
      }
    />
    <Route
      path="/student/curriculum"
      element={
        <StudentLayout>
          <StudentCurriculumPage />
        </StudentLayout>
      }
    />
    <Route
      path="/student/attendance"
      element={
        <StudentLayout>
          <StudentAttendancePage />
        </StudentLayout>
      }
    />
  </React.Fragment>
);

export default StudentRoutes;
