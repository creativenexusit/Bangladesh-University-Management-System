import { Router } from 'express';
import { AssignmentController } from '../../controllers/academics/assignmentController.js';
import { RegistrationController } from '../../controllers/academics/registrationController.js';
import { authenticate } from '../../middlewares/authMiddleware.js';
import { requireRoles } from '../../middlewares/roleCheck.js';

const router = Router();

// Course Assignment
router.post(
  '/assign',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  AssignmentController.assignCourse
);

router.get('/assignments/dept/:departmentId', AssignmentController.getByDepartment);
router.get('/assignments/teacher/:teacherProfileId', AssignmentController.getByTeacher);
router.delete(
  '/assignments/delete-all',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  AssignmentController.deleteAllRegistrations
);
router.delete(
  '/assignments/batch/:batchNumber/:section',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  AssignmentController.deleteBatchAssignments
);
router.delete(
  '/assignments/:id',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN'),
  AssignmentController.deleteAssignment
);

// Course Registration & Retake Management
router.get('/registrations/:courseAssignmentId', RegistrationController.getStudentsInCourse);

router.post(
  '/registrations/add-by-roll',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN', 'TEACHER'),
  RegistrationController.addStudentByRoll
);

// Drop or remove student from course (Teachers and Admins)
router.patch(
  '/registrations/drop/:registrationId',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN', 'TEACHER'),
  RegistrationController.dropStudent
);
router.delete(
  '/registrations/drop/:registrationId',
  authenticate,
  requireRoles('CENTRAL_ADMIN', 'DEPT_ADMIN', 'TEACHER'),
  RegistrationController.dropStudent
);

// Student Enrolled Courses (For Student Dashboard)
router.get(
  '/my-courses',
  authenticate,
  RegistrationController.getMyEnrolledCourses
);

router.get(
  '/student-courses/:identifier',
  RegistrationController.getStudentCoursesByRollOrId
);

export default router;
