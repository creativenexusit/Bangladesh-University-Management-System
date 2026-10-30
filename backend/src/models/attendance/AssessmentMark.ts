import mongoose, { Document, Schema } from 'mongoose';

export interface IMarkAudit {
  modifiedBy: mongoose.Types.ObjectId;
  previousMark: number;
  newMark: number;
  reason?: string;
  timestamp: Date;
}

export interface IAssessmentMark extends Document {
  assessmentId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  obtainedMarks: number;
  auditHistory: IMarkAudit[];
  createdAt: Date;
  updatedAt: Date;
}

const assessmentMarkSchema = new Schema<IAssessmentMark>(
  {
    assessmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Assessment',
      required: true,
      index: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'StudentProfile',
      required: true,
      index: true,
    },
    obtainedMarks: { type: Number, required: true, default: 0 },
    auditHistory: [
      {
        modifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        previousMark: { type: Number },
        newMark: { type: Number },
        reason: { type: String, default: '' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

assessmentMarkSchema.index({ assessmentId: 1, studentId: 1 }, { unique: true });

export const AssessmentMark = mongoose.model<IAssessmentMark>(
  'AssessmentMark',
  assessmentMarkSchema
);
