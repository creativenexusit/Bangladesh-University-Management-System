import mongoose, { Document, Schema } from 'mongoose';

export interface IExamRoutine extends Document {
  departmentId?: mongoose.Types.ObjectId;
  departmentCode: string; // 'CSE', 'EEE', etc.
  institution: string; // 'BU'
  examTitle: string; // 'Mid Term Exam Routine, Fall 2026'
  term: string; // 'Fall 2026'
  academicYear?: string; // '2026-2027'
  academicSystem: 'Trimester' | 'Semester';
  semesterNumber?: number;
  sessionType: 'Midterm' | 'Final' | 'Special';
  examType: 'MIDTERM' | 'FINAL' | 'CT-1' | 'CT-2' | 'CT-3';

  dayNumber: string; // 'Day 01', 'Day 11', etc.
  examDate: Date;
  examDateStr: string; // '07.11.2026' or '2026-11-07'
  dayOfWeek: string; // 'Saturday', 'Sunday', etc.

  programType: string; // 'Day Program' | 'Evening Program'
  timeSlot: string; // '10:00 AM - 11:30 AM'
  startTime?: string;
  endTime?: string;

  batchId?: mongoose.Types.ObjectId;
  batch: string; // '76', '74', '70', etc.
  section: string; // 'A', 'B'

  courseAssignmentId?: mongoose.Types.ObjectId;
  courseCode: string; // 'CSE-1104'
  courseTitle: string;

  roomId?: mongoose.Types.ObjectId;
  roomCode: string; // '1009, 1010' or 'B Hall Room-1'

  invigilatorId?: mongoose.Types.ObjectId | null;
  invigilator: string; // 'Md. Nazrul Islam'
  invigilatorCode?: string;
  coInvigilators?: string; // 'Misbahuddin Hasib' (shown in red)

  studentCount: number; // 40
  colorTag?: string; // '#00c000', '#10b981', etc.
  status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED';

  createdAt: Date;
  updatedAt: Date;
}

const examRoutineSchema = new Schema<IExamRoutine>(
  {
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: false, index: true },
    departmentCode: { type: String, required: true, default: 'CSE', index: true },
    institution: { type: String, default: 'BU' },
    examTitle: { type: String, default: 'Mid Term Exam Routine, Fall 2026' },
    term: { type: String, default: 'Fall 2026' },
    academicYear: { type: String, default: '2026-2027' },
    academicSystem: { type: String, enum: ['Trimester', 'Semester'], default: 'Trimester' },
    semesterNumber: { type: Number, default: 1 },
    sessionType: { type: String, enum: ['Midterm', 'Final', 'Special'], default: 'Midterm' },
    examType: {
      type: String,
      enum: ['MIDTERM', 'FINAL', 'CT-1', 'CT-2', 'CT-3'],
      default: 'MIDTERM',
    },

    dayNumber: { type: String, default: 'Day 01', index: true },
    examDate: { type: Date, required: true, index: true },
    examDateStr: { type: String, default: '', index: true },
    dayOfWeek: { type: String, default: '' },

    programType: { type: String, default: 'Day Program' },
    timeSlot: { type: String, default: '10:00 AM - 11:30 AM', index: true },
    startTime: { type: String, default: '10:00' },
    endTime: { type: String, default: '11:30' },

    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: false, index: true },
    batch: { type: String, default: '70', index: true },
    section: { type: String, default: 'A', index: true },

    courseAssignmentId: { type: Schema.Types.ObjectId, ref: 'CourseAssignment', required: false },
    courseCode: { type: String, required: true, index: true },
    courseTitle: { type: String, default: '' },

    roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: false, index: true },
    roomCode: { type: String, required: true, index: true },

    invigilatorId: { type: Schema.Types.ObjectId, ref: 'TeacherProfile', default: null },
    invigilator: { type: String, default: '', index: true },
    invigilatorCode: { type: String, default: '' },
    coInvigilators: { type: String, default: '' },

    studentCount: { type: Number, default: 30 },
    colorTag: { type: String, default: '#00c000' },
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED', 'CANCELLED'],
      default: 'PUBLISHED',
      index: true,
    },
  },
  { timestamps: true }
);

// Indexes
examRoutineSchema.index({ departmentCode: 1, examDate: 1 });
examRoutineSchema.index({ batch: 1, section: 1, examDate: 1 });
examRoutineSchema.index({ roomCode: 1, examDate: 1, timeSlot: 1 });

export const ExamRoutine =
  (mongoose.models.ExamRoutine as mongoose.Model<IExamRoutine>) ||
  mongoose.model<IExamRoutine>('ExamRoutine', examRoutineSchema);
export default ExamRoutine;

