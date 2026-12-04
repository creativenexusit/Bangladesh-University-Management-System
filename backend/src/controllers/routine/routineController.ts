import { Request, Response } from 'express';
import { SpreadsheetRoutineService } from '../../services/routine/spreadsheetRoutineService.js';
import { ExcelValidatorService } from '../../services/routine/excelValidatorService.js';
import { AuthenticatedRequest } from '../../middlewares/authMiddleware.js';

export class RoutineController {
  // Update cell directly from In-App Spreadsheet
  static async updateRoutineSlot(req: Request, res: Response): Promise<void> {
    try {
      const routine = await SpreadsheetRoutineService.updateRoutineSlot(req.body);
      res.status(200).json({
        success: true,
        message: 'Routine slot saved and updated successfully',
        routine,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Delete routine cell
  static async deleteRoutineSlot(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await SpreadsheetRoutineService.deleteRoutineSlot(id);
      res.status(200).json({ success: true, message: 'Routine slot deleted successfully' });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Get department full spreadsheet view
  static async getDepartmentSpreadsheet(req: Request, res: Response): Promise<void> {
    try {
      const routines = await SpreadsheetRoutineService.getDepartmentSpreadsheet(req.params.departmentId);
      res.status(200).json({ success: true, count: routines.length, routines });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get all routines across departments or by query filter
  static async getAllRoutines(req: Request, res: Response): Promise<void> {
    try {
      const { departmentId, deptCode } = req.query;
      const routines = await SpreadsheetRoutineService.getDepartmentSpreadsheet(
        (departmentId || deptCode || 'ALL') as string
      );
      res.status(200).json({ success: true, count: routines.length, routines });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get student personalized routine (based on their batch, section, dept)
  static async getStudentRoutine(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { batchId, batch, deptCode, section } = req.query;
      const routines = await SpreadsheetRoutineService.getStudentPersonalizedRoutine({
        batchId: batchId as string,
        batch: batch as string,
        deptCode: deptCode as string,
        section: (section as string) || 'A',
      });
      res.status(200).json({ success: true, count: routines.length, routines });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get teacher personalized schedule
  static async getTeacherSchedule(req: Request, res: Response): Promise<void> {
    try {
      const { teacherProfileId } = req.params;
      const routines = await SpreadsheetRoutineService.getTeacherSchedule(teacherProfileId);
      res.status(200).json({ success: true, count: routines.length, routines });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // External Excel Routine upload & preview validation
  static async validateAndUploadExcel(req: Request, res: Response): Promise<void> {
    try {
      const { fileBuffer, departmentId } = req.body;
      const buffer = Buffer.from(fileBuffer, 'base64');
      const result = await ExcelValidatorService.validateAndParseExcel(buffer, departmentId);
      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}
