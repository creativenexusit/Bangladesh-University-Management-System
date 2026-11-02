import mongoose, { Document, Schema } from 'mongoose';

export interface IClassRoutine extends Document {
  departmentId?: mongoose.Types.ObjectId | null;
  deptCode: string;
  departmentName?: string;
  batchId?: mongoose.Types.ObjectId | null;
  batch: string;
  section: string;
  courseAssignmentId?: mongoose.Types.ObjectId | null;
  courseCode: string;
  courseTitle: string;
  teacherId?: mongoose.Types.ObjectId | null;
  teacherName: string;
  teacherCode?: string;
  roomId?: mongoose.Types.ObjectId | null;
  roomCode: string;
  floor?: string;
  dayOfWeek: 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string;
  endTime: string;
  slotId?: string;
  colorTag?: string;
  proxyTeacherId?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const classRoutineSchema = new Schema<IClassRoutine>(
  {
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', default: null, index: true },
    deptCode: { type: String, default: 'CSE', index: true },
    departmentName: { type: String, default: '' },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', default: null, index: true },
    batch: { type: String, required: true, index: true },
    section: { type: String, required: true, default: 'A', index: true },
    courseAssignmentId: {
      type: Schema.Types.ObjectId,
      ref: 'CourseAssignment',
      default: null,
      index: true,
    },
    courseCode: { type: String, required: true, index: true },
    courseTitle: { type: String, required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: 'TeacherProfile', default: null },
    teacherName: { type: String, required: true, index: true },
    teacherCode: { type: String, default: '', index: true },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', default: null, index: true },
    roomCode: { type: String, required: true, index: true },
    floor: { type: String, default: 'Level-1' },
    dayOfWeek: {
      type: String,
      enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true,
      index: true,
    },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    slotId: { type: String, default: '' },
    colorTag: { type: String, default: '#00E676' },
    proxyTeacherId: { type: Schema.Types.ObjectId, ref: 'TeacherProfile', default: null },
  },
  { timestamps: true }
);

// Compound indexes for fast lookups & conflict checking
classRoutineSchema.index({ deptCode: 1, batch: 1, section: 1 });
classRoutineSchema.index({ dayOfWeek: 1, roomCode: 1, startTime: 1 });
classRoutineSchema.index({ teacherName: 1 });
classRoutineSchema.index({ teacherCode: 1 });

export const ClassRoutine = mongoose.model<IClassRoutine>('ClassRoutine', classRoutineSchema);
