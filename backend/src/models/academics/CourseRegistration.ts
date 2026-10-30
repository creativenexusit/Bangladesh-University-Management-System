import mongoose, { Document, Schema } from 'mongoose';

export interface ICourseRegistration extends Document {
  courseAssignmentId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  registrationType: 'REGULAR' | 'RETAKE' | 'RECOURSE' | 'IMPROVEMENT';
  status: 'APPROVED' | 'DROPPED';
  createdAt: Date;
  updatedAt: Date;
}

const courseRegistrationSchema = new Schema<ICourseRegistration>(
  {
    courseAssignmentId: {
      type: Schema.Types.ObjectId,
      ref: 'CourseAssignment',
      required: true,
      index: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'StudentProfile',
      required: true,
      index: true,
    },
    registrationType: {
      type: String,
      enum: ['REGULAR', 'RETAKE', 'RECOURSE', 'IMPROVEMENT'],
      default: 'REGULAR',
    },
    status: {
      type: String,
      enum: ['APPROVED', 'DROPPED'],
      default: 'APPROVED',
    },
  },
  { timestamps: true }
);

courseRegistrationSchema.index(
  { courseAssignmentId: 1, studentId: 1 },
  { unique: true }
);

export const CourseRegistration = mongoose.model<ICourseRegistration>(
  'CourseRegistration',
  courseRegistrationSchema
);
