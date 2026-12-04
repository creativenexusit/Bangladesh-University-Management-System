import { Router } from 'express';
import { AdmitCardController } from '../../controllers/examination/admitCardController.js';
import { ArchiveController } from '../../controllers/examination/archiveController.js';
import { ExamRoutineController } from '../../controllers/examination/examRoutineController.js';
import { authenticate } from '../../middlewares/authMiddleware.js';
import { requireRoles } from '../../middlewares/roleCheck.js';

const router = Router();

// ── Exam Routine Endpoints ──────────────────────────────────────────────
router.get('/routine/all', ExamRoutineController.getAllExamRoutines);
router.get('/routine/dept/:departmentId', ExamRoutineController.getDepartmentExamSchedule);
router.get('/routine/student', ExamRoutineController.getStudentExamSchedule);
router.get('/routine/teacher/:teacherProfileId', ExamRoutineController.getTeacherExamSchedule);
router.post(
  '/routine/slot',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ExamRoutineController.upsertExamSlot
);
router.delete(
  '/routine/slot/:examRoutineId',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ExamRoutineController.deleteExamSlot
);
router.post(
  '/routine/publish',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ExamRoutineController.bulkPublish
);
router.post(
  '/routine/seed-excel',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ExamRoutineController.seedExcel
);

// Admit Card
router.post(
  '/admit-card/evaluate',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  AdmitCardController.evaluateAdmitCard
);

router.get('/admit-card/student/:studentProfileId', AdmitCardController.getStudentAdmitCard);

router.patch(
  '/admit-card/:admitCardId/override',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  AdmitCardController.coordinatorOverride
);

// End-of-Semester Purge Engine & Rollup Archival
router.post(
  '/close-semester-purge',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ArchiveController.closeSemesterAndPurge
);

router.get('/transcript/:studentProfileId', ArchiveController.getStudentTranscript);

export default router;
