import mongoose, { Document, Schema } from 'mongoose';

export interface IBusSchedule extends Document {
  busNumber: string;
  routeTitle: string;
  departureTime: string;
  stops: string[];
  driverName: string;
  driverPhone: string;
  status: 'ACTIVE' | 'DELAYED' | 'CANCELLED';
  createdAt: Date;
  updatedAt: Date;
}

const busScheduleSchema = new Schema<IBusSchedule>(
  {
    busNumber: { type: String, required: true },
    routeTitle: { type: String, required: true },
    departureTime: { type: String, required: true },
    stops: { type: [String], required: true },
    driverName: { type: String, required: true },
    driverPhone: { type: String, required: true },
    status: { type: String, enum: ['ACTIVE', 'DELAYED', 'CANCELLED'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

export const BusSchedule = mongoose.model<IBusSchedule>('BusSchedule', busScheduleSchema);
