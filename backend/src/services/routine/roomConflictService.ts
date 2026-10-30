import { ClassRoutine } from '../../models/routine/ClassRoutine.js';
import { CourseAssignment } from '../../models/academics/CourseAssignment.js';

export class RoomConflictService {
  // Check room conflict
  static async checkRoomConflict(
    roomId: string,
    dayOfWeek: string,
    startTime: string,
    excludeRoutineId?: string
  ) {
    const filter: any = {
      roomId,
      dayOfWeek,
      startTime,
    };
    if (excludeRoutineId) {
      filter._id = { $ne: excludeRoutineId };
    }

    const conflict = await ClassRoutine.findOne(filter)
      .populate('courseAssignmentId')
      .populate('roomId', 'roomNumber');

    if (conflict) {
      return {
        hasConflict: true,
        reason: `Room ${(conflict.roomId as any)?.roomNumber} is already occupied on ${dayOfWeek} at ${startTime}`,
      };
    }

    return { hasConflict: false };
  }

  // Check teacher conflict
  static async checkTeacherConflict(
    teacherId: string,
    dayOfWeek: string,
    startTime: string,
    excludeRoutineId?: string
  ) {
    // Find all course assignments for this teacher
    const teacherAssignments = await CourseAssignment.find({ teacherId }).select('_id');
    const assignmentIds = teacherAssignments.map((a) => a._id);

    const filter: any = {
      courseAssignmentId: { $in: assignmentIds },
      dayOfWeek,
      startTime,
    };
    if (excludeRoutineId) {
      filter._id = { $ne: excludeRoutineId };
    }

    const conflict = await ClassRoutine.findOne(filter);
    if (conflict) {
      return {
        hasConflict: true,
        reason: `Teacher is already taking another class on ${dayOfWeek} at ${startTime}`,
      };
    }

    return { hasConflict: false };
  }
}
