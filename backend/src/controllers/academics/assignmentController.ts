import { Request, Response } from 'express';
import { AssignmentService } from '../../services/academics/assignmentService.js';

export class AssignmentController {
  static async assignCourse(req: Request, res: Response): Promise<void> {
    try {
      const result = await AssignmentService.assignCourse(req.body);
      res.status(201).json({
        success: true,
        message: `Course assigned successfully. ${result.autoEnrolledCount} students auto-enrolled.`,
        ...result,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async getByDepartment(req: Request, res: Response): Promise<void> {
    try {
      const assignments = await AssignmentService.getByDepartment(req.params.departmentId);
      res.status(200).json({ success: true, count: assignments.length, assignments });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async getByTeacher(req: Request, res: Response): Promise<void> {
    try {
      const assignments = await AssignmentService.getByTeacher(req.params.teacherProfileId);
      res.status(200).json({ success: true, count: assignments.length, assignments });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async deleteAssignment(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { deptCode, batchNumber, section, courseCode } = req.query as any;
      const result = await AssignmentService.deleteAssignment(id, {
        deptCode,
        batchNumber,
        section,
        courseCode,
      });
      res.status(200).json(result);
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async deleteBatchAssignments(req: Request, res: Response): Promise<void> {
    try {
      const { batchNumber, section } = req.params;
      const { deptCode } = req.query as any;
      const result = await AssignmentService.deleteBatchAssignments(deptCode || 'ALL', batchNumber, section);
      res.status(200).json(result);
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async deleteAllRegistrations(req: Request, res: Response): Promise<void> {
    try {
      const { departmentId } = req.body || {};
      const result = await AssignmentService.deleteAllRegistrationsAndAssignments(departmentId);
      res.status(200).json({
        ...result,
        success: true,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
