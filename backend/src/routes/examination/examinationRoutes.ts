import { Router } from 'express';
import { AdmitCardController } from '../../controllers/examination/admitCardController.js';
import { ArchiveController } from '../../controllers/examination/archiveController.js';
import { authenticate } from '../../middlewares/authMiddleware.js';
import { requireRoles } from '../../middlewares/roleCheck.js';

const router = Router();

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
