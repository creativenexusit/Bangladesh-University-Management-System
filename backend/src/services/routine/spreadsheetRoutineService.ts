import mongoose from 'mongoose';
import { ClassRoutine } from '../../models/routine/ClassRoutine.js';
import { Department } from '../../models/infrastructure/Department.js';
import { Batch } from '../../models/infrastructure/Batch.js';
import { Room } from '../../models/infrastructure/Room.js';
import { TeacherProfile } from '../../models/identity/TeacherProfile.js';
import { CourseAssignment } from '../../models/academics/CourseAssignment.js';
import { PushDispatchService } from './pushDispatchService.js';

export class SpreadsheetRoutineService {
  // Save or update routine cell directly from in-app spreadsheet
  static async updateRoutineSlot(data: any) {
    const routineId = data.routineId || data.id || data._id;

    // 1. Resolve Department
    let departmentId = data.departmentId;
    let deptCode = (data.deptCode || 'CSE').toUpperCase().trim();
    if (!departmentId || !mongoose.Types.ObjectId.isValid(departmentId)) {
      const deptDoc = await Department.findOne({
        $or: [
          { shortCode: new RegExp(`^${deptCode}$`, 'i') },
          { name: new RegExp(deptCode, 'i') },
        ],
      });
      if (deptDoc) {
        departmentId = deptDoc._id;
        deptCode = deptDoc.shortCode || deptCode;
      }
    }

    // 2. Resolve Batch
    let batchId = data.batchId;
    const batch = (data.batch || '').toString().trim();
    if ((!batchId || !mongoose.Types.ObjectId.isValid(batchId)) && batch) {
      const batchDoc = await Batch.findOne({
        $or: [
          { batchCode: batch },
          { batchName: new RegExp(`Batch ${batch}`, 'i') },
          { batchName: batch },
        ],
      });
      if (batchDoc) {
        batchId = batchDoc._id;
      }
    }

    // 3. Resolve Room
    let roomId = data.roomId;
    const roomCode = (data.roomCode || '').toString().trim();
    if ((!roomId || !mongoose.Types.ObjectId.isValid(roomId)) && roomCode) {
      const roomDoc = await Room.findOne({
        $or: [
          { roomNumber: roomCode },
          { roomCode: roomCode },
          { title: new RegExp(roomCode, 'i') },
        ],
      });
      if (roomDoc) {
        roomId = roomDoc._id;
      }
    }

    // 4. Resolve Teacher Profile
    let teacherId = data.teacherId;
    const teacherName = (data.teacherName || '').toString().trim();
    const teacherCode = (data.teacherCode || '').toString().toUpperCase().trim();
    if ((!teacherId || !mongoose.Types.ObjectId.isValid(teacherId)) && (teacherName || teacherCode)) {
      const teacherDoc = await TeacherProfile.findOne({
        $or: [
          ...(teacherCode ? [{ initials: teacherCode }] : []),
          ...(teacherName ? [{ designation: new RegExp(teacherName, 'i') }] : []),
        ],
      }).populate('userId');

      if (teacherDoc) {
        teacherId = teacherDoc._id;
      }
    }

    const payload: any = {
      departmentId: mongoose.Types.ObjectId.isValid(departmentId) ? departmentId : undefined,
      deptCode,
      departmentName: data.department || data.departmentName || `${deptCode} Department`,
      batchId: mongoose.Types.ObjectId.isValid(batchId) ? batchId : undefined,
      batch: batch || '65',
      section: (data.section || 'A').toUpperCase().trim(),
      courseCode: (data.courseCode || '').toUpperCase().trim(),
      courseTitle: (data.courseTitle || data.courseCode || '').trim(),
      teacherName: teacherName || 'Faculty',
      teacherCode,
      teacherId: mongoose.Types.ObjectId.isValid(teacherId) ? teacherId : undefined,
      roomId: mongoose.Types.ObjectId.isValid(roomId) ? roomId : undefined,
      roomCode: roomCode || 'Room TBA',
      floor: data.floor || 'Level-1',
      dayOfWeek: data.dayOfWeek || 'Sunday',
      startTime: data.startTime || '8:00 AM',
      endTime: data.endTime || '9:20 AM',
      slotId: data.slotId || '',
      colorTag: data.colorTag || '#00E676',
    };

    if (data.courseAssignmentId && mongoose.Types.ObjectId.isValid(data.courseAssignmentId)) {
      payload.courseAssignmentId = data.courseAssignmentId;
    }

    let routine;
    if (routineId && mongoose.Types.ObjectId.isValid(routineId)) {
      routine = await ClassRoutine.findByIdAndUpdate(routineId, payload, { new: true });
    } else {
      // Find existing slot with same room, day, and time or slotId to avoid duplicate conflicts
      const existing = await ClassRoutine.findOne({
        roomCode: payload.roomCode,
        dayOfWeek: payload.dayOfWeek,
        $or: [
          { startTime: payload.startTime },
          ...(payload.slotId ? [{ slotId: payload.slotId }] : []),
        ],
      });

      if (existing) {
        routine = await ClassRoutine.findByIdAndUpdate(existing._id, payload, { new: true });
      } else {
        routine = await ClassRoutine.create(payload);
      }
    }

    // Trigger targeted web push notice if batchId is valid
    if (payload.batchId) {
      try {
        await PushDispatchService.sendTargetedBatchAlert(payload.batchId.toString(), payload.section, {
          title: '⚠️ Class Routine Updated',
          body: `${payload.courseCode} scheduled in ${payload.roomCode} on ${payload.dayOfWeek} at ${payload.startTime}.`,
        });
      } catch {}
    }

    return routine;
  }

