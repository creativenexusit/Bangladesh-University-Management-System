import mongoose from 'mongoose';
import { CourseAssignment } from '../../models/academics/CourseAssignment.js';
import { CourseRegistration } from '../../models/academics/CourseRegistration.js';
import { StudentProfile } from '../../models/identity/StudentProfile.js';
import { Department } from '../../models/infrastructure/Department.js';
import { Course } from '../../models/infrastructure/Course.js';
import { TeacherProfile } from '../../models/identity/TeacherProfile.js';
import { Batch } from '../../models/infrastructure/Batch.js';

export class AssignmentService {
  // Create or Update CourseAssignment (linking teacher, course, batch, section)
  static async assignCourse(data: {
    departmentId: string;
    courseId: string;
    teacherId: string;
    batchId: string;
    section: string;
    semesterNumber: number;
    academicYear?: string;
  }) {
    let resolvedDeptId: any = data.departmentId;
    if (resolvedDeptId && !mongoose.Types.ObjectId.isValid(resolvedDeptId)) {
      const dept = await Department.findOne({
        $or: [
          { shortCode: new RegExp(`^${resolvedDeptId}$`, 'i') },
          { name: new RegExp(resolvedDeptId, 'i') },
        ],
      });
      if (dept) resolvedDeptId = dept._id;
    }

    let resolvedCourseId: any = data.courseId;
    if (resolvedCourseId && !mongoose.Types.ObjectId.isValid(resolvedCourseId)) {
      const course = await Course.findOne({
        code: new RegExp(`^${resolvedCourseId}$`, 'i'),
        ...(resolvedDeptId ? { departmentId: resolvedDeptId } : {}),
      });
      if (course) resolvedCourseId = course._id;
    }

    let resolvedBatchId: any = data.batchId;
    if (resolvedBatchId && !mongoose.Types.ObjectId.isValid(resolvedBatchId)) {
      const batch = await Batch.findOne({
        batchCode: new RegExp(`^${resolvedBatchId}$`, 'i'),
        ...(resolvedDeptId ? { departmentId: resolvedDeptId } : {}),
      });
      if (batch) resolvedBatchId = batch._id;
    } else if (resolvedBatchId && mongoose.Types.ObjectId.isValid(resolvedBatchId) && resolvedDeptId) {
      // Guard against batch ID belonging to another department
      const currentBatchDoc = await Batch.findById(resolvedBatchId);
      if (currentBatchDoc && currentBatchDoc.departmentId && String(currentBatchDoc.departmentId) !== String(resolvedDeptId)) {
        const correctBatch = await Batch.findOne({
          batchCode: currentBatchDoc.batchCode,
          departmentId: resolvedDeptId,
        });
        if (correctBatch) {
          resolvedBatchId = correctBatch._id;
        }
      }
    }

    const payload = {
      ...data,
      departmentId: resolvedDeptId || data.departmentId,
      courseId: resolvedCourseId || data.courseId,
      batchId: resolvedBatchId || data.batchId,
    };

    const assignment = await CourseAssignment.findOneAndUpdate(
      {
        courseId: payload.courseId,
        batchId: payload.batchId,
        section: payload.section,
        academicYear: payload.academicYear || '2026-2027',
      },
      payload,
      { new: true, upsert: true }
    )
      .populate('courseId', 'code title credits type')
      .populate({
        path: 'teacherId',
        select: 'userId designation officialEmail initials facultyCode departmentId',
        populate: [
          { path: 'userId', select: 'name email' },
          { path: 'departmentId', select: 'name shortCode' },
        ],
      })
      .populate('batchId', 'batchName batchCode currentSemester');

    // Clean up any stale or duplicate assignments for this course, batch, and section
    await CourseAssignment.deleteMany({
      _id: { $ne: assignment._id },
      courseId: payload.courseId,
      batchId: payload.batchId,
      section: payload.section,
    });

    // Auto-Enroll all active students currently belonging to this batch and section!
    const activeStudents = await StudentProfile.find({
      currentBatchId: payload.batchId,
      currentSection: payload.section,
      tenureStatus: 'ACTIVE',
    });

    for (const student of activeStudents) {
      await CourseRegistration.findOneAndUpdate(
        {
          courseAssignmentId: assignment._id,
          studentId: student._id,
        },
        {
          courseAssignmentId: assignment._id,
          studentId: student._id,
          registrationType: 'REGULAR',
          status: 'APPROVED',
        },
        { upsert: true }
      );
    }

    return {
      assignment,
      autoEnrolledCount: activeStudents.length,
    };
  }

