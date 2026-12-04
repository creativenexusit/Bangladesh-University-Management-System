import { CoursesMobileRoute, ActivitiesResponsiveRedirect } from './CoursesResponsiveWrapper';
﻿import React from 'react';
import { Route, Navigate } from 'react-router-dom';
import {
  CampusDashboardView,
  CampusSubpageWrapper,
  RoutinePageView,
  BusSchedulePageView,
  BusLiveMapPageView,
  CoursePageView,
  ActivitiesPageView,
  CourseActivityDetailPageView,
  NoticePageView,
  PhoneDirectoryPageView,
  ProfilePageView,
  SearchPageView,
  CampusLifePageView,
  OnlinePortalPageView,
  DepartmentDirectoryPageView,
  DepartmentDetailPageView,
  AdministrationPageView,
  FacilityComingSoonPageView,
  BloodDonorsPageView,
  FacultyPageView,
  ExamRoutinePageView,
} from '../pages/general';
import { PublicTeacherProfilePage } from '../pages/teacher/PublicTeacherProfilePage';
import { PublicStudentProfilePage } from '../pages/student/PublicStudentProfilePage';
import { ExamRoutineContainer } from '../pages/examination/general/ExamRoutineContainer';
import { JobsHostelBoardPageView } from '../components/campus/views/JobsHostelBoardPageView';
import { UnifiedClubsPageView } from '../components/campus/views/UnifiedClubsPageView';
import { AboutFounderPageView } from '../components/campus/views/AboutFounderPageView';