  // Delete routine slot
  static async deleteRoutineSlot(id: string) {
    if (mongoose.Types.ObjectId.isValid(id)) {
      return ClassRoutine.findByIdAndDelete(id);
    }
    return ClassRoutine.findOneAndDelete({
      $or: [{ _id: id }, { slotId: id }],
    });
  }

  // Get full department routine for the in-app spreadsheet grid
  static async getDepartmentSpreadsheet(departmentParam?: string) {
    const filter: any = {};
    if (departmentParam && departmentParam !== 'ALL' && departmentParam !== 'all') {
      if (mongoose.Types.ObjectId.isValid(departmentParam)) {
        const deptDoc = await Department.findById(departmentParam).select('shortCode name');
        const shortCode = deptDoc?.shortCode;
        filter.$or = [
          { departmentId: new mongoose.Types.ObjectId(departmentParam) },
          ...(shortCode ? [{ deptCode: new RegExp(`^${shortCode.trim()}$`, 'i') }] : []),
        ];
      } else {
        filter.deptCode = new RegExp(`^${departmentParam.trim()}$`, 'i');
      }
    }

    return ClassRoutine.find(filter)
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
      })
      .sort({ dayOfWeek: 1, startTime: 1 });
  }

  // Get personalized routine for a student (based on currentBatchId / batchCode & currentSection)
  static async getStudentPersonalizedRoutine(params: {
    batchId?: string;
    batch?: string;
    deptCode?: string;
    section?: string;
  }) {
    const filter: any = {};

    if (params.batchId && mongoose.Types.ObjectId.isValid(params.batchId)) {
      filter.$or = [
        { batchId: params.batchId },
        ...(params.batch ? [{ batch: params.batch.replace(/\D/g, '') }] : []),
      ];
    } else if (params.batch) {
      const cleanBatch = params.batch.toString().replace(/\D/g, '');
      filter.batch = cleanBatch || params.batch;
    }

    if (params.deptCode && params.deptCode !== 'ALL') {
      filter.deptCode = new RegExp(`^${params.deptCode.trim()}$`, 'i');
    }

    if (params.section && params.section !== 'ALL') {
      const cleanSec = params.section.trim().toUpperCase();
      filter.$or = [{ section: cleanSec }, { section: 'ALL' }];
    }

    return ClassRoutine.find(filter)
      .populate('roomId', 'roomNumber floor')
      .populate('batchId', 'batchName batchCode')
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
      .sort({ dayOfWeek: 1, startTime: 1 });
  }

  // Get personalized schedule for teacher
  static async getTeacherSchedule(teacherIdentifier: string) {
    const clean = (teacherIdentifier || '').trim();
    const filter: any = {
      $or: [
        { teacherName: new RegExp(clean, 'i') },
        { teacherCode: new RegExp(`^${clean}$`, 'i') },
      ],
    };

    if (mongoose.Types.ObjectId.isValid(clean)) {
      filter.$or.push({ teacherId: clean });
      filter.$or.push({ proxyTeacherId: clean });
    }

    return ClassRoutine.find(filter)
      .populate('roomId', 'roomNumber floor')
      .populate('batchId', 'batchName batchCode')
      .populate({
        path: 'courseAssignmentId',
        populate: { path: 'courseId', select: 'code title' },
      })
      .sort({ dayOfWeek: 1, startTime: 1 });
  }
}
