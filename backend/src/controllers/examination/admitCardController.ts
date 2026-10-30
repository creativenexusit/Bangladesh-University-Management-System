import { Request, Response } from 'express';
import { AdmitCardService } from '../../services/examination/admitCardService.js';
import { AuthenticatedRequest } from '../../middlewares/authMiddleware.js';

export class AdmitCardController {
  // Evaluate and generate Admit Card (checking 80% attendance)
  static async evaluateAdmitCard(req: Request, res: Response): Promise<void> {
    try {
      const { studentProfileId, semesterNumber, academicYear } = req.body;
      const admitCard = await AdmitCardService.evaluateAdmitCard(
        studentProfileId,
        Number(semesterNumber),
        academicYear || '2026-2027'
      );
      res.status(200).json({ success: true, admitCard });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Get student's admit card
  static async getStudentAdmitCard(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { studentProfileId } = req.params;
      const admitCard = await AdmitCardService.getStudentAdmitCard(studentProfileId);
      if (!admitCard) {
        res.status(404).json({ success: false, message: 'Admit Card not yet generated for this student' });
        return;
      }
      res.status(200).json({ success: true, admitCard });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Coordinator Override for < 80% attendance
  static async coordinatorOverride(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { admitCardId } = req.params;
      const { approved, overrideReason } = req.body;
      const updated = await AdmitCardService.coordinatorOverride(
        admitCardId,
        approved,
        overrideReason || 'Special Approval'
      );
      res.status(200).json({
        success: true,
        message: approved ? 'Admit Card unlocked via coordinator override' : 'Admit Card revoked',
        admitCard: updated,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}