  // Helper to cascade delete all records attached to assignments (prevents DB bloat and orphan records)
  static async cascadeDeleteAssignments(assignmentIds: mongoose.Types.ObjectId[]) {
    if (!assignmentIds || assignmentIds.length === 0) return { deletedCount: 0 };

    try {
      const { AttendanceSession } = await import('../../models/attendance/AttendanceSession.js');
      const { Assessment } = await import('../../models/attendance/Assessment.js');
      const { AssessmentMark } = await import('../../models/attendance/AssessmentMark.js');
      const { ClassRoutine } = await import('../../models/routine/ClassRoutine.js');
      const { ExamRoutine } = await import('../../models/routine/ExamRoutine.js');

      // 1. Find all assessments belonging to these assignments
      const assessments = await Assessment.find({ courseAssignmentId: { $in: assignmentIds } }).select('_id');
      const assessmentIds = assessments.map((a) => a._id);

      // 2. Delete all assessment marks first using assessmentIds (prevent orphan marks)
      if (assessmentIds.length > 0) {
        await AssessmentMark.deleteMany({ assessmentId: { $in: assessmentIds } });
        await Assessment.deleteMany({ _id: { $in: assessmentIds } });
      }

      // 3. Delete attendance sessions
      await AttendanceSession.deleteMany({ courseAssignmentId: { $in: assignmentIds } });

      // 4. Delete class and exam routines
      await ClassRoutine.deleteMany({ courseAssignmentId: { $in: assignmentIds } });
      await ExamRoutine.deleteMany({ courseAssignmentId: { $in: assignmentIds } });
    } catch (e) {
      console.warn('Error deleting related attendance/assessments/routines:', e);
    }

    // 5. Delete course registrations
    await CourseRegistration.deleteMany({ courseAssignmentId: { $in: assignmentIds } });

    // 6. Delete course assignments
    const delRes = await CourseAssignment.deleteMany({ _id: { $in: assignmentIds } });

    return { deletedCount: delRes.deletedCount };
  }

  // Delete single assignment by ID or details and clean up registrations, attendances, assessments
  static async deleteAssignment(
    assignmentId: string,
    details?: { deptCode?: string; batchNumber?: string; section?: string; courseCode?: string }
  ) {
    let targetIds: mongoose.Types.ObjectId[] = [];

    if (mongoose.Types.ObjectId.isValid(assignmentId)) {
      targetIds.push(new mongoose.Types.ObjectId(assignmentId));
    } else if (details && details.courseCode) {
      const cleanCode = details.courseCode.replace(/[\s-]+/g, '');
      const courses = await Course.find({
        code: new RegExp(`^${cleanCode.slice(0, 3)}[- ]?${cleanCode.slice(3)}`, 'i'),
      }).select('_id');
      const courseIds = courses.map((c) => c._id);

      let batchQuery: any = {};
      if (details.batchNumber) {
        const batchNum = details.batchNumber.replace(/\D/g, '');
        const batches = await Batch.find({
          $or: [
            { batchCode: new RegExp(batchNum, 'i') },
            { batchName: new RegExp(batchNum, 'i') },
          ],
        }).select('_id');
        batchQuery.batchId = { $in: batches.map((b) => b._id) };
      }

      let deptQuery: any = {};
      if (details.deptCode && details.deptCode !== 'ALL') {
        const dept = await Department.findOne({
          $or: [
            { shortCode: new RegExp(`^${details.deptCode}$`, 'i') },
            { name: new RegExp(details.deptCode, 'i') },
          ],
        });
        if (dept) deptQuery.departmentId = dept._id;
      }

      const found = await CourseAssignment.find({
        courseId: { $in: courseIds },
        ...batchQuery,
        ...deptQuery,
        ...(details.section ? { section: new RegExp(`^${details.section}$`, 'i') } : {}),
      }).select('_id');

      found.forEach((a) => targetIds.push(a._id));
    }

    if (targetIds.length === 0) {
      return { success: true, message: 'Assignment not found or already deleted' };
    }

    const { deletedCount } = await AssignmentService.cascadeDeleteAssignments(targetIds);

    return {
      success: true,
      deletedCount,
      message: 'Course assignment, attendances, assessments, and registrations removed cleanly.',
    };
  }

