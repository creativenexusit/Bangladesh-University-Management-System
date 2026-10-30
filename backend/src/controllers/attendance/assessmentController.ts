import { Request, Response } from 'express';
import { Assessment } from '../../models/attendance/Assessment.js';
import { AssessmentMark } from '../../models/attendance/AssessmentMark.js';
import { GradeCalculatorService } from '../../services/attendance/gradeCalculatorService.js';
import { AuthenticatedRequest } from '../../middlewares/authMiddleware.js';

export class AssessmentController {
  // Create an assessment (CT-1, Midterm, Quiz)
  static async createAssessment(req: Request, res: Response): Promise<void> {
    try {
      const assessment = await Assessment.create(req.body);
      res.status(201).json({ success: true, assessment });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Record or update marks with audit history
  static async recordMarks(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { assessmentId, studentId, obtainedMarks, reason } = req.body;
      const modifiedBy = req.user?._id as any;

      let markDoc = await AssessmentMark.findOne({ assessmentId, studentId });
      if (!markDoc) {
        markDoc = await AssessmentMark.create({
          assessmentId,
          studentId,
          obtainedMarks,
          auditHistory: [{ modifiedBy, previousMark: 0, newMark: obtainedMarks, reason: 'Initial Entry' }],
        });
      } else {
        // Record audit change
        markDoc.auditHistory.push({
          modifiedBy,
          previousMark: markDoc.obtainedMarks,
          newMark: obtainedMarks,
          reason: reason || 'Mark Update',
          timestamp: new Date(),
        });
        markDoc.obtainedMarks = obtainedMarks;
        await markDoc.save();
      }

      res.status(200).json({ success: true, message: 'Marks successfully recorded', markDoc });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Get UGC Grade for student marks
  static async calculateGrade(req: Request, res: Response): Promise<void> {
    try {
      const { totalMarks } = req.query;
      const result = GradeCalculatorService.calculateUGCGrade(Number(totalMarks) || 0);
      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}
