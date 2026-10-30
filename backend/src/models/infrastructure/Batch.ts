import mongoose, { Document, Schema } from 'mongoose';

export type BatchStatus = 'ACTIVE' | 'INACTIVE' | 'GRADUATED';

export interface IBatch extends Document {
  departmentId: mongoose.Types.ObjectId;
  batchName: string;
  batchCode: string;
  sections: string[];
  currentSemester: number;
  status: BatchStatus;
  createdAt: Date;
  updatedAt: Date;
}

const batchSchema = new Schema<IBatch>(
  {
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    batchName: { type: String, required: true },
    batchCode: { type: String, required: true, uppercase: true, trim: true },
    sections: { type: [String], default: ['A'] },
    currentSemester: { type: Number, required: true, default: 1 },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'GRADUATED'],
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
);

export const Batch = mongoose.model<IBatch>('Batch', batchSchema);
