import { Request, Response } from 'express';
import { ProfileService } from '../../services/identity/profileService.js';
import { AuthenticatedRequest } from '../../middlewares/authMiddleware.js';

export class ProfileController {
  // Batch switch for dropouts or transfers
  static async switchStudentBatch(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { studentProfileId, newBatchId, newSection, newSemester } = req.body;
      const updated = await ProfileService.switchStudentBatch(
        studentProfileId,
        newBatchId,
        newSection,
        newSemester
      );
      res.status(200).json({ success: true, message: 'Student batch successfully updated', profile: updated });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Get expired/graduated students with Red Cards
  static async getExpiredRedCardStudents(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const departmentId = req.user?.departmentId ? req.user.departmentId.toString() : (req.query.departmentId as string);
      const expired = await ProfileService.getExpiredRedCardStudents(departmentId);
      res.status(200).json({ success: true, count: expired.length, students: expired });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // 1-Click Delete or Archive expired student
  static async deleteOrArchiveStudent(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { studentProfileId } = req.params;
      const { action } = req.body; // 'DELETE' or 'ARCHIVE'
      const result = await ProfileService.deleteOrArchiveStudent(studentProfileId, action || 'DELETE');
      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Create or update teacher and assign Head / Coordinator role
  static async createOrUpdateTeacher(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const result = await ProfileService.createOrUpdateTeacher(req.body);
      res.status(200).json({ success: true, message: 'Teacher successfully saved', ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Get all teachers
  static async getAllTeachers(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const teachers = await ProfileService.getAllTeachers(req.query.departmentId as string);
      res.status(200).json({ success: true, count: teachers.length, teachers });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get currently logged-in teacher profile
  static async getMyTeacherProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }
      const result = await ProfileService.getTeacherByUserId(req.user._id.toString());
      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Update teacher
  static async updateTeacher(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await ProfileService.updateTeacher(id, req.body, req.user);
      res.status(200).json({ success: true, message: 'Teacher updated successfully', ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Delete teacher
  static async deleteTeacher(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await ProfileService.deleteTeacher(id);
      res.status(200).json({ ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Toggle teacher status (Active <-> Inactive/Banned)
  static async toggleTeacherStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await ProfileService.toggleTeacherStatus(id);
      res.status(200).json({ ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // ─── Student Controller Endpoints ─────────────────────────────────────────
  static async createStudent(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const student = await ProfileService.createOrUpdateStudent(req.body);
      res.status(201).json({ success: true, message: 'Student registered successfully', student });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async getAllStudents(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { departmentId, deptCode, batch, section, search } = req.query;
      const students = await ProfileService.getAllStudents({
        departmentId: departmentId as string,
        deptCode: deptCode as string,
        batch: batch as string,
        section: section as string,
        search: search as string,
      });
      res.status(200).json({ success: true, count: students.length, students });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async updateStudent(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updated = await ProfileService.updateStudent(id, req.body);
      res.status(200).json({ success: true, message: 'Student updated successfully', student: updated });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async deleteStudent(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await ProfileService.deleteStudent(id);
      res.status(200).json({ ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async bulkUpsertStudents(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const result = await ProfileService.bulkUpsertStudents(req.body);
      res.status(200).json(result);
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}