export const GeneralRoutes = (
  <React.Fragment key="general-routes">
    {/* 1. Primary Public Dashboards */}
    <Route path="/" element={<CampusDashboardView initialRole="student" />} />
    <Route path="/app" element={<CampusDashboardView initialRole="student" />} />

    {/* 2. Routine & Schedule Views */}
    <Route
      path="/routine"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <RoutinePageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/routine/:deptCode"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <RoutinePageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/routine/:deptCode/:batch"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <RoutinePageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/routine/:deptCode/:batch/:section"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <RoutinePageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/routine/*"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <RoutinePageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/faculty"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <FacultyPageView />
        </CampusSubpageWrapper>
      }
    />

    {/* 2.5 Exam Routine Public Views (/exam and /exam-routine) */}
    <Route
      path="/exam"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <ExamRoutineContainer />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/exam/:deptCode"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <ExamRoutineContainer />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/exam/:deptCode/:batch"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <ExamRoutineContainer />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/exam/:deptCode/:batch/:section"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <ExamRoutineContainer />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/exam-routine"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <ExamRoutineContainer />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/exam-routine/:deptCode"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <ExamRoutineContainer />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/exam-routine/:deptCode/:batch"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <ExamRoutineContainer />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/exam-routine/:deptCode/:batch/:section"
      element={
        <CampusSubpageWrapper activeTab="routine">
          <ExamRoutineContainer />
        </CampusSubpageWrapper>
      }
    />

    {/* 3. Transport & Bus Live Map */}
    <Route path="/bus/map/:busId" element={<BusLiveMapPageView />} />
    <Route path="/bus/map" element={<BusLiveMapPageView />} />
    <Route path="/bus-map/:busId" element={<BusLiveMapPageView />} />
    <Route path="/bus-map" element={<BusLiveMapPageView />} />
    <Route
      path="/bus"
      element={
        <CampusSubpageWrapper activeTab="home">
          <BusSchedulePageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/bus/*"
      element={
        <CampusSubpageWrapper activeTab="home">
          <BusSchedulePageView />
        </CampusSubpageWrapper>
      }
    />

    {/* 4. Courses & Academic Activities */}
    <Route
      path="/courses"
      element={<CoursesMobileRoute />}
    />
    <Route
      path="/courses/:dept/:subjectName"
      element={<CoursesMobileRoute />}
    />
    <Route
      path="/courses/:courseCode"
      element={<CoursesMobileRoute />}
    />
    <Route
      path="/course"
      element={<ActivitiesResponsiveRedirect />}
    />
    <Route
      path="/activities"
      element={<ActivitiesResponsiveRedirect />}
    />
    <Route path="/activity" element={<ActivitiesResponsiveRedirect />} />
    <Route
      path="/activities/:courseId"
      element={<ActivitiesResponsiveRedirect />}
    />

    {/* 5. Campus Notices */}
    <Route
      path="/notices"
      element={
        <CampusSubpageWrapper activeTab="notice">
          <NoticePageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/notice"
      element={
        <CampusSubpageWrapper activeTab="notice">
          <NoticePageView />
        </CampusSubpageWrapper>
      }
    />

    {/* 6. Online Portal & Information */}
    <Route
      path="/online-portal"
      element={
        <CampusSubpageWrapper activeTab="home">
          <OnlinePortalPageView />
        </CampusSubpageWrapper>
      }
    />

    {/* 7. Departments Directory & Detailed Views */}
    <Route
      path="/dept"
      element={
        <CampusSubpageWrapper activeTab="home">
          <DepartmentDirectoryPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route path="/department" element={<Navigate to="/dept" replace />} />
    <Route path="/departments" element={<Navigate to="/dept" replace />} />
    <Route
      path="/dept/:deptCode"
      element={
        <CampusSubpageWrapper activeTab="home">
          <DepartmentDetailPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/dept/:deptCode/:tab"
      element={
        <CampusSubpageWrapper activeTab="home">
          <DepartmentDetailPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/department/:deptCode"
      element={
        <CampusSubpageWrapper activeTab="home">
          <DepartmentDetailPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/department/:deptCode/:tab"
      element={
        <CampusSubpageWrapper activeTab="home">
          <DepartmentDetailPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/departments/:deptCode"
      element={
        <CampusSubpageWrapper activeTab="home">
          <DepartmentDetailPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/departments/:deptCode/:tab"
      element={
        <CampusSubpageWrapper activeTab="home">
          <DepartmentDetailPageView />
        </CampusSubpageWrapper>
      }
    />

    {/* 8. University Administration & Documents */}
    <Route path="/adminstration" element={<Navigate to="/administration" replace />} />
    <Route path="/adminstration/*" element={<Navigate to="/administration" replace />} />
    <Route
      path="/administration"
      element={
        <CampusSubpageWrapper activeTab="home">
          <AdministrationPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/administration/:tab"
      element={
        <CampusSubpageWrapper activeTab="home">
          <AdministrationPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/administration/documents/:docId"
      element={
        <CampusSubpageWrapper activeTab="home">
          <AdministrationPageView />
        </CampusSubpageWrapper>
      }
    />

    {/* 9. Phone Directory */}
    <Route
      path="/directory"
      element={
        <CampusSubpageWrapper activeTab="number">
          <PhoneDirectoryPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/number"
      element={
        <CampusSubpageWrapper activeTab="number">
          <PhoneDirectoryPageView />
        </CampusSubpageWrapper>
      }
    />

    {/* 10. Student & Campus Profile */}
    <Route
      path="/profile"
      element={
        <CampusSubpageWrapper activeTab="profile">
          <ProfilePageView />
        </CampusSubpageWrapper>
      }
    />

    {/* 11. Search & Campus Life */}
    <Route
      path="/search"
      element={
        <CampusSubpageWrapper>
          <SearchPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/campus-life"
      element={
        <CampusSubpageWrapper>
          <CampusLifePageView />
        </CampusSubpageWrapper>
      }
    />

    {/* 12. Campus Facilities (Library, Security, Canteen) */}
    <Route
      path="/library"
      element={
        <CampusSubpageWrapper activeTab="home">
          <FacilityComingSoonPageView facilityId="library" />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/security"
      element={
        <CampusSubpageWrapper activeTab="home">
          <FacilityComingSoonPageView facilityId="security" />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/canteen"
      element={
        <CampusSubpageWrapper activeTab="home">
          <FacilityComingSoonPageView facilityId="canteen" />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/blood"
      element={
        <CampusSubpageWrapper activeTab="home">
          <BloodDonorsPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/blood-club"
      element={
        <CampusSubpageWrapper activeTab="home">
          <BloodDonorsPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/sports"
      element={
        <CampusSubpageWrapper activeTab="home">
          <FacilityComingSoonPageView facilityId="sports" />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/sports-club"
      element={
        <CampusSubpageWrapper activeTab="home">
          <FacilityComingSoonPageView facilityId="sports" />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/debate"
      element={
        <CampusSubpageWrapper activeTab="home">
          <FacilityComingSoonPageView facilityId="debate" />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/debate-club"
      element={
        <CampusSubpageWrapper activeTab="home">
          <FacilityComingSoonPageView facilityId="debate" />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/facility/:facilityId"
      element={
        <CampusSubpageWrapper activeTab="home">
          <FacilityComingSoonPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/facilities/:facilityId"
      element={
        <CampusSubpageWrapper activeTab="home">
          <FacilityComingSoonPageView />
        </CampusSubpageWrapper>
      }
    />

    <Route
      path="/clubs"
      element={
        <CampusSubpageWrapper activeTab="home">
          <UnifiedClubsPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route path="/club" element={<Navigate to="/clubs" replace />} />
    <Route
      path="/jobs"
      element={
        <CampusSubpageWrapper activeTab="home">
          <JobsHostelBoardPageView type="JOB" />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/hostel"
      element={
        <CampusSubpageWrapper activeTab="home">
          <JobsHostelBoardPageView type="HOSTEL" />
        </CampusSubpageWrapper>
      }
    />
    <Route path="/hostal" element={<Navigate to="/hostel" replace />} />
    <Route
      path="/about"
      element={
        <CampusSubpageWrapper activeTab="home">
          <AboutFounderPageView />
        </CampusSubpageWrapper>
      }
    />
    <Route
      path="/alumni"
      element={
        <CampusSubpageWrapper activeTab="home">
          <FacilityComingSoonPageView facilityId="alumni" />
        </CampusSubpageWrapper>
      }
    />

    {/* Public SEO-Friendly Student Profiles (e.g. /cse/65/b/rahim-ahmed) */}
    <Route
      path="/:deptCode/:batch/:section/:studentSlug"
      element={<PublicStudentProfilePage />}
    />

    {/* Public SEO-Friendly Teacher Profiles (e.g. /cse/rafiqul-islam/associate-professor) */}
    <Route
      path="/:deptCode/:teacherSlug/:designationSlug"
      element={<PublicTeacherProfilePage />}
    />
    <Route
      path="/:deptCode/:teacherSlug"
      element={<PublicTeacherProfilePage />}
    />
  </React.Fragment>
);

export default GeneralRoutes;
