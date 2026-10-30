import mongoose from 'mongoose';
import { CourseRegistration } from '../../models/academics/CourseRegistration.js';
import { CourseAssignment } from '../../models/academics/CourseAssignment.js';
import { StudentProfile } from '../../models/identity/StudentProfile.js';
import { Course } from '../../models/infrastructure/Course.js';
import { Batch } from '../../models/infrastructure/Batch.js';
import { Department } from '../../models/infrastructure/Department.js';
import { TeacherProfile } from '../../models/identity/TeacherProfile.js';

export class EnrollmentService {
  // Helper: Resolve or auto-ensure a CourseAssignment document exists
  static async resolveAssignmentId(
    courseAssignmentId?: string,
    context?: {
      courseCode?: string;
      batch?: string;
      section?: string;
      deptCode?: string;
      teacherId?: string;
    }
  ): Promise<string> {
    if (courseAssignmentId && mongoose.Types.ObjectId.isValid(courseAssignmentId)) {
      const existing = await CourseAssignment.findById(courseAssignmentId);
      if (existing) return existing._id.toString();
    }

    if (!context || !context.courseCode || !context.batch) {
      if (courseAssignmentId && mongoose.Types.ObjectId.isValid(courseAssignmentId)) {
        return courseAssignmentId;
      }
      throw new Error('Course Assignment could not be resolved. Please provide course code and batch.');
    }

    const cleanCode = context.courseCode.replace(/[\s-]+/g, '').toUpperCase();
    const cleanBatch = context.batch.replace(/[^0-9]/g, '');
    const cleanSection = (context.section || 'A').toUpperCase().trim();
    const cleanDept = (context.deptCode || 'CSE').toUpperCase().trim();

    // 1. Resolve Course
    let course = await Course.findOne({
      code: { $regex: new RegExp(`^${cleanCode}$`, 'i') },
    });
    if (!course) {
      course = await Course.findOne({
        $or: [
          { code: { $regex: new RegExp(context.courseCode.trim(), 'i') } },
          { name: { $regex: new RegExp(context.courseCode.trim(), 'i') } },
        ],
      });
    }

    // 2. Resolve Batch
    let batch = await Batch.findOne({
      $or: [
        { batchCode: cleanBatch },
        { batchCode: context.batch.trim() },
        { batchName: { $regex: new RegExp(`Batch\\s*${cleanBatch}`, 'i') } },
      ],
    });

    // 3. Resolve Dept
    let dept = await Department.findOne({
      $or: [
        { shortCode: { $regex: new RegExp(`^${cleanDept}$`, 'i') } },
        { name: { $regex: new RegExp(cleanDept, 'i') } },
      ],
    });
    if (!dept) dept = await Department.findOne();

    if (!course) {
      // Auto create course record if missing
      course = await Course.create({
        departmentId: dept?._id,
        code: context.courseCode.trim().toUpperCase(),
        title: `${context.courseCode} Course`,
        credits: 3.0,
        type: 'THEORY',
      });
    }

    if (!batch) {
      // Auto create batch record if missing
      batch = await Batch.create({
        departmentId: dept?._id,
        batchName: `Batch ${cleanBatch || context.batch}`,
        batchCode: cleanBatch || context.batch,
        currentSemester: 1,
      });
    }

    // 4. Resolve Teacher
    let teacherProfileId: any = context.teacherId;
    if (!teacherProfileId || !mongoose.Types.ObjectId.isValid(teacherProfileId)) {
      const defaultTeacher = await TeacherProfile.findOne({
        departmentId: dept?._id,
      });
      teacherProfileId = defaultTeacher?._id || (await TeacherProfile.findOne())?._id;
    }

    if (!teacherProfileId) {
      throw new Error('A valid teacher profile is required to assign this course.');
    }

    // Find or create CourseAssignment
    const assignment = await CourseAssignment.findOneAndUpdate(
      {
        courseId: course._id,
        batchId: batch._id,
        section: cleanSection,
        academicYear: '2026-2027',
      },
      {
        departmentId: dept?._id,
        courseId: course._id,
        batchId: batch._id,
        section: cleanSection,
        teacherId: teacherProfileId,
        semesterNumber: batch.currentSemester || 1,
        academicYear: '2026-2027',
      },
      { upsert: true, new: true }
    );

    return assignment._id.toString();
  }

