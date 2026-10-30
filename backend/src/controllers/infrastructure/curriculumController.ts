import { Request, Response } from 'express';
import { CurriculumService } from '../../services/infrastructure/curriculumService.js';
import { AuthenticatedRequest } from '../../middlewares/authMiddleware.js';

export class CurriculumController {
  // Public & Department view of Curriculum by Department ID or shortCode (e.g. 'CSE')
  static async getCurriculum(req: Request, res: Response): Promise<void> {
    try {
      const { departmentId } = req.params;
      const curriculum = await CurriculumService.getByDepartment(departmentId);
      res.status(200).json({ success: true, curriculum });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Add Course to Curriculum
  static async addCourse(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { departmentId } = req.params;
      const { year, termCode, courseCode, courseTitle, credits, type } = req.body;

      if (!courseCode || !courseTitle) {
        res.status(400).json({ success: false, message: 'Course code and title are required' });
        return;
      }

      const updated = await CurriculumService.addCourse(departmentId, {
        year,
        termCode,
        courseCode,
        courseTitle,
        credits: Number(credits) || 3.0,
        type,
      });

      res.status(201).json({
        success: true,
        message: `Course ${courseCode.toUpperCase()} added successfully to curriculum`,
        curriculum: updated,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Update Course in Curriculum
  static async updateCourse(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { departmentId, courseId } = req.params;
      const { year, termCode, courseCode, courseTitle, credits, type } = req.body;

      const updated = await CurriculumService.updateCourse(departmentId, courseId, {
        year,
        termCode,
        courseCode,
        courseTitle,
        credits: credits !== undefined ? Number(credits) : undefined,
        type,
      });

      res.status(200).json({
        success: true,
        message: 'Course updated successfully in curriculum',
        curriculum: updated,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Delete Course from Curriculum
  static async deleteCourse(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { departmentId, courseId } = req.params;
      const updated = await CurriculumService.deleteCourse(departmentId, courseId);

      res.status(200).json({
        success: true,
        message: 'Course removed successfully from curriculum',
        curriculum: updated,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Full Curriculum structure update
  static async updateCurriculum(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { departmentId } = req.params;
      const { curriculumTitle, structure } = req.body;

      const updated = await CurriculumService.updateCurriculum(departmentId, curriculumTitle, structure);
      res.status(200).json({
        success: true,
        message: 'Curriculum successfully saved and published',
        curriculum: updated,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}
