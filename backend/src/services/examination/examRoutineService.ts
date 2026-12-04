import { ExamRoutine, IExamRoutine } from '../../models/examination/ExamRoutine.js';
import mongoose from 'mongoose';

export class ExamRoutineService {
  /**
   * Upsert a single exam slot (pure DB, no synthetic demo data).
   */
  static async upsertExamSlot(data: any) {
    const examDateObj = data.examDate ? new Date(data.examDate) : new Date();

    const payload: any = {
      departmentCode: (data.departmentCode || data.deptCode || 'CSE').toUpperCase(),
      institution: data.institution || 'BU',
      examTitle: data.examTitle || 'Mid Term Exam Routine, Fall 2026',
      term: data.term || 'Fall 2026',
      academicYear: data.academicYear || '2026-2027',
      academicSystem: data.academicSystem || 'Trimester',
      sessionType: data.sessionType || (data.examType === 'FINAL' ? 'Final' : 'Midterm'),
      examType: data.examType || (data.sessionType === 'Final' ? 'FINAL' : 'MIDTERM'),
      dayNumber: data.dayNumber || 'Day 01',
      examDate: examDateObj,
      examDateStr: data.examDateStr || data.examDate || '',
      dayOfWeek: data.dayOfWeek || '',
      programType: data.programType || 'Day Program',
      timeSlot: data.timeSlot || '10:00 AM - 11:30 AM',
      startTime: data.startTime || (data.timeSlot ? data.timeSlot.split('-')[0]?.trim() : '10:00'),
      endTime: data.endTime || (data.timeSlot ? data.timeSlot.split('-')[1]?.trim() : '11:30'),
      batch: String(data.batch || '').trim(),
      section: String(data.section || '').trim().toUpperCase(),
      courseCode: String(data.courseCode || '').trim().toUpperCase(),
      courseTitle: String(data.courseTitle || '').trim(),
      roomCode: String(data.roomCode || '').trim(),
      invigilator: String(data.invigilator || '').trim(),
      invigilatorCode: String(data.invigilatorCode || '').trim().toUpperCase(),
      coInvigilators: String(data.coInvigilators || '').trim(),
      studentCount: Number(data.studentCount) || 0,
      colorTag: data.colorTag || '#00c000',
      status: data.status || 'PUBLISHED',
    };

    if (data.departmentId && mongoose.Types.ObjectId.isValid(data.departmentId)) {
      payload.departmentId = new mongoose.Types.ObjectId(data.departmentId);
    }
    if (data.batchId && mongoose.Types.ObjectId.isValid(data.batchId)) {
      payload.batchId = new mongoose.Types.ObjectId(data.batchId);
    }
    if (data.roomId && mongoose.Types.ObjectId.isValid(data.roomId)) {
      payload.roomId = new mongoose.Types.ObjectId(data.roomId);
    }
    if (data.invigilatorId && mongoose.Types.ObjectId.isValid(data.invigilatorId)) {
      payload.invigilatorId = new mongoose.Types.ObjectId(data.invigilatorId);
    }

    const id = data.id || data._id;
    if (id && mongoose.Types.ObjectId.isValid(id)) {
      return ExamRoutine.findByIdAndUpdate(id, payload, { new: true });
    }

    return ExamRoutine.create(payload);
  }

  /** Delete an exam slot */
  static async deleteExamSlot(id: string) {
    const result = await ExamRoutine.findByIdAndDelete(id);
    if (!result) throw new Error('Exam routine slot not found');
    return result;
  }

