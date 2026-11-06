import React from 'react';
import { Route, Navigate } from 'react-router-dom';
import { CentralAdminLayout } from '../pages/central-admin/CentralAdminLayout';
import { CentralAdminDashboardPage } from '../pages/central-admin/CentralAdminDashboardPage';
import { CentralAdminDepartmentsPage } from '../pages/central-admin/CentralAdminDepartmentsPage';
import { CentralAdminRoomsPage } from '../pages/central-admin/CentralAdminRoomsPage';
import { CentralAdminSystemPage } from '../pages/central-admin/CentralAdminSystemPage';
import { CentralAdminUsersPage } from '../pages/central-admin/CentralAdminUsersPage';
import { CentralAdminStudentsPage } from '../pages/central-admin/CentralAdminStudentsPage';
import { CentralAdminCoursesPage } from '../pages/central-admin/CentralAdminCoursesPage';
import { CentralAdminClassRoutinePage } from '../pages/central-admin/CentralAdminClassRoutinePage';
import { CentralAdminExamRoutinePage } from '../pages/central-admin/CentralAdminExamRoutinePage';
import { ExamRoutineAdminPage } from '../pages/examination/admin/ExamRoutineAdminPage';
import { CentralAdminBusSchedulePage } from '../pages/central-admin/CentralAdminBusSchedulePage';
import { CentralAdminBusScheduleFormPage } from '../pages/central-admin/CentralAdminBusScheduleFormPage';
import { CentralAdminBatchesPage } from '../pages/central-admin/CentralAdminBatchesPage';
import { DepartmentCurriculumPage } from '../pages/department/DepartmentCurriculumPage';
import { DepartmentRegistrationPage } from '../pages/department/DepartmentRegistrationPage';
import { CentralAdminAdministrationPage } from '../pages/central-admin/CentralAdminAdministrationPage';
import { CentralAdminOfficeFormPage } from '../pages/central-admin/CentralAdminOfficeFormPage';
import { CentralAdminDocFormPage } from '../pages/central-admin/CentralAdminDocFormPage';

export const AdminRoutes = (
  <React.Fragment key="admin-routes">
    {/* Admin Dashboard: Full Desktop/Management Dashboard Views */}
    <Route
      path="/admin"
      element={
        <CentralAdminLayout>
          <CentralAdminDashboardPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin-portal"
      element={
        <CentralAdminLayout>
          <CentralAdminDashboardPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/administration"
      element={
        <CentralAdminLayout>
          <CentralAdminAdministrationPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/administration/offices/new"
      element={
        <CentralAdminLayout>
          <CentralAdminOfficeFormPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/administration/offices/:id/edit"
      element={
        <CentralAdminLayout>
          <CentralAdminOfficeFormPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/administration/documents/new"
      element={
        <CentralAdminLayout>
          <CentralAdminDocFormPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/administration/documents/:id/edit"
      element={
        <CentralAdminLayout>
          <CentralAdminDocFormPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/departments"
      element={
        <CentralAdminLayout>
          <CentralAdminDepartmentsPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/batches"
      element={
        <CentralAdminLayout>
          <CentralAdminBatchesPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/rooms"
      element={
        <CentralAdminLayout>
          <CentralAdminRoomsPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/class-routines"
      element={
        <CentralAdminLayout>
          <CentralAdminClassRoutinePage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/routine"
      element={
        <CentralAdminLayout>
          <CentralAdminClassRoutinePage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/exam-routines"
      element={
        <CentralAdminLayout>
          <ExamRoutineAdminPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/bus-schedules"
      element={
        <CentralAdminLayout>
          <CentralAdminBusSchedulePage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/bus-schedules/create"
      element={
        <CentralAdminLayout>
          <CentralAdminBusScheduleFormPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/bus-schedules/:id/edit"
      element={
        <CentralAdminLayout>
          <CentralAdminBusScheduleFormPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/bus-schedules/edit/:id"
      element={
        <CentralAdminLayout>
          <CentralAdminBusScheduleFormPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/faculty"
      element={
        <CentralAdminLayout>
          <CentralAdminUsersPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/teachers"
      element={
        <CentralAdminLayout>
          <CentralAdminUsersPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/system"
      element={
        <CentralAdminLayout>
          <CentralAdminSystemPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/students"
      element={
        <CentralAdminLayout>
          <CentralAdminStudentsPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/courses"
      element={
        <CentralAdminLayout>
          <CentralAdminCoursesPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/curriculum"
      element={
        <CentralAdminLayout>
          <DepartmentCurriculumPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/course-registration"
      element={
        <CentralAdminLayout>
          <DepartmentRegistrationPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/registration"
      element={
        <CentralAdminLayout>
          <DepartmentRegistrationPage />
        </CentralAdminLayout>
      }
    />
    <Route
      path="/admin/users"
      element={
        <CentralAdminLayout>
          <CentralAdminUsersPage />
        </CentralAdminLayout>
      }
    />

    {/* Detailed Central Admin Sub-views */}
    <Route path="/admin-system" element={<CentralAdminLayout />}>
      <Route index element={<CentralAdminDashboardPage />} />
      <Route path="departments" element={<CentralAdminDepartmentsPage />} />
      <Route path="batches" element={<CentralAdminBatchesPage />} />
      <Route path="rooms" element={<CentralAdminRoomsPage />} />
      <Route path="class-routines" element={<CentralAdminClassRoutinePage />} />
      <Route path="exam-routines" element={<ExamRoutineAdminPage />} />
      <Route path="bus-schedules" element={<CentralAdminBusSchedulePage />} />
      <Route path="faculty" element={<CentralAdminUsersPage />} />
      <Route path="teachers" element={<CentralAdminUsersPage />} />
      <Route path="students" element={<CentralAdminStudentsPage />} />
      <Route path="courses" element={<CentralAdminCoursesPage />} />
      <Route path="system" element={<CentralAdminSystemPage />} />
      <Route path="users" element={<CentralAdminUsersPage />} />
    </Route>
    <Route path="/central-admin" element={<Navigate to="/admin" replace />} />
    <Route path="/central-admin/*" element={<Navigate to="/admin" replace />} />
    <Route path="/central_admin" element={<Navigate to="/admin" replace />} />
    <Route path="/centraladmin" element={<Navigate to="/admin" replace />} />
    <Route path="/super-admin" element={<Navigate to="/admin" replace />} />
    <Route path="/super_admin" element={<Navigate to="/admin" replace />} />
  </React.Fragment>
);

export default AdminRoutes;