  // Get all registered students in a course (regular + retake + recourse)
  static async getRegisteredStudents(
    courseAssignmentId: string,
    context?: { courseCode?: string; batch?: string; section?: string; deptCode?: string }
  ) {
    let resolvedId = courseAssignmentId;
    if (!mongoose.Types.ObjectId.isValid(resolvedId) && context?.courseCode && context?.batch) {
      try {
        resolvedId = await this.resolveAssignmentId(undefined, context);
      } catch {
        return [];
      }
    }

    if (!mongoose.Types.ObjectId.isValid(resolvedId)) {
      return [];
    }

    const registrations = await CourseRegistration.find({
      courseAssignmentId: resolvedId,
      status: 'APPROVED',
    }).populate({
      path: 'studentId',
      populate: [
        { path: 'userId', select: 'name email status' },
        { path: 'currentBatchId', select: 'batchName batchCode' },
        { path: 'admissionBatchId', select: 'batchName batchCode' },
        { path: 'departmentId', select: 'name shortCode' },
      ],
    });

    return registrations.map((r: any) => ({
      registrationId: r._id,
      courseAssignmentId: r.courseAssignmentId,
      studentProfileId: r.studentId?._id,
      studentId: r.studentId?.studentId || '',
      name: r.studentId?.userId?.name || 'Unknown',
      email: r.studentId?.userId?.email || '',
      currentSection: r.studentId?.currentSection || 'A',
      originalBatch:
        r.studentId?.admissionBatchId?.batchName ||
        r.studentId?.admissionBatchId?.batchCode ||
        r.studentId?.currentBatchId?.batchName ||
        r.studentId?.currentBatchId?.batchCode ||
        '',
      originalDept: r.studentId?.departmentId?.shortCode || '',
      registrationType: r.registrationType || 'REGULAR',
      status: r.status,
    }));
  }

  // 1-Click Add Retake / Recourse / Regular Student to this course
  static async addStudentByRoll(
    courseAssignmentId: string,
    studentIdRoll: string,
    registrationType: 'REGULAR' | 'RETAKE' | 'RECOURSE' | 'IMPROVEMENT' = 'RETAKE',
    context?: {
      courseCode?: string;
      batch?: string;
      section?: string;
      deptCode?: string;
      teacherId?: string;
    }
  ) {
    const cleanRoll = studentIdRoll.trim().toUpperCase();
    const student = await StudentProfile.findOne({
      studentId: cleanRoll,
    }).populate('userId', 'name email')
      .populate('admissionBatchId', 'batchName batchCode')
      .populate('currentBatchId', 'batchName batchCode');

    if (!student) {
      throw new Error(`Student with Roll/ID "${studentIdRoll}" not found in institutional database`);
    }

    const resolvedAssignmentId = await this.resolveAssignmentId(courseAssignmentId, context);

    const registration = await CourseRegistration.findOneAndUpdate(
      {
        courseAssignmentId: resolvedAssignmentId,
        studentId: student._id,
      },
      {
        courseAssignmentId: resolvedAssignmentId,
        studentId: student._id,
        registrationType,
        status: 'APPROVED',
      },
      { upsert: true, new: true }
    );

    const studentName = (student.userId as any)?.name || cleanRoll;
    const originalBatch =
      (student.admissionBatchId as any)?.batchName ||
      (student.currentBatchId as any)?.batchName ||
      '';

    return {
      message: `Student ${studentName} (${cleanRoll}) successfully enrolled as ${registrationType}`,
      registration: {
        registrationId: registration._id,
        courseAssignmentId: registration.courseAssignmentId,
        studentProfileId: student._id,
        studentId: student.studentId,
        name: studentName,
        currentSection: student.currentSection,
        originalBatch,
        registrationType: registration.registrationType,
        status: registration.status,
      },
    };
  }

  // Drop or remove a student from the course
  static async dropStudent(registrationId: string) {
    if (mongoose.Types.ObjectId.isValid(registrationId)) {
      return CourseRegistration.findByIdAndUpdate(
        registrationId,
        { status: 'DROPPED' },
        { new: true }
      );
    }
    return null;
  }

  // Get all registered courses for a specific student (including regular, retake, recourse)
  static async getStudentEnrolledCourses(studentProfileId: string) {
    const registrations = await CourseRegistration.find({
      studentId: studentProfileId,
      status: 'APPROVED',
    }).populate({
      path: 'courseAssignmentId',
      populate: [
        { path: 'courseId', select: 'code title credits type' },
        {
          path: 'teacherId',
          populate: { path: 'userId', select: 'name email initials' },
        },
        { path: 'batchId', select: 'batchName batchCode currentSemester' },
        { path: 'departmentId', select: 'name shortCode' },
      ],
    });

    return registrations.map((r: any) => {
      const assignment = r.courseAssignmentId || {};
      const course = assignment.courseId || {};
      const teacher = assignment.teacherId || {};
      const teacherUser = teacher.userId || {};
      const batch = assignment.batchId || {};
      const dept = assignment.departmentId || {};

      return {
        registrationId: r._id,
        registrationType: r.registrationType || 'REGULAR',
        status: r.status,
        enrolledAt: r.createdAt,
        courseAssignmentId: assignment._id,
        courseCode: course.code || 'COURSE',
        courseTitle: course.title || 'Course Title',
        credits: course.credits || 3.0,
        courseType: course.type || 'THEORY',
        batchNumber: batch.batchCode || batch.batchName || '',
        batchName: batch.batchName || '',
        section: assignment.section || 'A',
        academicYear: assignment.academicYear || '2026-2027',
        departmentCode: dept.shortCode || 'CSE',
        teacherName: teacherUser.name || 'Faculty Member',
        teacherEmail: teacherUser.email || '',
        teacherInitials: teacher.initials || teacherUser.initials || '',
      };
    });
  }
}