  /** Get all exam routines with flexible filters */
  static async getAllExamRoutines(filters?: {
    deptCode?: string;
    departmentId?: string;
    term?: string;
    sessionType?: string;
    date?: string;
    batch?: string;
    status?: string;
  }) {
    const query: Record<string, any> = {};
    if (filters?.deptCode && filters.deptCode !== 'ALL') {
      query.departmentCode = new RegExp(`^${filters.deptCode.trim()}$`, 'i');
    }
    if (filters?.departmentId && mongoose.Types.ObjectId.isValid(filters.departmentId)) {
      query.departmentId = filters.departmentId;
    }
    if (filters?.term && filters.term !== 'ALL') {
      query.term = filters.term;
    }
    if (filters?.sessionType && filters.sessionType !== 'ALL') {
      query.sessionType = new RegExp(`^${filters.sessionType.trim()}$`, 'i');
    }
    if (filters?.batch && filters.batch !== 'ALL') {
      query.batch = String(filters.batch).trim();
    }
    if (filters?.status) {
      query.status = filters.status;
    }

    return ExamRoutine.find(query).sort({ examDate: 1, startTime: 1, roomCode: 1 });
  }

  /** Get department exam schedule */
  static async getDepartmentExamSchedule(departmentIdOrCode: string, filters?: any) {
    const query: Record<string, any> = {};

    if (mongoose.Types.ObjectId.isValid(departmentIdOrCode)) {
      query.$or = [
        { departmentId: new mongoose.Types.ObjectId(departmentIdOrCode) },
        { departmentCode: new RegExp(`^${departmentIdOrCode.trim()}$`, 'i') },
      ];
    } else {
      query.departmentCode = new RegExp(`^${departmentIdOrCode.trim()}$`, 'i');
    }

    if (filters?.batch && filters.batch !== 'ALL') query.batch = String(filters.batch).trim();
    if (filters?.status) query.status = filters.status;
    if (filters?.term && filters.term !== 'ALL') query.term = filters.term;
    if (filters?.sessionType && filters.sessionType !== 'ALL') query.sessionType = new RegExp(`^${filters.sessionType.trim()}$`, 'i');

    return ExamRoutine.find(query).sort({ examDate: 1, startTime: 1, roomCode: 1 });
  }

  /** Get student-specific exam schedule */
  static async getStudentExamSchedule(batch: string, section?: string, deptCode?: string) {
    const cleanBatch = String(batch).replace(/\D/g, '') || String(batch).trim();
    const query: Record<string, any> = {
      batch: cleanBatch,
      status: { $ne: 'CANCELLED' },
    };
    if (section && section !== 'ALL') {
      query.section = new RegExp(`^${section.trim()}$`, 'i');
    }
    if (deptCode && deptCode !== 'ALL') {
      query.departmentCode = new RegExp(`^${deptCode.trim()}$`, 'i');
    }

    return ExamRoutine.find(query).sort({ examDate: 1, startTime: 1 });
  }

  /** Get teacher's exam invigilation schedule */
  static async getTeacherExamSchedule(teacherIdentifier: string) {
    const query: Record<string, any> = {
      status: { $ne: 'CANCELLED' },
      $or: [
        { invigilator: new RegExp(teacherIdentifier.trim(), 'i') },
        { invigilatorCode: new RegExp(teacherIdentifier.trim(), 'i') },
        { coInvigilators: new RegExp(teacherIdentifier.trim(), 'i') },
      ],
    };

    if (mongoose.Types.ObjectId.isValid(teacherIdentifier)) {
      query.$or.push({ invigilatorId: new mongoose.Types.ObjectId(teacherIdentifier) });
    }

    return ExamRoutine.find(query).sort({ examDate: 1, startTime: 1 });
  }

  /** Bulk upsert list */
  static async bulkSeedFromList(items: any[]) {
    let inserted = 0;
    for (const item of items) {
      await this.upsertExamSlot(item);
      inserted++;
    }
    return { count: inserted };
  }

  /** Bulk publish all DRAFT exams */
  static async bulkPublish(departmentCode: string, term?: string, sessionType?: string) {
    const query: Record<string, any> = {
      departmentCode: new RegExp(`^${departmentCode.trim()}$`, 'i'),
      status: 'DRAFT',
    };
    if (term) query.term = term;
    if (sessionType) query.sessionType = sessionType;

    const result = await ExamRoutine.updateMany(query, { $set: { status: 'PUBLISHED' } });
    return { published: result.modifiedCount };
  }
}
export default ExamRoutineService;

