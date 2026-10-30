import { ExamRoutine, IExamRoutine } from '../../models/routine/ExamRoutine.js';

export class ExamRoutineService {
  /**
   * Upsert a single exam slot.
   * Validates for: room conflict, batch conflict, and duplicate course+examType.
   */
  static async upsertExamSlot(data: {
    departmentId: string;
    batchId: string;
    section: string;
    courseAssignmentId: string;
    roomId: string;
    examDate: string;
    startTime: string;
    endTime: string;
    examType: IExamRoutine['examType'];
    invigilatorId?: string | null;
    semesterNumber: number;
    academicYear?: string;
    status?: IExamRoutine['status'];
  }) {
    const examDateObj = new Date(data.examDate);

    // --- Room Conflict Check ---
    const roomConflict = await ExamRoutine.findOne({
      roomId: data.roomId,
      examDate: examDateObj,
      status: { $ne: 'CANCELLED' },
      // Overlapping if: existing.startTime < new.endTime AND existing.endTime > new.startTime
      startTime: { $lt: data.endTime },
      endTime: { $gt: data.startTime },
      // Exclude the same entry if updating
      $nor: [{ courseAssignmentId: data.courseAssignmentId, examType: data.examType }],
    });
    if (roomConflict) {
      throw new Error(
        `Room conflict: Room is already booked on ${data.examDate} from ${roomConflict.startTime} to ${roomConflict.endTime}`
      );
    }

    // --- Batch+Section Conflict Check ---
    const batchConflict = await ExamRoutine.findOne({
      batchId: data.batchId,
      section: data.section,
      examDate: examDateObj,
      status: { $ne: 'CANCELLED' },
      startTime: { $lt: data.endTime },
      endTime: { $gt: data.startTime },
      $nor: [{ courseAssignmentId: data.courseAssignmentId, examType: data.examType }],
    });
    if (batchConflict) {
      throw new Error(
        `Batch conflict: This batch already has an exam on ${data.examDate} at that time`
      );
    }

    const payload = {
      departmentId: data.departmentId,
      batchId: data.batchId,
      section: data.section,
      courseAssignmentId: data.courseAssignmentId,
      roomId: data.roomId,
      examDate: examDateObj,
      startTime: data.startTime,
      endTime: data.endTime,
      examType: data.examType,
      invigilatorId: data.invigilatorId || null,
      semesterNumber: data.semesterNumber,
      academicYear: data.academicYear || '2026-2027',
      status: data.status || 'DRAFT',
    };

    const exam = await ExamRoutine.findOneAndUpdate(
      { courseAssignmentId: data.courseAssignmentId, examType: data.examType },
      payload,
      { new: true, upsert: true }
    )
      .populate('courseAssignmentId', 'courseId semesterNumber')
      .populate('roomId', 'roomCode title capacity')
      .populate('batchId', 'batchName batchCode currentSemester')
      .populate('invigilatorId');

    return exam;
  }

  /** Delete an exam slot */
  static async deleteExamSlot(examRoutineId: string) {
    const result = await ExamRoutine.findByIdAndDelete(examRoutineId);
    if (!result) throw new Error('Exam routine entry not found');
    return result;
  }

  /** Get full department exam schedule, grouped by batch/semester */
  static async getDepartmentExamSchedule(departmentId: string, filters?: {
    semesterNumber?: number;
    batchId?: string;
    status?: string;
    academicYear?: string;
  }) {
    const query: Record<string, any> = { departmentId };
    if (filters?.semesterNumber) query.semesterNumber = filters.semesterNumber;
    if (filters?.batchId) query.batchId = filters.batchId;
    if (filters?.status) query.status = filters.status;
    if (filters?.academicYear) query.academicYear = filters.academicYear;

    return ExamRoutine.find(query)
      .populate({
        path: 'courseAssignmentId',
        populate: [
          { path: 'courseId', select: 'code title credits type' },
          { path: 'teacherId', populate: { path: 'userId', select: 'name' } },
        ],
      })
      .populate('roomId', 'roomCode title capacity')
      .populate('batchId', 'batchName batchCode currentSemester')
      .sort({ examDate: 1, startTime: 1 });
  }

  /** Get student-specific exam schedule */
  static async getStudentExamSchedule(batchId: string, section: string, semesterNumber?: number) {
    const query: Record<string, any> = {
      batchId,
      section,
      status: 'PUBLISHED',
    };
    if (semesterNumber) query.semesterNumber = semesterNumber;

    return ExamRoutine.find(query)
      .populate({
        path: 'courseAssignmentId',
        populate: { path: 'courseId', select: 'code title credits type' },
      })
      .populate('roomId', 'roomCode title')
      .sort({ examDate: 1, startTime: 1 });
  }

  /** Get teacher's exam invigilation schedule */
  static async getTeacherExamSchedule(teacherProfileId: string) {
    return ExamRoutine.find({ invigilatorId: teacherProfileId, status: 'PUBLISHED' })
      .populate({
        path: 'courseAssignmentId',
        populate: { path: 'courseId', select: 'code title' },
      })
      .populate('batchId', 'batchName batchCode')
      .populate('roomId', 'roomCode title')
      .sort({ examDate: 1, startTime: 1 });
  }

  /** Bulk publish all DRAFT exams for a department + semester */
  static async bulkPublish(departmentId: string, semesterNumber: number, academicYear: string) {
    const result = await ExamRoutine.updateMany(
      { departmentId, semesterNumber, academicYear, status: 'DRAFT' },
      { $set: { status: 'PUBLISHED' } }
    );
    return { published: result.modifiedCount };
  }
}
