import { Request, Response } from 'express';
import { AuthService } from '../../services/identity/authService.js';
import { AuthenticatedRequest } from '../../middlewares/authMiddleware.js';

export class AuthController {
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const identifier = req.body.emailOrStudentId || req.body.emailOrId || req.body.email;
      const { password } = req.body;
      if (!identifier || !password) {
        res.status(400).json({ success: false, message: 'Email/Student ID and Password required' });
        return;
      }

      const result = await AuthService.login(identifier, password);
      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(401).json({ success: false, message: err.message });
    }
  }

  static async studentFirstLogin(req: Request, res: Response): Promise<void> {
    try {
      const { studentId, phoneLast4, newPassword } = req.body;
      if (!studentId || !phoneLast4 || !newPassword) {
        res.status(400).json({
          success: false,
          message: 'Student ID, last 4 digits of phone, and new password are required',
        });
        return;
      }

      const result = await AuthService.studentFirstLogin(studentId, phoneLast4, newPassword);
      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        res.status(400).json({ success: false, message: 'Refresh token required' });
        return;
      }

      const tokens = await AuthService.refreshToken(refreshToken);
      res.status(200).json({ success: true, tokens });
    } catch (err: any) {
      res.status(401).json({ success: false, message: err.message });
    }
  }

  static async globalLogout(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const result = await AuthService.globalLogout(req.user._id.toString());
      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async getCurrentUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    res.status(200).json({ success: true, user: req.user });
  }

  static async changePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user?._id || req.body.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized: User not authenticated' });
        return;
      }

      const result = await AuthService.changePassword(userId.toString(), currentPassword, newPassword);
      res.status(200).json(result);
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}
