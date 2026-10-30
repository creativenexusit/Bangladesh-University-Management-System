import mongoose, { Document, Schema } from 'mongoose';

export interface IAssessment extends Document {
  courseAssignmentId: mongoose.Types.ObjectId;
  title: string;
  type: 'CT-1' | 'CT-2' | 'CT-3' | 'ASSIGNMENT' | 'QUIZ' | 'MIDTERM' | 'FINAL';
  totalMarks: number;
  weightage: number;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

const assessmentSchema = new Schema<IAssessment>(
  {
    courseAssignmentId: {
      type: Schema.Types.ObjectId,
      ref: 'CourseAssignment',
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    type: {
      type: String,
      enum: ['CT-1', 'CT-2', 'CT-3', 'ASSIGNMENT', 'QUIZ', 'MIDTERM', 'FINAL'],
      required: true,
    },
    totalMarks: { type: Number, required: true, default: 20 },
    weightage: { type: Number, required: true, default: 10 },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Assessment = mongoose.model<IAssessment>('Assessment', assessmentSchema);
