import { AdmitCard } from '../../models/examination/AdmitCard.js';
import { StudentProfile } from '../../models/identity/StudentProfile.js';
import { AttendanceSession } from '../../models/attendance/AttendanceSession.js';
import { CourseRegistration } from '../../models/academics/CourseRegistration.js';

export class AdmitCardService {
  // Generate or evaluate digital Admit Card for a student based on 80% attendance
  static async evaluateAdmitCard(studentProfileId: string, semesterNumber: number, academicYear: string) {
    const student = await StudentProfile.findById(studentProfileId);
    if (!student) throw new Error('Student not found');

    // 1. Find all courses the student is enrolled in for this semester
    const registrations = await CourseRegistration.find({
      studentId: studentProfileId,
      status: 'APPROVED',
    }).populate('courseAssignmentId');

    let totalClasses = 0;
    let totalAbsent = 0;

    for (const reg of registrations) {
      const assignmentId = (reg.courseAssignmentId as any)._id;
      const classCount = await AttendanceSession.countDocuments({ courseAssignmentId: assignmentId });
      const absentCount = await AttendanceSession.countDocuments({
        courseAssignmentId: assignmentId,
        absentStudentIds: student.studentId,
      });

      totalClasses += classCount;
      totalAbsent += absentCount;
    }

    const attendedClasses = totalClasses - totalAbsent;
    const attendancePercentage =
      totalClasses > 0 ? Number(((attendedClasses / totalClasses) * 100).toFixed(1)) : 100;

    // 80% Rule Gate: Must be >= 80% to be eligible
    const isEligible = attendancePercentage >= 80;
    const barcode = `DC-${student.studentId}-SEM${semesterNumber}-${Date.now().toString().slice(-4)}`;

    const admitCard = await AdmitCard.findOneAndUpdate(
      {
        studentId: studentProfileId,
        semesterNumber,
        academicYear,
      },
      {
        studentId: studentProfileId,
        departmentId: student.departmentId,
        semesterNumber,
        academicYear,
        attendancePercentage,
        isEligible,
        barcode,
      },
      { upsert: true, new: true }
    ).populate('studentId').populate('departmentId', 'name shortCode');

    return admitCard;
  }

  // Coordinator Override for medical or special approval
  static async coordinatorOverride(
    admitCardId: string,
    approved: boolean,
    overrideReason: string
  ) {
    return AdmitCard.findByIdAndUpdate(
      admitCardId,
      {
        coordinatorOverride: approved,
        overrideReason,
        isEligible: approved ? true : false,
      },
      { new: true }
    );
  }

  // Get Admit Card for a student
  static async getStudentAdmitCard(studentProfileId: string) {
    return AdmitCard.findOne({ studentId: studentProfileId })
      .populate('departmentId', 'name shortCode')
      .populate({
        path: 'studentId',
        populate: [
          { path: 'userId', select: 'name email' },
          { path: 'currentBatchId', select: 'batchName batchCode' },
        ],
      })
      .sort({ createdAt: -1 });
  }
}
