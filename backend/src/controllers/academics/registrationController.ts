import { Request, Response } from 'express';
import { EnrollmentService } from '../../services/academics/enrollmentService.js';
import { StudentProfile } from '../../models/identity/StudentProfile.js';

export class RegistrationController {
  static async getStudentsInCourse(req: Request, res: Response): Promise<void> {
    try {
      const { courseAssignmentId } = req.params;
      const { courseCode, batch, section, deptCode } = req.query;

      const students = await EnrollmentService.getRegisteredStudents(
        courseAssignmentId,
        {
          courseCode: courseCode as string,
          batch: batch as string,
          section: section as string,
          deptCode: deptCode as string,
        }
      );
      res.status(200).json({ success: true, count: students.length, students });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async addStudentByRoll(req: Request, res: Response): Promise<void> {
    try {
      const {
        courseAssignmentId,
        studentIdRoll,
        studentRoll,
        roll,
        registrationType,
        courseCode,
        batch,
        section,
        deptCode,
        teacherId,
      } = req.body;

      const targetRoll = studentIdRoll || studentRoll || roll;
      if (!targetRoll) {
        res.status(400).json({ success: false, message: 'Student Roll / ID is required' });
        return;
      }

      const result = await EnrollmentService.addStudentByRoll(
        courseAssignmentId,
        targetRoll,
        registrationType || 'RETAKE',
        { courseCode, batch, section, deptCode, teacherId }
      );
      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async dropStudent(req: Request, res: Response): Promise<void> {
    try {
      const dropped = await EnrollmentService.dropStudent(req.params.registrationId);
      res.status(200).json({
        success: true,
        message: 'Student successfully dropped/removed from course',
        dropped,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Get enrolled courses for logged-in Student
  static async getMyEnrolledCourses(req: any, res: Response): Promise<void> {
    try {
      const userId = req.user?._id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      let studentProfile = await StudentProfile.findOne({ userId });
      if (!studentProfile) {
        // Fallback: check if roll provided or demo
        res.status(404).json({ success: false, message: 'Student profile not found for user' });
        return;
      }

      const courses = await EnrollmentService.getStudentEnrolledCourses(studentProfile._id.toString());
      res.status(200).json({ success: true, count: courses.length, courses });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get enrolled courses by student profile or roll
  static async getStudentCoursesByRollOrId(req: Request, res: Response): Promise<void> {
    try {
      const { identifier } = req.params;
      let student = await StudentProfile.findOne({
        $or: [
          { studentId: identifier.trim().toUpperCase() },
          ...(identifier.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: identifier }] : []),
        ],
      });

      if (!student) {
        res.status(404).json({ success: false, message: 'Student not found' });
        return;
      }

      const courses = await EnrollmentService.getStudentEnrolledCourses(student._id.toString());
      res.status(200).json({ success: true, count: courses.length, courses });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
