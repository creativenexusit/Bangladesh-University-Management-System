import mongoose, { Document, Schema } from 'mongoose';

export interface IAttendanceSession extends Document {
  sessionUUID: string; // Idempotency key from client offline engine
  courseAssignmentId: mongoose.Types.ObjectId;
  date: Date;
  slot: string;
  topic?: string;
  absentStudentIds: string[]; // Compact storage: Stores only absent Roll/IDs to save 90% DB memory
  totalStudents: number;
  takenByTeacherId: mongoose.Types.ObjectId;
  isProxy: boolean;
  syncStatus: 'SYNCED' | 'PENDING_REVIEW';
  createdAt: Date;
  updatedAt: Date;
}

const attendanceSessionSchema = new Schema<IAttendanceSession>(
  {
    sessionUUID: { type: String, required: true, unique: true, index: true },
    courseAssignmentId: {
      type: Schema.Types.ObjectId,
      ref: 'CourseAssignment',
      required: true,
      index: true,
    },
    date: { type: Date, required: true, default: Date.now },
    slot: { type: String, required: true },
    topic: { type: String, default: '' },
    absentStudentIds: { type: [String], default: [] }, // Compact absent-only IDs
    totalStudents: { type: Number, required: true, default: 0 },
    takenByTeacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isProxy: { type: Boolean, default: false },
    syncStatus: { type: String, enum: ['SYNCED', 'PENDING_REVIEW'], default: 'SYNCED' },
  },
  { timestamps: true }
);

attendanceSessionSchema.index({ courseAssignmentId: 1, date: 1 });

export const AttendanceSession = mongoose.model<IAttendanceSession>(
  'AttendanceSession',
  attendanceSessionSchema
);
