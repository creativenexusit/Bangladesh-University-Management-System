import mongoose, { Document, Schema } from 'mongoose';

export interface ISemesterCourseSummary {
  courseCode: string;
  courseTitle: string;
  credits: number;
  grade: string;
  gradePoint: number;
  totalClassesHeld: number;
  attendedClasses: number;
  attendancePercentage: number;
}

export interface ISemesterArchive extends Document {
  studentId: mongoose.Types.ObjectId;
  departmentId: mongoose.Types.ObjectId;
  semesterNumber: number;
  semesterTerm: string;
  academicYear: string;
  gpa: number;
  totalCreditsEarned: number;
  overallAttendancePercentage: number;
  courses: ISemesterCourseSummary[];
  createdAt: Date;
  updatedAt: Date;
}

const semesterArchiveSchema = new Schema<ISemesterArchive>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'StudentProfile',
      required: true,
      index: true,
    },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    semesterNumber: { type: Number, required: true },
    semesterTerm: { type: String, required: true },
    academicYear: { type: String, required: true },
    gpa: { type: Number, required: true },
    totalCreditsEarned: { type: Number, required: true },
    overallAttendancePercentage: { type: Number, required: true },
    courses: [
      {
        courseCode: { type: String, required: true },
        courseTitle: { type: String, required: true },
        credits: { type: Number, required: true },
        grade: { type: String, required: true },
        gradePoint: { type: Number, required: true },
        totalClassesHeld: { type: Number, required: true },
        attendedClasses: { type: Number, required: true },
        attendancePercentage: { type: Number, required: true },
      },
    ],
  },
  { timestamps: true }
);

semesterArchiveSchema.index({ studentId: 1, semesterNumber: 1 }, { unique: true });

export const SemesterArchive = mongoose.model<ISemesterArchive>(
  'SemesterArchive',
  semesterArchiveSchema
);
