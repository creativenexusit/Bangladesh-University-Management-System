import { Router } from 'express';
import { AuthController } from '../../controllers/identity/authController.js';
import { ProfileController } from '../../controllers/identity/profileController.js';
import { authenticate } from '../../middlewares/authMiddleware.js';
import { requireRoles } from '../../middlewares/roleCheck.js';

const router = Router();

// Public Auth Endpoints
router.post('/login', AuthController.login);
router.post('/student-first-login', AuthController.studentFirstLogin);
router.post('/refresh-token', AuthController.refreshToken);

// Protected Identity Endpoints
router.get('/me', authenticate, AuthController.getCurrentUser);
router.post('/change-password', authenticate, AuthController.changePassword);
router.post('/global-logout', authenticate, AuthController.globalLogout);

// Teacher & Faculty Management (Central Admin)
router.post(
  '/teachers',
  authenticate,
  requireRoles('CENTRAL_ADMIN'),
  ProfileController.createOrUpdateTeacher
);
router.get('/teachers/me', authenticate, ProfileController.getMyTeacherProfile);
router.get('/teachers', ProfileController.getAllTeachers);
router.put(
  '/teachers/:id',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN', 'TEACHER'),
  ProfileController.updateTeacher
);
router.delete(
  '/teachers/:id',
  authenticate,
  requireRoles('CENTRAL_ADMIN'),
  ProfileController.deleteTeacher
);
router.patch(
  '/teachers/:id/status',
  authenticate,
  requireRoles('CENTRAL_ADMIN'),
  ProfileController.toggleTeacherStatus
);

// Profile & Batch Switch
router.patch(
  '/switch-batch',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ProfileController.switchStudentBatch
);

// Red Card Expired Students (Coordinator & Head control)
router.get(
  '/expired-students',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ProfileController.getExpiredRedCardStudents
);

router.delete(
  '/expired-students/:studentProfileId',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ProfileController.deleteOrArchiveStudent
);

// Student Management CRUD (Central Admin & Dept Admin / Head / Coordinator)
router.post(
  '/students/bulk',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ProfileController.bulkUpsertStudents
);
router.post(
  '/students',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ProfileController.createStudent
);
router.get('/students', ProfileController.getAllStudents);
router.put(
  '/students/:id',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ProfileController.updateStudent
);
router.delete(
  '/students/:id',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  ProfileController.deleteStudent
);

export default router;
