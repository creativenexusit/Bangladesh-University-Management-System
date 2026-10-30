import mongoose, { Document, Schema } from 'mongoose';

export interface ICourse extends Document {
  departmentId: mongoose.Types.ObjectId;
  code: string;
  title: string;
  credits: number;
  type: 'THEORY' | 'LAB' | 'PROJECT';
  semester?: string;
  termCode?: string;
  status?: 'Active' | 'Archived';
  createdAt: Date;
  updatedAt: Date;
}

const courseSchema = new Schema<ICourse>(
  {
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    credits: { type: Number, required: true, default: 3.0 },
    type: {
      type: String,
      enum: ['THEORY', 'LAB', 'PROJECT', 'Theory', 'Lab', 'Project'],
      default: 'THEORY',
    },
    semester: { type: String, default: '' },
    termCode: { type: String, default: '' },
    status: { type: String, default: 'Active' },
  },
  { timestamps: true }
);

courseSchema.index({ departmentId: 1, code: 1 }, { unique: true });

export const Course = mongoose.model<ICourse>('Course', courseSchema);
