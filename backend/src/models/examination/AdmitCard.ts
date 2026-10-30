import mongoose, { Document, Schema } from 'mongoose';

export interface IAdmitCard extends Document {
  studentId: mongoose.Types.ObjectId;
  departmentId: mongoose.Types.ObjectId;
  semesterNumber: number;
  academicYear: string;
  attendancePercentage: number;
  isEligible: boolean; // Auto true if attendance >= 80%
  coordinatorOverride: boolean; // Special coordinator approval
  overrideReason?: string;
  barcode: string;
  issueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const admitCardSchema = new Schema<IAdmitCard>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'StudentProfile',
      required: true,
      index: true,
    },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    semesterNumber: { type: Number, required: true },
    academicYear: { type: String, required: true },
    attendancePercentage: { type: Number, required: true },
    isEligible: { type: Boolean, required: true, default: false },
    coordinatorOverride: { type: Boolean, default: false },
    overrideReason: { type: String, default: '' },
    barcode: { type: String, required: true, unique: true },
    issueDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

admitCardSchema.index({ studentId: 1, semesterNumber: 1, academicYear: 1 }, { unique: true });

export const AdmitCard = mongoose.model<IAdmitCard>('AdmitCard', admitCardSchema);
