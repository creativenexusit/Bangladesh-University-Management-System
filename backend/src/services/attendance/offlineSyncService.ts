import { AttendanceSession } from '../../models/attendance/AttendanceSession.js';
import { CourseRegistration } from '../../models/academics/CourseRegistration.js';
import { StudentProfile } from '../../models/identity/StudentProfile.js';

export class OfflineSyncService {
  // Idempotent Ingestion of Attendance Sessions from Offline Engine
  static async ingestSession(data: {
    sessionUUID: string;
    courseAssignmentId: string;
    date: Date;
    slot: string;
    topic?: string;
    absentStudentIds: string[]; // Compact absent-only Roll/IDs
    totalStudents: number;
    takenByTeacherId: string;
    isProxy?: boolean;
  }) {
    // Check if sessionUUID already exists in DB (Idempotency check prevents duplicate submission)
    const existing = await AttendanceSession.findOne({ sessionUUID: data.sessionUUID });
    if (existing) {
      return {
        isDuplicate: true,
        message: 'Session already synced previously',
        session: existing,
      };
    }

    const session = await AttendanceSession.create({
      ...data,
      syncStatus: 'SYNCED',
    });

    return {
      isDuplicate: false,
      message: 'Attendance session successfully synced and recorded',
      session,
    };
  }

  // Calculate cumulative attendance percentage for a student in a course assignment
  static async getStudentAttendancePercentage(courseAssignmentId: string, studentRoll: string) {
    const totalSessions = await AttendanceSession.countDocuments({ courseAssignmentId });
    if (totalSessions === 0) return 100;

    const absentCount = await AttendanceSession.countDocuments({
      courseAssignmentId,
      absentStudentIds: studentRoll,
    });

    const attendedCount = totalSessions - absentCount;
    const percentage = (attendedCount / totalSessions) * 100;

    return {
      totalClassesHeld: totalSessions,
      attendedClasses: attendedCount,
      percentage: Number(percentage.toFixed(1)),
    };
  }

  // Get all attendance sessions for a course assignment
  static async getCourseSessions(courseAssignmentId: string) {
    return AttendanceSession.find({ courseAssignmentId })
      .populate('takenByTeacherId', 'name email')
      .sort({ date: -1 });
  }
}