  // Delete all assignments for a given batch and section in a department
  static async deleteBatchAssignments(deptCode: string, batchNumber: string, section?: string) {
    let deptId: any = null;
    if (deptCode && deptCode !== 'ALL') {
      const dept = await Department.findOne({
        $or: [
          { shortCode: new RegExp(`^${deptCode}$`, 'i') },
          { name: new RegExp(deptCode, 'i') },
        ],
      });
      if (dept) deptId = dept._id;
    }

    const batchNum = batchNumber.replace(/\D/g, '');
    const batches = await Batch.find({
      $or: [
        { batchCode: new RegExp(batchNum, 'i') },
        { batchName: new RegExp(batchNum, 'i') },
      ],
    }).select('_id');
    const batchIds = batches.map((b) => b._id);

    let query: any = {
      batchId: { $in: batchIds },
    };
    if (deptId) query.departmentId = deptId;
    if (section) query.section = new RegExp(`^${section}$`, 'i');

    const assignments = await CourseAssignment.find(query).select('_id');
    const assignmentIds = assignments.map((a) => a._id);

    const { deletedCount } = await AssignmentService.cascadeDeleteAssignments(assignmentIds);

    return {
      success: true,
      deletedAssignmentsCount: deletedCount,
      message: `Removed ${deletedCount} course assignments and all associated records.`,
    };
  }

  // Get assignments by Department (any department code, ObjectId, or ALL)
  static async getByDepartment(departmentId: string) {
    let query: any = {};
    if (departmentId && departmentId !== 'ALL') {
      if (mongoose.Types.ObjectId.isValid(departmentId)) {
        query.departmentId = departmentId;
      } else {
        const dept = await Department.findOne({
          $or: [
            { shortCode: new RegExp(`^${departmentId}$`, 'i') },
            { name: new RegExp(departmentId, 'i') },
          ],
        });
        if (dept) {
          query.departmentId = dept._id;
        } else {
          return [];
        }
      }
    }

    return CourseAssignment.find(query)
      .populate('departmentId', 'name shortCode')
      .populate('courseId', 'code title credits type')
      .populate({
        path: 'teacherId',
        populate: [
          { path: 'userId', select: 'name email' },
          { path: 'departmentId', select: 'name shortCode' },
        ],
      })
      .populate('batchId', 'batchName batchCode currentSemester');
  }

