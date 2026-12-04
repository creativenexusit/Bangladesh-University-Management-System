import { Request, Response, NextFunction } from 'express';
import { CampusClub } from '../../models/campus/CampusClub.js';
import { AuthenticatedRequest } from '../../middlewares/authMiddleware.js';

export class CampusClubController {
  /**
   * Public: List all clubs across all departments (optionally filtered by ?deptCode=...&search=...).
   */
  static async listClubs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { deptCode, search } = req.query;
      const filter: Record<string, unknown> = {};

      if (deptCode && typeof deptCode === 'string' && deptCode.trim() && deptCode !== 'ALL') {
        filter.deptCode = deptCode.trim().toUpperCase();
      }

      if (search && typeof search === 'string' && search.trim()) {
        const regex = new RegExp(search.trim(), 'i');
        filter.$or = [{ name: regex }, { deptCode: regex }, { description: regex }];
      }

      const clubs = await CampusClub.find(filter).sort({ deptCode: 1, name: 1 }).lean();
      res.status(200).json({ success: true, clubs });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Authenticated (Admin / Dept Head / Coordinator): Create or update a club.
   */
  static async upsertClub(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      const isAuthorized =
        req.user.role === 'CENTRAL_ADMIN' ||
        req.user.role === 'DEPT_ADMIN' ||
        req.user.departmentRole === 'HEAD' ||
        req.user.departmentRole === 'COORDINATOR';

      if (!isAuthorized) {
        res.status(403).json({
          success: false,
          message: 'Forbidden: Only Admin, Department Head, or Coordinator can manage clubs.',
        });
        return;
      }

      const {
        id,
        deptCode,
        name,
        description,
        facebookUrl,
        youtubeUrl,
        websiteUrl,
        contact1,
        contact2,
      } = req.body;

      if (!deptCode?.trim() || !name?.trim()) {
        res.status(400).json({ success: false, message: 'Department code and club name are required.' });
        return;
      }

      const payload = {
        deptCode: deptCode.trim().toUpperCase(),
        name: name.trim(),
        description: description?.trim() || undefined,
        facebookUrl: facebookUrl?.trim() || undefined,
        youtubeUrl: youtubeUrl?.trim() || undefined,
        websiteUrl: websiteUrl?.trim() || undefined,
        contact1: {
          name: contact1?.name?.trim() || '',
          phone: contact1?.phone?.trim() || '',
        },
        contact2: {
          name: contact2?.name?.trim() || '',
          phone: contact2?.phone?.trim() || '',
        },
      };

      let club;
      if (id) {
        club = await CampusClub.findByIdAndUpdate(id, payload, { new: true });
      } else {
        club = await CampusClub.create({ ...payload, createdBy: req.user._id });
      }

      res.status(id ? 200 : 201).json({ success: true, club });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Authenticated (Admin / Dept Head / Coordinator): Delete a club.
   */
  static async deleteClub(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      const isAuthorized =
        req.user.role === 'CENTRAL_ADMIN' ||
        req.user.role === 'DEPT_ADMIN' ||
        req.user.departmentRole === 'HEAD' ||
        req.user.departmentRole === 'COORDINATOR';

      if (!isAuthorized) {
        res.status(403).json({
          success: false,
          message: 'Forbidden: Only Admin, Department Head, or Coordinator can delete clubs.',
        });
        return;
      }

      await CampusClub.findByIdAndDelete(req.params.id);
      res.status(200).json({ success: true, message: 'Club deleted successfully.' });
    } catch (error) {
      next(error);
    }
  }
}
