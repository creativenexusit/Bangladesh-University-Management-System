import { Router } from 'express';
import { CampusPostController } from '../../controllers/campus/campusPostController.js';
import { CampusClubController } from '../../controllers/campus/campusClubController.js';
import { authenticate } from '../../middlewares/authMiddleware.js';

const router = Router();

// Jobs & Hostel Posts (7-day auto-delete TTL)
router.get('/posts', CampusPostController.listPosts);
router.get('/posts/mine', authenticate, CampusPostController.listMyPosts);
router.post('/posts', authenticate, CampusPostController.createPost);
router.delete('/posts/:id', authenticate, CampusPostController.deletePost);

// Unified Department Clubs Directory
router.get('/clubs', CampusClubController.listClubs);
router.post('/clubs', authenticate, CampusClubController.upsertClub);
router.delete('/clubs/:id', authenticate, CampusClubController.deleteClub);

export default router;
