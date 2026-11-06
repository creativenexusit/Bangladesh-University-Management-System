import mongoose, { Document, Schema } from 'mongoose';

export interface IDepartment extends Document {
  name: string;
  shortCode: string;
  description?: string;
  officeRoom: string;
  headName: string;
  headContact: string;
  email: string;
  building?: string;
  status?: 'Active' | 'Accredited' | 'Under Review';
  studentsCount?: number;
  facultyCount?: number;
  roomsCount?: number;
  batchesCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

const departmentSchema = new Schema<IDepartment>(
  {
    name: { type: String, required: true, trim: true },
    shortCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: '' },
    officeRoom: { type: String, default: '' },
    headName: { type: String, default: '' },
    headContact: { type: String, default: '' },
    email: { type: String, default: '' },
    building: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Active', 'Accredited', 'Under Review'],
      default: 'Active',
    },
    studentsCount: { type: Number, default: 0 },
    facultyCount: { type: Number, default: 0 },
    roomsCount: { type: Number, default: 0 },
    batchesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Department = mongoose.model<IDepartment>('Department', departmentSchema);
