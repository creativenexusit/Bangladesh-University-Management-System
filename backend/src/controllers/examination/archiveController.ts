import { Request, Response } from 'express';
import { ArchivalService } from '../../services/examination/archivalService.js';
import { SemesterArchive } from '../../models/examination/SemesterArchive.js';
import { AuthenticatedRequest } from '../../middlewares/authMiddleware.js';

export class ArchiveController {
  // End of Semester: Purge transitional daily data and roll up summary
  static async closeSemesterAndPurge(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { departmentId, currentSemesterNumber, academicYear } = req.body;
      const deptId = departmentId || req.user?.departmentId?.toString();

      if (!deptId || !currentSemesterNumber) {
        res.status(400).json({
          success: false,
          message: 'departmentId and currentSemesterNumber are required to trigger semester close',
        });
        return;
      }

      const result = await ArchivalService.closeSemesterAndPurge(
        deptId,
        Number(currentSemesterNumber),
        academicYear || '2026-2027'
      );

      res.status(200).json({ ...result });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get student cumulative transcript / archive summaries
  static async getStudentTranscript(req: Request, res: Response): Promise<void> {
    try {
      const { studentProfileId } = req.params;
      const archives = await SemesterArchive.find({ studentId: studentProfileId }).sort({
        semesterNumber: 1,
      });

      res.status(200).json({ success: true, count: archives.length, transcript: archives });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
