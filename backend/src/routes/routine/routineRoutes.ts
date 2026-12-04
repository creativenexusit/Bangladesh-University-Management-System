import { Router } from 'express';
import { RoutineController } from '../../controllers/routine/routineController.js';
import { EmptyRoomController } from '../../controllers/routine/emptyRoomController.js';
import { CampusNoticeController } from '../../controllers/routine/campusNoticeController.js';
import { ExamRoutineController } from '../../controllers/routine/examRoutineController.js';
import { authenticate } from '../../middlewares/authMiddleware.js';
import { requireRoles } from '../../middlewares/roleCheck.js';

const router = Router();

// ─── Class Routine (In-App Spreadsheet) ───────────────────────────────────────
router.get('/all', RoutineController.getAllRoutines);

router.post(
  '/slot',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  RoutineController.updateRoutineSlot
);

router.delete(
  '/slot/:id',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  RoutineController.deleteRoutineSlot
);

router.get('/spreadsheet/:departmentId', RoutineController.getDepartmentSpreadsheet);
router.get('/student-schedule', RoutineController.getStudentRoutine);
router.get('/teacher-schedule/:teacherProfileId', RoutineController.getTeacherSchedule);
router.post('/upload-excel', authenticate, requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'), RoutineController.validateAndUploadExcel);

// ─── Empty Classroom Matrix & Push ───────────────────────────────────────────
router.get('/empty-rooms', EmptyRoomController.getEmptyRooms);
router.post('/push/subscribe', EmptyRoomController.subscribePush);

// ─── Campus Notices ────────────────────────────────────────────────────────────
router.get('/notices', CampusNoticeController.getNotices);
router.post('/notices', authenticate, requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'), CampusNoticeController.createNotice);

// ─── Bus Schedules ─────────────────────────────────────────────────────────────
router.get('/bus-schedules', CampusNoticeController.getBusSchedules);
router.get('/bus-schedules/:id', CampusNoticeController.getBusScheduleById);
router.post('/bus-schedules', authenticate, requireRoles('CENTRAL_ADMIN'), CampusNoticeController.createBusSchedule);
router.put('/bus-schedules/:id', authenticate, requireRoles('CENTRAL_ADMIN'), CampusNoticeController.updateBusSchedule);
router.delete('/bus-schedules/:id', authenticate, requireRoles('CENTRAL_ADMIN'), CampusNoticeController.deleteBusSchedule);

// ─── Bus Drivers ───────────────────────────────────────────────────────────────
router.get('/bus-drivers', CampusNoticeController.getBusDrivers);
router.post('/bus-drivers', authenticate, requireRoles('CENTRAL_ADMIN'), CampusNoticeController.createBusDriver);
router.put('/bus-drivers/:id', authenticate, requireRoles('CENTRAL_ADMIN'), CampusNoticeController.updateBusDriver);
router.delete('/bus-drivers/:id', authenticate, requireRoles('CENTRAL_ADMIN'), CampusNoticeController.deleteBusDriver);

// ─── Exam Routine ──────────────────────────────────────────────────────────────
// Public & Student/Teacher Queries
router.get('/exam-schedule/all', ExamRoutineController.getAllExamRoutines);
router.get('/exam-schedule/dept/:departmentId', ExamRoutineController.getDepartmentExamSchedule);
router.get('/exam-schedule/student', ExamRoutineController.getStudentExamSchedule);
router.get('/exam-schedule/teacher/:teacherProfileId', ExamRoutineController.getTeacherExamSchedule);

// Admin & Editing Operations
router.post(
  '/exam-slot',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ExamRoutineController.upsertExamSlot
);

router.delete(
  '/exam-slot/:examRoutineId',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ExamRoutineController.deleteExamSlot
);

router.post(
  '/exam-schedule/publish',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ExamRoutineController.bulkPublish
);

router.post(
  '/exam-schedule/seed-excel',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ExamRoutineController.seedExcel
);

export default router;
