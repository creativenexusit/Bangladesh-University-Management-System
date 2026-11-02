import mongoose, { Document, Schema } from 'mongoose';

export type AssessmentType =
  | 'CT-1'
  | 'CT-2'
  | 'ASSIGNMENT-1'
  | 'ASSIGNMENT-2'
  | 'PRESENTATION-1'
  | 'PRESENTATION-2'
  | 'QUIZ-1'
  | 'QUIZ-2'
  | 'CLASS_PERFORMANCE-1'
  | 'CLASS_PERFORMANCE-2'
  | 'VIVA-1'
  | 'VIVA-2'
  | 'MIDTERM'
  | 'FINAL';

export interface IAssessment extends Document {
  courseAssignmentId: mongoose.Types.ObjectId;
  title: string;
  type: AssessmentType;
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
      enum: [
        'CT-1',
        'CT-2',
        'ASSIGNMENT-1',
        'ASSIGNMENT-2',
        'PRESENTATION-1',
        'PRESENTATION-2',
        'QUIZ-1',
        'QUIZ-2',
        'CLASS_PERFORMANCE-1',
        'CLASS_PERFORMANCE-2',
        'VIVA-1',
        'VIVA-2',
        'MIDTERM',
        'FINAL',
      ],
      required: true,
    },
    totalMarks: { type: Number, required: true, default: 20 },
    weightage: { type: Number, required: true, default: 10 },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Assessment = mongoose.model<IAssessment>('Assessment', assessmentSchema);
