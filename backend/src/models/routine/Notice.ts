import mongoose, { Document, Schema } from 'mongoose';

export interface INotice extends Document {
  title: string;
  content: string;
  category: 'CENTRAL' | 'DEPARTMENT';
  departmentId?: mongoose.Types.ObjectId | null;
  priority: 'NORMAL' | 'URGENT';
  createdAt: Date;
  updatedAt: Date;
}

const noticeSchema = new Schema<INotice>(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    category: { type: String, enum: ['CENTRAL', 'DEPARTMENT'], required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', default: null },
    priority: { type: String, enum: ['NORMAL', 'URGENT'], default: 'NORMAL' },
  },
  { timestamps: true }
);

export const Notice = mongoose.model<INotice>('Notice', noticeSchema);
