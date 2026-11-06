import mongoose, { Document, Schema } from 'mongoose';

export interface IStudentProfile extends Document {
  userId: mongoose.Types.ObjectId;
  studentId: string;
  phone: string;
  phoneLast4: string;
  bloodGroup: string;
  departmentId: mongoose.Types.ObjectId;
  admissionBatchId: mongoose.Types.ObjectId;
  currentBatchId: mongoose.Types.ObjectId;
  currentSection: string;
  currentSemester: number;
  admissionYear: number;
  passingYear: number;
  tenureStatus: 'ACTIVE' | 'EXPIRED' | 'GRADUATED';
  avatar: string;
  isCR?: boolean;
  isTenureExpired: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const studentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    studentId: { type: String, required: true, unique: true, index: true, uppercase: true, trim: true },
    phone: { type: String, default: '' },
    phoneLast4: { type: String, required: true },
    bloodGroup: { type: String, default: '' },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    admissionBatchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    currentBatchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    currentSection: { type: String, required: true, default: 'A' },
    currentSemester: { type: Number, required: true, default: 1 },
    admissionYear: { type: Number, required: true },
    passingYear: { type: Number, required: true },
    tenureStatus: {
      type: String,
      enum: ['ACTIVE', 'EXPIRED', 'GRADUATED'],
      default: 'ACTIVE',
    },
    avatar: { type: String, default: '' },
    isCR: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

studentProfileSchema.virtual('isTenureExpired').get(function (this: IStudentProfile) {
  const currentYear = new Date().getFullYear();
  return currentYear > this.passingYear;
});

export const StudentProfile = mongoose.model<IStudentProfile>('StudentProfile', studentProfileSchema);
