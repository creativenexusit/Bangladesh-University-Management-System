import { Router } from 'express';
import identityRoutes from './identity/identityRoutes.js';
import infrastructureRoutes from './infrastructure/infrastructureRoutes.js';
import academicsRoutes from './academics/academicsRoutes.js';
import routineRoutes from './routine/routineRoutes.js';
import attendanceRoutes from './attendance/attendanceRoutes.js';
import examinationRoutes from './examination/examinationRoutes.js';
import campusRoutes from './campus/campusRoutes.js';

const rootRouter = Router();

rootRouter.use('/identity', identityRoutes);
rootRouter.use('/infrastructure', infrastructureRoutes);
rootRouter.use('/academics', academicsRoutes);
rootRouter.use('/routine', routineRoutes);
rootRouter.use('/attendance', attendanceRoutes);
rootRouter.use('/examination', examinationRoutes);
rootRouter.use('/campus', campusRoutes);

export default rootRouter;
