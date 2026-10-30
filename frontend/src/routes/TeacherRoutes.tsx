import React from 'react';
import { Route } from 'react-router-dom';
import { CampusDashboardView } from '../components/campus/CampusDashboardView';
import { CoursePageView } from '../components/campus/views/CoursePageView';
import { TeacherLayout } from '../pages/teacher/TeacherLayout';
import { TeacherDashboardPage } from '../pages/teacher/TeacherDashboardPage';
import { TeacherRoutinePage } from '../pages/teacher/TeacherRoutinePage';
import { TeacherAttendancePage } from '../pages/teacher/TeacherAttendancePage';
import { TeacherCurriculumPage } from '../pages/teacher/TeacherCurriculumPage';
import { TeacherProfilePage } from '../pages/teacher/TeacherProfilePage';
import { TeacherCoursesPage } from '../pages/teacher/TeacherCoursesPage';
import { TeacherCourseBatchPage } from '../pages/teacher/TeacherCourseBatchPage';
import { TeacherExamRoutinePage } from '../pages/teacher/TeacherExamRoutinePage';
import { TeacherFacultyPage } from '../pages/teacher/TeacherFacultyPage';
import { TeacherHomeDispatcher } from '../pages/teacher/TeacherHomeDispatcher';

export const TeacherRoutes = (
  <React.Fragment key="teacher-routes">
    {/* Teacher Adaptive Home (Dashboard Mode or App Mode Switcher) */}
    <Route path="/teacher" element={<TeacherHomeDispatcher />} />
    <Route path="/teacher/app" element={<CampusDashboardView initialRole="teacher" />} />

    {/* Dedicated Desktop Dashboard Routes (Sidebar + Header Layout) */}
    <Route
      path="/teacher/dashboard"
      element={
        <TeacherLayout>
          <TeacherDashboardPage />
        </TeacherLayout>
      }
    />
    <Route
      path="/teacher/portal"
      element={
        <TeacherLayout>
          <TeacherDashboardPage />
        </TeacherLayout>
      }
    />

    {/* Attendance, Marks Entry & Sheet */}
    <Route path="/teacher/attendance" element={<TeacherAttendancePage />} />

    {/* Class Routine */}
    <Route path="/teacher/routine" element={<TeacherRoutinePage />} />

    {/* Exam Routine & Invigilation Duties */}
    <Route path="/teacher/exam-routine" element={<TeacherExamRoutinePage />} />

    {/* Faculty Directory */}
    <Route path="/teacher/faculty" element={<TeacherFacultyPage />} />

    {/* Course Syllabus & Curriculum */}
    <Route path="/teacher/curriculum" element={<TeacherCurriculumPage />} />

    {/* Faculty Profile */}
    <Route path="/teacher/profile" element={<TeacherProfilePage />} />

    {/* Course Management & Continuous Assessment Views */}
    <Route
      path="/teacher/courses"
      element={<TeacherCoursesPage />}
    />
    <Route
      path="/teacher/courses/student/:studentId"
      element={<TeacherCourseBatchPage />}
    />
    <Route
      path="/teacher/courses/:courseCode/:batch/:section/student/:studentId"
      element={<TeacherCourseBatchPage />}
    />
    <Route
      path="/teacher/courses/:courseCode/:batch/:section/sheet"
      element={<TeacherCourseBatchPage />}
    />
    <Route
      path="/teacher/courses/:courseCode/:batch/:section/attendance"
      element={<TeacherCourseBatchPage />}
    />
    <Route
      path="/teacher/courses/:courseCode/:batch/:section"
      element={<TeacherCourseBatchPage />}
    />
    <Route
      path="/teacher/courses/*"
      element={<TeacherCourseBatchPage />}
    />
  </React.Fragment>
);

export default TeacherRoutes;






