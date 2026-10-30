import mongoose, { Document, Schema } from 'mongoose';

export interface ISemesterConfig extends Document {
  departmentId: mongoose.Types.ObjectId;
  systemType: 'BI_SEMESTER' | 'TRI_SEMESTER';
  totalSemesters: number;
  currentActiveSemester: number;
  currentTerm: 'Spring' | 'Summer' | 'Fall';
  academicYear: string;
  isRegistrationOpen: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const semesterConfigSchema = new Schema<ISemesterConfig>(
  {
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true, unique: true },
    systemType: {
      type: String,
      enum: ['BI_SEMESTER', 'TRI_SEMESTER'],
      required: true,
      default: 'BI_SEMESTER',
    },
    totalSemesters: { type: Number, required: true, default: 8 },
    currentActiveSemester: { type: Number, required: true, default: 1 },
    currentTerm: { type: String, enum: ['Spring', 'Summer', 'Fall'], default: 'Spring' },
    academicYear: { type: String, required: true, default: '2026-2027' },
    isRegistrationOpen: { type: Boolean, default: true },
  },
  { timestamps: true }
);

semesterConfigSchema.pre<ISemesterConfig>('save', function (next) {
  if (this.systemType === 'BI_SEMESTER') {
    this.totalSemesters = 8;
  } else if (this.systemType === 'TRI_SEMESTER') {
    this.totalSemesters = 12;
  }
  next();
});

export const SemesterConfig = mongoose.model<ISemesterConfig>('SemesterConfig', semesterConfigSchema);
