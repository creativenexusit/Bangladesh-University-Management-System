import { Request, Response } from 'express';
import { ExamRoutineService } from '../../services/routine/examRoutineService.js';

export class ExamRoutineController {
  /** POST /api/routine/exam-slot — Create or update a single exam entry */
  static async upsertExamSlot(req: Request, res: Response): Promise<void> {
    try {
      const exam = await ExamRoutineService.upsertExamSlot(req.body);
      res.status(200).json({ success: true, message: 'Exam slot saved successfully', exam });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  /** DELETE /api/routine/exam-slot/:examRoutineId */
  static async deleteExamSlot(req: Request, res: Response): Promise<void> {
    try {
      await ExamRoutineService.deleteExamSlot(req.params.examRoutineId);
      res.status(200).json({ success: true, message: 'Exam slot deleted' });
    } catch (err: any) {
      res.status(404).json({ success: false, message: err.message });
    }
  }

  /** GET /api/routine/exam-schedule/dept/:departmentId */
  static async getDepartmentExamSchedule(req: Request, res: Response): Promise<void> {
    try {
      const { semesterNumber, batchId, status, academicYear } = req.query;
      const exams = await ExamRoutineService.getDepartmentExamSchedule(
        req.params.departmentId,
        {
          semesterNumber: semesterNumber ? Number(semesterNumber) : undefined,
          batchId: batchId as string | undefined,
          status: status as string | undefined,
          academicYear: academicYear as string | undefined,
        }
      );
      res.status(200).json({ success: true, count: exams.length, exams });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /api/routine/exam-schedule/student?batchId=&section=&semesterNumber= */
  static async getStudentExamSchedule(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, section, semesterNumber } = req.query;
      if (!batchId) {
        res.status(400).json({ success: false, message: 'batchId is required' });
        return;
      }
      const exams = await ExamRoutineService.getStudentExamSchedule(
        batchId as string,
        (section as string) || 'A',
        semesterNumber ? Number(semesterNumber) : undefined
      );
      res.status(200).json({ success: true, count: exams.length, exams });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /api/routine/exam-schedule/teacher/:teacherProfileId */
  static async getTeacherExamSchedule(req: Request, res: Response): Promise<void> {
    try {
      const exams = await ExamRoutineService.getTeacherExamSchedule(req.params.teacherProfileId);
      res.status(200).json({ success: true, count: exams.length, exams });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /** POST /api/routine/exam-schedule/publish — Bulk publish DRAFT exams */
  static async bulkPublish(req: Request, res: Response): Promise<void> {
    try {
      const { departmentId, semesterNumber, academicYear } = req.body;
      if (!departmentId || !semesterNumber) {
        res.status(400).json({ success: false, message: 'departmentId and semesterNumber required' });
        return;
      }
      const result = await ExamRoutineService.bulkPublish(
        departmentId,
        Number(semesterNumber),
        academicYear || '2026-2027'
      );
      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
