import { Request, Response } from 'express';
import { OfflineSyncService } from '../../services/attendance/offlineSyncService.js';
import { AuthenticatedRequest } from '../../middlewares/authMiddleware.js';

export class AttendanceController {
  // Ingest offline attendance session (idempotent with UUID)
  static async syncAttendanceSession(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const teacherId = req.user?._id.toString() || req.body.takenByTeacherId;
      const result = await OfflineSyncService.ingestSession({
        ...req.body,
        takenByTeacherId: teacherId,
      });

      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Get student attendance percentage in a course
  static async getStudentAttendance(req: Request, res: Response): Promise<void> {
    try {
      const { courseAssignmentId, studentRoll } = req.query;
      if (!courseAssignmentId || !studentRoll) {
        res.status(400).json({ success: false, message: 'courseAssignmentId and studentRoll required' });
        return;
      }
      const stats = await OfflineSyncService.getStudentAttendancePercentage(
        courseAssignmentId as string,
        studentRoll as string
      );
      res.status(200).json({ success: true, stats });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get all attendance sessions for a course
  static async getCourseSessions(req: Request, res: Response): Promise<void> {
    try {
      const sessions = await OfflineSyncService.getCourseSessions(req.params.courseAssignmentId);
      res.status(200).json({ success: true, count: sessions.length, sessions });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
