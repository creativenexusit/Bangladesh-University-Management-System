import mongoose, { Document, Schema } from 'mongoose';

export interface IExamRoutine extends Document {
  departmentId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  section: string;
  courseAssignmentId: mongoose.Types.ObjectId;
  roomId: mongoose.Types.ObjectId;
  examDate: Date;
  startTime: string;  // "09:00"
  endTime: string;    // "12:00"
  examType: 'MIDTERM' | 'FINAL' | 'CT-1' | 'CT-2' | 'CT-3';
  status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
  invigilatorId?: mongoose.Types.ObjectId | null;
  semesterNumber: number;
  academicYear: string;
  createdAt: Date;
  updatedAt: Date;
}

const examRoutineSchema = new Schema<IExamRoutine>(
  {
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true, index: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true, index: true },
    section: { type: String, required: true, default: 'A' },
    courseAssignmentId: {
      type: Schema.Types.ObjectId,
      ref: 'CourseAssignment',
      required: true,
      index: true,
    },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    examDate: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    examType: {
      type: String,
      enum: ['MIDTERM', 'FINAL', 'CT-1', 'CT-2', 'CT-3'],
      required: true,
      default: 'MIDTERM',
    },
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED', 'CANCELLED'],
      default: 'DRAFT',
    },
    invigilatorId: { type: Schema.Types.ObjectId, ref: 'TeacherProfile', default: null },
    semesterNumber: { type: Number, required: true, default: 1 },
    academicYear: { type: String, required: true, default: '2026-2027' },
  },
  { timestamps: true }
);

// Prevent duplicate exam for same course + examType
examRoutineSchema.index({ courseAssignmentId: 1, examType: 1 }, { unique: true });

// Conflict check: same room, same date, overlapping time
examRoutineSchema.index({ roomId: 1, examDate: 1, startTime: 1 });

// Conflict check: same batch+section on same date
examRoutineSchema.index({ batchId: 1, section: 1, examDate: 1, startTime: 1 });

// Department-level listing index
examRoutineSchema.index({ departmentId: 1, semesterNumber: 1, status: 1 });

export const ExamRoutine = mongoose.model<IExamRoutine>('ExamRoutine', examRoutineSchema);
