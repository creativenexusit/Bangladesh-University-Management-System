import mongoose, { Document, Schema } from 'mongoose';

export interface ICourseAssignment extends Document {
  departmentId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  teacherId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  section: string;
  semesterNumber: number;
  academicYear: string;
  createdAt: Date;
  updatedAt: Date;
}

const courseAssignmentSchema = new Schema<ICourseAssignment>(
  {
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: 'TeacherProfile', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    section: { type: String, required: true, default: 'A' },
    semesterNumber: { type: Number, required: true, default: 1 },
    academicYear: { type: String, required: true, default: '2026-2027' },
  },
  { timestamps: true }
);

courseAssignmentSchema.index(
  { courseId: 1, batchId: 1, section: 1, academicYear: 1 },
  { unique: true }
);

export const CourseAssignment = mongoose.model<ICourseAssignment>(
  'CourseAssignment',
  courseAssignmentSchema
);
