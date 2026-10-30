import { Request, Response } from 'express';
import { SemesterService } from '../../services/infrastructure/semesterService.js';
import { Batch } from '../../models/infrastructure/Batch.js';
import { StudentProfile } from '../../models/identity/StudentProfile.js';
import { SemesterConfig } from '../../models/infrastructure/SemesterConfig.js';

export class SemesterController {
  /** GET /api/infrastructure/semester/config/:departmentId */
  static async getConfig(req: Request, res: Response): Promise<void> {
    try {
      const config = await SemesterService.getConfig(req.params.departmentId);
      res.status(200).json({ success: true, config });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /** PUT /api/infrastructure/semester/config/:departmentId */
  static async updateConfig(req: Request, res: Response): Promise<void> {
    try {
      const config = await SemesterService.updateConfig(req.params.departmentId, req.body);
      res.status(200).json({ success: true, config });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  /**
   * POST /api/infrastructure/semester/advance
   * Body: { departmentId, batchId }
   * Atomically increments currentSemester for:
   *   - All active students in the batch
   *   - The Batch document
   *   - SemesterConfig.currentActiveSemester
   */
  static async advanceSemester(req: Request, res: Response): Promise<void> {
    try {
      const { departmentId, batchId } = req.body;
      if (!departmentId || !batchId) {
        res.status(400).json({ success: false, message: 'departmentId and batchId are required' });
        return;
      }

      // 1. Get the batch to check current semester
      const batch = await Batch.findById(batchId);
      if (!batch) {
        res.status(404).json({ success: false, message: 'Batch not found' });
        return;
      }

      // 2. Get semester config to know totalSemesters
      const config = await SemesterService.getConfig(departmentId);
      const maxSemester = config.totalSemesters;

      if (batch.currentSemester >= maxSemester) {
        res.status(400).json({
          success: false,
          message: `Batch is already at the maximum semester (${maxSemester}). Consider graduating the batch.`,
        });
        return;
      }

      const newSemester = batch.currentSemester + 1;

      // 3. Advance all ACTIVE students in this batch
      const updateResult = await StudentProfile.updateMany(
        {
          currentBatchId: batchId,
          tenureStatus: 'ACTIVE',
        },
        { $inc: { currentSemester: 1 } }
      );

      // 4. Advance batch semester
      await Batch.findByIdAndUpdate(batchId, { currentSemester: newSemester });

      // 5. Update SemesterConfig currentActiveSemester for the department
      await SemesterConfig.findOneAndUpdate(
        { departmentId },
        { currentActiveSemester: newSemester },
        { upsert: true }
      );

      res.status(200).json({
        success: true,
        message: `Semester advanced to ${newSemester} for batch ${batch.batchCode}`,
        data: {
          batchId,
          batchCode: batch.batchCode,
          previousSemester: batch.currentSemester,
          newSemester,
          updatedStudentsCount: updateResult.modifiedCount,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * GET /api/infrastructure/semester/students/:batchId
   * Returns all students in a batch with their current semester status
   */
  static async getStudentSemesterStatus(req: Request, res: Response): Promise<void> {
    try {
      const students = await StudentProfile.find({ currentBatchId: req.params.batchId })
        .populate('userId', 'name email status')
        .select('studentId currentSemester tenureStatus currentSection admissionYear passingYear')
        .sort({ studentId: 1 });

      res.status(200).json({ success: true, count: students.length, students });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
