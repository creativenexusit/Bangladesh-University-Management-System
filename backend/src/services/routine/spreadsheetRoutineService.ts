import { ClassRoutine } from '../../models/routine/ClassRoutine.js';
import { RoomConflictService } from './roomConflictService.js';
import { PushDispatchService } from './pushDispatchService.js';
import { CourseAssignment } from '../../models/academics/CourseAssignment.js';
import { Room } from '../../models/infrastructure/Room.js';

export class SpreadsheetRoutineService {
  // Save or update routine cell directly from in-app spreadsheet
  static async updateRoutineSlot(data: {
    routineId?: string;
    departmentId: string;
    batchId: string;
    section: string;
    courseAssignmentId: string;
    roomId: string;
    dayOfWeek: any;
    startTime: string;
    endTime: string;
    proxyTeacherId?: string | null;
  }) {
    // 1. Conflict Validation
    const roomCheck = await RoomConflictService.checkRoomConflict(
      data.roomId,
      data.dayOfWeek,
      data.startTime,
      data.routineId
    );
    if (roomCheck.hasConflict) {
      throw new Error(roomCheck.reason);
    }

    const assignment = await CourseAssignment.findById(data.courseAssignmentId);
    if (!assignment) throw new Error('Course Assignment not found');

    const teacherToCheck = data.proxyTeacherId || assignment.teacherId.toString();
    const teacherCheck = await RoomConflictService.checkTeacherConflict(
      teacherToCheck,
      data.dayOfWeek,
      data.startTime,
      data.routineId
    );
    if (teacherCheck.hasConflict) {
      throw new Error(teacherCheck.reason);
    }

    // Check if room or teacher changed compared to existing routine for targeted push notification
    let isChanged = false;
    if (data.routineId) {
      const existing = await ClassRoutine.findById(data.routineId);
      if (
        existing &&
        (existing.roomId.toString() !== data.roomId ||
          existing.proxyTeacherId?.toString() !== data.proxyTeacherId)
      ) {
        isChanged = true;
      }
    }

    const routine = data.routineId
      ? await ClassRoutine.findByIdAndUpdate(data.routineId, data, { new: true })
      : await ClassRoutine.create(data);

    // 2. Automated Cascade: If room changed or proxy appointed, trigger targeted Web Push!
    if (isChanged || data.proxyTeacherId) {
      const room = await Room.findById(data.roomId);
      await PushDispatchService.sendTargetedBatchAlert(data.batchId, data.section, {
        title: '⚠️ Class Schedule Notice',
        body: `Class room updated to ${room?.roomNumber || 'new room'} on ${data.dayOfWeek} at ${data.startTime}.`,
      });
    }

    return routine;
  }

  // Get full department routine for the in-app spreadsheet grid
  static async getDepartmentSpreadsheet(departmentId: string) {
    return ClassRoutine.find({ departmentId })
      .populate('roomId', 'roomNumber floor buildingName')
      .populate('batchId', 'batchName batchCode currentSemester')
      .populate({
        path: 'courseAssignmentId',
        populate: [
          { path: 'courseId', select: 'code title credits type' },
          {
            path: 'teacherId',
            populate: { path: 'userId', select: 'name email' },
          },
        ],
      })
      .populate({
        path: 'proxyTeacherId',
        populate: { path: 'userId', select: 'name email' },
      });
  }

  // Get personalized routine for a student (based on currentBatchId & currentSection)
  static async getStudentPersonalizedRoutine(currentBatchId: string, currentSection: string) {
    return ClassRoutine.find({
      batchId: currentBatchId,
      $or: [{ section: currentSection }, { section: 'ALL' }],
    })
      .populate('roomId', 'roomNumber floor')
      .populate({
        path: 'courseAssignmentId',
        populate: [
          { path: 'courseId', select: 'code title credits' },
          {
            path: 'teacherId',
            populate: { path: 'userId', select: 'name email' },
          },
        ],
      })
      .populate({
        path: 'proxyTeacherId',
        populate: { path: 'userId', select: 'name email' },
      })
      .sort({ dayOfWeek: 1, startTime: 1 });
  }

  // Get personalized schedule for teacher
  static async getTeacherSchedule(teacherProfileId: string) {
    const assignments = await CourseAssignment.find({ teacherId: teacherProfileId }).select('_id');
    const assignmentIds = assignments.map((a) => a._id);

    return ClassRoutine.find({
      $or: [
        { courseAssignmentId: { $in: assignmentIds } },
        { proxyTeacherId: teacherProfileId },
      ],
    })
      .populate('roomId', 'roomNumber floor')
      .populate('batchId', 'batchName batchCode')
      .populate({
        path: 'courseAssignmentId',
        populate: { path: 'courseId', select: 'code title' },
      })
      .sort({ dayOfWeek: 1, startTime: 1 });
  }
}
