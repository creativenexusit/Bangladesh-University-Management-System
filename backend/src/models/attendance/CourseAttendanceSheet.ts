import mongoose, { Document, Schema } from 'mongoose';

export interface IStudentCourseRecord {
  attendanceStatus?: 'Present' | 'Late' | 'Absent';
  attendanceByDate?: Record<string, 'Present' | 'Late' | 'Absent'>;
  assignmentMarks?: Record<string, number>;
  maxMarks?: Record<string, number>;
}

export interface ICourseNotice {
  id: string;
  text: string;
  date?: string;
  createdAt?: string;
}

export interface ICourseAttendanceSheet extends Document {
  courseAssignmentId?: mongoose.Types.ObjectId;
  deptCode: string;
  courseCode: string;
  batch: string;
  section: string;
  lectureDates: string[];
  records: Record<string, IStudentCourseRecord>;
  maxMarksMap: Record<string, number>;
  activeAssessmentIds: string[];
  notices: ICourseNotice[];
  lastUpdatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const courseNoticeSchema = new Schema<ICourseNotice>(
  {
    id: { type: String, required: true },
    text: { type: String, required: true },
    date: { type: String },
    createdAt: { type: String },
  },
  { _id: false }
);

const courseAttendanceSheetSchema = new Schema<ICourseAttendanceSheet>(
  {
    courseAssignmentId: {
      type: Schema.Types.ObjectId,
      ref: 'CourseAssignment',
      index: true,
    },
    deptCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    courseCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    batch: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    section: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      default: 'A',
      index: true,
    },
    lectureDates: {
      type: [String],
      default: [],
    },
    records: {
      type: Schema.Types.Mixed,
      default: {},
    },
    maxMarksMap: {
      type: Schema.Types.Mixed,
      default: {},
    },
    activeAssessmentIds: {
      type: [String],
      default: ['ct1'],
    },
    notices: {
      type: [courseNoticeSchema],
      default: [],
    },
    lastUpdatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true, minimize: false }
);

// Compound index to guarantee uniqueness for a course, batch, and section
courseAttendanceSheetSchema.index(
  { deptCode: 1, courseCode: 1, batch: 1, section: 1 },
  { unique: true }
);

export const CourseAttendanceSheet = mongoose.model<ICourseAttendanceSheet>(
  'CourseAttendanceSheet',
  courseAttendanceSheetSchema
);
