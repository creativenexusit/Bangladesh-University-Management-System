import { Router } from 'express';
import { DepartmentController } from '../../controllers/infrastructure/departmentController.js';
import { CurriculumController } from '../../controllers/infrastructure/curriculumController.js';
import { RoomController } from '../../controllers/infrastructure/roomController.js';
import { BatchCourseController } from '../../controllers/infrastructure/batchCourseController.js';
import { SemesterController } from '../../controllers/infrastructure/semesterController.js';
import { AdministrationController } from '../../controllers/infrastructure/administrationController.js';
import { authenticate } from '../../middlewares/authMiddleware.js';
import { requireRoles } from '../../middlewares/roleCheck.js';

const router = Router();

// ─── Department Routes ─────────────────────────────────────────────────────────
router.get('/departments', DepartmentController.getAll);
router.post('/departments', authenticate, requireRoles('CENTRAL_ADMIN'), DepartmentController.create);
router.get('/departments/:id', DepartmentController.getById);
router.put('/departments/:id', authenticate, requireRoles('CENTRAL_ADMIN'), DepartmentController.update);
router.delete('/departments/:id', authenticate, requireRoles('CENTRAL_ADMIN'), DepartmentController.delete);

// ─── Curriculum Routes (6-Year Academic Degree Plan) ──────────────────────────
router.get('/curriculum/:departmentId', CurriculumController.getCurriculum);
router.post(
  '/curriculum/:departmentId/courses',
  authenticate,
  CurriculumController.addCourse
);
router.put(
  '/curriculum/:departmentId/courses/:courseId',
  authenticate,
  CurriculumController.updateCourse
);
router.delete(
  '/curriculum/:departmentId/courses/:courseId',
  authenticate,
  CurriculumController.deleteCourse
);
router.put(
  '/curriculum/:departmentId',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  CurriculumController.updateCurriculum
);

// ─── Room Routes ───────────────────────────────────────────────────────────────
router.get('/rooms', RoomController.getAll);
router.post('/rooms', authenticate, requireRoles('CENTRAL_ADMIN'), RoomController.create);
router.put('/rooms/:id', authenticate, requireRoles('CENTRAL_ADMIN'), RoomController.update);
router.delete('/rooms/:id', authenticate, requireRoles('CENTRAL_ADMIN'), RoomController.delete);
router.get('/rooms/empty', RoomController.getEmptyRooms);

// ─── Batch & Course Routes ─────────────────────────────────────────────────────
router.get('/batches', BatchCourseController.getAllBatches);
router.get('/batches/dept/:departmentId', BatchCourseController.getBatchesByDept);
router.post(
  '/batches',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  BatchCourseController.createBatch
);
router.put(
  '/batches/:id',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  BatchCourseController.updateBatch
);
router.delete(
  '/batches/:id',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  BatchCourseController.deleteBatch
);

router.get('/courses', BatchCourseController.getAllCourses);
router.get('/courses/dept/:departmentId', BatchCourseController.getCoursesByDept);
router.post(
  '/courses',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  BatchCourseController.createCourse
);
router.put(
  '/courses/:id',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  BatchCourseController.updateCourse
);
router.delete(
  '/courses/:id',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  BatchCourseController.deleteCourse
);

// ─── Semester Config & Advancement ─────────────────────────────────────────────
router.get('/semester/config/:departmentId', SemesterController.getConfig);
router.put(
  '/semester/config/:departmentId',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  SemesterController.updateConfig
);

// Advance semester: increments Batch.currentSemester + all StudentProfile.currentSemester in batch
router.post(
  '/semester/advance',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  SemesterController.advanceSemester
);

// Get all students in a batch with their semester status
router.get(
  '/semester/students/:batchId',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  SemesterController.getStudentSemesterStatus
);

// ─── Administration & Documents Routes ──────────────────────────────────────────
router.get('/administration/offices', AdministrationController.getOffices);
router.post('/administration/offices', authenticate, requireRoles('CENTRAL_ADMIN'), AdministrationController.createOffice);
router.put('/administration/offices/:id', authenticate, requireRoles('CENTRAL_ADMIN'), AdministrationController.updateOffice);
router.delete('/administration/offices/:id', authenticate, requireRoles('CENTRAL_ADMIN'), AdministrationController.deleteOffice);

router.get('/administration/documents', AdministrationController.getDocuments);
router.post('/administration/documents', authenticate, requireRoles('CENTRAL_ADMIN'), AdministrationController.createDocument);
router.put('/administration/documents/:id', authenticate, requireRoles('CENTRAL_ADMIN'), AdministrationController.updateDocument);
router.delete('/administration/documents/:id', authenticate, requireRoles('CENTRAL_ADMIN'), AdministrationController.deleteDocument);

export default router;
