 import React from 'react';
import { Route, Navigate } from 'react-router-dom';
import { DepartmentLayout } from '../pages/department/DepartmentLayout';
import { DepartmentDashboardPage } from '../pages/department/DepartmentDashboardPage';
import { DepartmentFacultyPage } from '../pages/department/DepartmentFacultyPage';
import { DepartmentRoomsPage } from '../pages/department/DepartmentRoomsPage';
import { DepartmentRosterPage } from '../pages/department/DepartmentRosterPage';
import { DepartmentCurriculumPage } from '../pages/department/DepartmentCurriculumPage';
import { DepartmentClearancePage } from '../pages/department/DepartmentClearancePage';
import { DepartmentBatchesPage } from '../pages/department/DepartmentBatchesPage';
import { DepartmentCoursesPage } from '../pages/department/DepartmentCoursesPage';
import { DepartmentRegistrationPage } from '../pages/department/DepartmentRegistrationPage';
import CentralAdminClassRoutinePage from '../pages/central-admin/CentralAdminClassRoutinePage';
import CentralAdminExamRoutinePage from '../pages/central-admin/CentralAdminExamRoutinePage';
import { DepartmentDetailsManagementPage } from '../pages/department/details';

export const DepartmentRoutes = (
  <React.Fragment key="department-routes">
    {/* Dept Head & Coordinator Dashboard Routes (Sidebar + Header Layout) */}
    <Route path="/coordinator" element={<Navigate to="/deptment/cse" replace />} />
    <Route path="/coordinator/*" element={<Navigate to="/deptment/cse" replace />} />
    <Route path="/deptment" element={<Navigate to="/deptment/cse" replace />} />
    <Route path="/deptment/" element={<Navigate to="/deptment/cse" replace />} />
    <Route path="/dept-head" element={<Navigate to="/deptment/cse" replace />} />
    <Route path="/dept_head" element={<Navigate to="/deptment/cse" replace />} />
    <Route path="/department-head" element={<Navigate to="/deptment/cse" replace />} />

    {/* Detailed Academic & Department Management Subroutes with Sidebar + Header */}
    <Route path="/dept-head/:deptmentshort" element={<DepartmentLayout />}>
      <Route index element={<DepartmentDashboardPage />} />
      <Route path="details" element={<DepartmentDetailsManagementPage />} />
      <Route path="details/:tab" element={<DepartmentDetailsManagementPage />} />
      <Route path="clubs" element={<DepartmentDetailsManagementPage />} />
      <Route path="offices" element={<DepartmentDetailsManagementPage />} />
      <Route path="batches" element={<DepartmentBatchesPage />} />
      <Route path="courses" element={<DepartmentCoursesPage />} />
      <Route path="curriculum" element={<DepartmentCurriculumPage />} />
      <Route path="roster" element={<DepartmentRosterPage />} />
      <Route path="students" element={<DepartmentRosterPage />} />
      <Route path="class-routine" element={<CentralAdminClassRoutinePage />} />
      <Route path="exam-routine" element={<CentralAdminExamRoutinePage />} />
      <Route path="faculty" element={<DepartmentFacultyPage />} />
      <Route path="teachers" element={<DepartmentFacultyPage />} />
      <Route path="course-registration" element={<DepartmentRegistrationPage />} />
      <Route path="registration" element={<DepartmentRegistrationPage />} />
      <Route path="rooms" element={<DepartmentRoomsPage />} />
      <Route path="labs" element={<DepartmentRoomsPage />} />
      <Route path="clearance" element={<DepartmentClearancePage />} />
    </Route>
    <Route path="/deptment/:deptmentshort" element={<DepartmentLayout />}>
      <Route index element={<DepartmentDashboardPage />} />
      <Route path="details" element={<DepartmentDetailsManagementPage />} />
      <Route path="details/:tab" element={<DepartmentDetailsManagementPage />} />
      <Route path="clubs" element={<DepartmentDetailsManagementPage />} />
      <Route path="offices" element={<DepartmentDetailsManagementPage />} />
      <Route path="batches" element={<DepartmentBatchesPage />} />
      <Route path="courses" element={<DepartmentCoursesPage />} />
      <Route path="curriculum" element={<DepartmentCurriculumPage />} />
      <Route path="roster" element={<DepartmentRosterPage />} />
      <Route path="class-routine" element={<CentralAdminClassRoutinePage />} />
      <Route path="exam-routine" element={<CentralAdminExamRoutinePage />} />
      <Route path="students" element={<DepartmentRosterPage />} />
      <Route path="faculty" element={<DepartmentFacultyPage />} />
      <Route path="teachers" element={<DepartmentFacultyPage />} />
      <Route path="course-registration" element={<DepartmentRegistrationPage />} />
      <Route path="registration" element={<DepartmentRegistrationPage />} />
      <Route path="rooms" element={<DepartmentRoomsPage />} />
      <Route path="labs" element={<DepartmentRoomsPage />} />
      <Route path="clearance" element={<DepartmentClearancePage />} />
    </Route>
  </React.Fragment>
);

export default DepartmentRoutes;
