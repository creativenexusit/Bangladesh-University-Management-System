import mongoose, { Document, Schema } from 'mongoose';

export interface IBusDriver extends Document {
  name: string;
  phone: string;
  assignedBus?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: Date;
  updatedAt: Date;
}

const busDriverSchema = new Schema<IBusDriver>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    assignedBus: { type: String, trim: true },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE'],
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
);

export const BusDriver = mongoose.model<IBusDriver>('BusDriver', busDriverSchema);

