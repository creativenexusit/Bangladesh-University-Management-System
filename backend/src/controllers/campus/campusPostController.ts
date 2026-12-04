import { Request, Response, NextFunction } from 'express';
import { CampusPost, CampusPostType } from '../../models/campus/CampusPost.js';
import { AuthenticatedRequest } from '../../middlewares/authMiddleware.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export class CampusPostController {
  /**
   * Public: List active (non-expired) Job or Hostel posts.
   * Query: ?type=JOB|HOSTEL&search=...
   */
  static async listPosts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { type, search } = req.query;
      const filter: Record<string, unknown> = {
        expiresAt: { $gt: new Date() },
      };

      if (type && (type === 'JOB' || type === 'HOSTEL')) {
        filter.type = type as CampusPostType;
      }

      if (search && typeof search === 'string' && search.trim()) {
        const regex = new RegExp(search.trim(), 'i');
        filter.$or = [
          { title: regex },
          { description: regex },
          { locationOrOrg: regex },
          { tags: regex },
        ];
      }

      const posts = await CampusPost.find(filter).sort({ createdAt: -1 }).lean();
      res.status(200).json({ success: true, posts });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Authenticated: List posts created by the current user (active only).
   */
  static async listMyPosts(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      const posts = await CampusPost.find({
        authorId: req.user._id,
        expiresAt: { $gt: new Date() },
      })
        .sort({ createdAt: -1 })
        .lean();

      res.status(200).json({ success: true, posts });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Authenticated (Any logged-in user): Create a Job or Hostel post (auto-expires in 7 days).
   */
  static async createPost(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      const { type, title, description, locationOrOrg, compensationOrRent, contactInfo, tags } =
        req.body;

      if (!type || !['JOB', 'HOSTEL'].includes(type)) {
        res.status(400).json({ success: false, message: 'Post type must be JOB or HOSTEL' });
        return;
      }

      if (!title?.trim() || !description?.trim() || !locationOrOrg?.trim() || !contactInfo?.trim()) {
        res.status(400).json({
          success: false,
          message: 'Title, description, location/organization, and contact info are required.',
        });
        return;
      }

      const normalizedTags = Array.isArray(tags)
        ? tags.map((t: unknown) => String(t).trim()).filter(Boolean).slice(0, 6)
        : [];

      const post = await CampusPost.create({
        type,
        title: title.trim(),
        description: description.trim(),
        locationOrOrg: locationOrOrg.trim(),
        compensationOrRent: compensationOrRent ? String(compensationOrRent).trim() : undefined,
        contactInfo: contactInfo.trim(),
        tags: normalizedTags,
        authorId: req.user._id,
        authorName: req.user.name || 'Campus Member',
        authorRole: req.user.role,
        expiresAt: new Date(Date.now() + SEVEN_DAYS_MS),
      });

      res.status(201).json({
        success: true,
        message: `${type === 'JOB' ? 'Job' : 'Hostel'} post published (auto-deletes in 7 days).`,
        post,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Authenticated + RBAC: Delete a post.
   * Allowed ONLY for: Author, CENTRAL_ADMIN, DEPT_ADMIN, or Department HEAD / COORDINATOR.
   */
  static async deletePost(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      const { id } = req.params;
      const post = await CampusPost.findById(id);

      if (!post) {
        res.status(404).json({ success: false, message: 'Post not found or already expired' });
        return;
      }

      const isAuthor = post.authorId.toString() === req.user._id.toString();
      const isCentralAdmin = req.user.role === 'CENTRAL_ADMIN';
      const isDeptAuthority =
        req.user.role === 'DEPT_ADMIN' ||
        req.user.departmentRole === 'HEAD' ||
        req.user.departmentRole === 'COORDINATOR';

      if (!isAuthor && !isCentralAdmin && !isDeptAuthority) {
        res.status(403).json({
          success: false,
          message:
            'Forbidden: Only the post author, Admin, Department Head, or Coordinator can delete this post.',
        });
        return;
      }

      await CampusPost.findByIdAndDelete(id);
      res.status(200).json({ success: true, message: 'Post deleted successfully.' });
    } catch (error) {
      next(error);
    }
  }
}