  // Get assignments for a Teacher (resolves TeacherProfile ID, User ID, or initials)
  static async getByTeacher(teacherIdentifier: string) {
    let teacherProfileIds: any[] = [];
    if (mongoose.Types.ObjectId.isValid(teacherIdentifier)) {
      teacherProfileIds.push(new mongoose.Types.ObjectId(teacherIdentifier));
      const profiles = await TeacherProfile.find({
        $or: [
          { _id: teacherIdentifier },
          { userId: teacherIdentifier },
        ],
      }).select('_id');
      profiles.forEach((p) => {
        if (!teacherProfileIds.some((id) => id.toString() === p._id.toString())) {
          teacherProfileIds.push(p._id);
        }
      });
    } else {
      const profiles = await TeacherProfile.find({
        $or: [
          { initials: new RegExp(`^${teacherIdentifier}$`, 'i') },
          { officialEmail: new RegExp(`^${teacherIdentifier}$`, 'i') },
          { facultyCode: new RegExp(`^${teacherIdentifier}$`, 'i') },
        ],
      }).select('_id');
      profiles.forEach((p) => teacherProfileIds.push(p._id));
    }

    return CourseAssignment.find({ teacherId: { $in: teacherProfileIds } })
      .populate('departmentId', 'name shortCode')
      .populate('courseId', 'code title credits type')
      .populate({
        path: 'teacherId',
        populate: [
          { path: 'userId', select: 'name email' },
          { path: 'departmentId', select: 'name shortCode' },
        ],
      })
      .populate('batchId', 'batchName batchCode currentSemester');
  }

  // Delete all registrations, assignments, attendance, and assessments across departments or specific dept
  static async deleteAllRegistrationsAndAssignments(departmentId?: string) {
    let assignmentFilter: any = {};
    let isSpecificDept = false;

    if (departmentId && departmentId !== 'ALL') {
      if (mongoose.Types.ObjectId.isValid(departmentId)) {
        assignmentFilter.departmentId = departmentId;
        isSpecificDept = true;
      } else {
        const dept = await Department.findOne({
          $or: [
            { shortCode: new RegExp(`^${departmentId}$`, 'i') },
            { name: new RegExp(departmentId, 'i') },
          ],
        });
        if (dept) {
          assignmentFilter.departmentId = dept._id;
          isSpecificDept = true;
        }
      }
    }

    const assignments = await CourseAssignment.find(assignmentFilter).select('_id');
    const assignmentIds = assignments.map((a) => a._id);

    try {
      const { AttendanceSession } = await import('../../models/attendance/AttendanceSession.js');
      const { Assessment } = await import('../../models/attendance/Assessment.js');
      const { AssessmentMark } = await import('../../models/attendance/AssessmentMark.js');
      const { ClassRoutine } = await import('../../models/routine/ClassRoutine.js');
      const { ExamRoutine } = await import('../../models/routine/ExamRoutine.js');

      if (isSpecificDept && assignmentIds.length > 0) {
        // Cascade delete only records for these specific assignments
        const assessments = await Assessment.find({ courseAssignmentId: { $in: assignmentIds } }).select('_id');
        const assessmentIds = assessments.map((a) => a._id);
        if (assessmentIds.length > 0) {
          await AssessmentMark.deleteMany({ assessmentId: { $in: assessmentIds } });
          await Assessment.deleteMany({ _id: { $in: assessmentIds } });
        }
        await AttendanceSession.deleteMany({ courseAssignmentId: { $in: assignmentIds } });
        await ClassRoutine.deleteMany({ courseAssignmentId: { $in: assignmentIds } });
        await ExamRoutine.deleteMany({ courseAssignmentId: { $in: assignmentIds } });
        await CourseRegistration.deleteMany({ courseAssignmentId: { $in: assignmentIds } });
        await CourseAssignment.deleteMany({ _id: { $in: assignmentIds } });
      } else if (!isSpecificDept) {
        // Complete clean purge of all records across the database
        await AssessmentMark.deleteMany({});
        await Assessment.deleteMany({});
        await AttendanceSession.deleteMany({});
        await ClassRoutine.deleteMany({});
        await ExamRoutine.deleteMany({});
        await CourseRegistration.deleteMany({});
        await CourseAssignment.deleteMany({});
      }
    } catch (e) {
      console.warn('Error during complete cascade purge:', e);
      if (!isSpecificDept) {
        await CourseRegistration.deleteMany({});
        await CourseAssignment.deleteMany({});
      }
    }

    return {
      success: true,
      deletedAssignmentsCount: assignmentIds.length,
      message: 'All course registrations, assignments, attendance, assessments, and marks deleted cleanly.',
    };
  }
}












