import mongoose, { Document, Schema } from 'mongoose';

export interface IClassRoutine extends Document {
  departmentId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  section: string;
  courseAssignmentId: mongoose.Types.ObjectId;
  roomId: mongoose.Types.ObjectId;
  dayOfWeek: 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string;
  endTime: string;
  proxyTeacherId?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const classRoutineSchema = new Schema<IClassRoutine>(
  {
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true, index: true },
    section: { type: String, required: true, default: 'A' },
    courseAssignmentId: {
      type: Schema.Types.ObjectId,
      ref: 'CourseAssignment',
      required: true,
      index: true,
    },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    dayOfWeek: {
      type: String,
      enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true,
      index: true,
    },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    proxyTeacherId: { type: Schema.Types.ObjectId, ref: 'TeacherProfile', default: null },
  },
  { timestamps: true }
);

// Compound index for conflict prevention checking
classRoutineSchema.index({ roomId: 1, dayOfWeek: 1, startTime: 1 }, { unique: false });
classRoutineSchema.index({ batchId: 1, section: 1, dayOfWeek: 1, startTime: 1 }, { unique: false });

export const ClassRoutine = mongoose.model<IClassRoutine>('ClassRoutine', classRoutineSchema);
