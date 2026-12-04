
import { Router } from 'express';
import { AttendanceController } from '../../controllers/attendance/attendanceController.js';
import { AssessmentController } from '../../controllers/attendance/assessmentController.js';
import { authenticate } from '../../middlewares/authMiddleware.js';
import { requireRoles } from '../../middlewares/roleCheck.js';

const router = Router();

// Full Course Attendance & Continuous Assessment Sheet (Cloud Database)
// Open for verified course management so teacher actions directly save to MongoDB Atlas
router.get('/course-sheet', AttendanceController.getCourseSheet);
router.post(
  '/course-sheet',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN', 'TEACHER'),
  AttendanceController.saveCourseSheet
);
router.get('/student-sheet', AttendanceController.getStudentSheet);
router.get('/student-all-courses', AttendanceController.getStudentAllCourseSheets);

// Attendance Sessions (Offline-First Ingestion)
router.post(
  '/sync-session',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN', 'TEACHER'),
  AttendanceController.syncAttendanceSession
);

router.get('/student-percentage', AttendanceController.getStudentAttendance);
router.get('/sessions/:courseAssignmentId', AttendanceController.getCourseSessions);

// Continuous Assessments & Marks
router.post(
  '/assessments',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN', 'TEACHER'),
  AssessmentController.createAssessment
);

router.post(
  '/record-marks',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN', 'TEACHER'),
  AssessmentController.recordMarks
);

router.get('/ugc-grade', AssessmentController.calculateGrade);

export default router;
