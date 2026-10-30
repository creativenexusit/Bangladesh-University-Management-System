import mongoose, { Document, Schema } from 'mongoose';

export interface IRoom extends Document {
  roomNumber: string;
  roomCode?: string;
  title?: string;
  floor: string;
  buildingName: string;
  building?: string;
  capacity: number;
  roomType: string;
  type?: string;
  department?: string;
  facilities: string[];
  status: 'AVAILABLE' | 'MAINTENANCE' | 'Available' | 'Occupied' | 'Maintenance' | string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const roomSchema = new Schema<IRoom>(
  {
    roomNumber: { type: String, required: true, unique: true, trim: true },
    roomCode: { type: String, trim: true },
    title: { type: String, default: '' },
    floor: { type: String, required: true, default: 'Level-1' },
    buildingName: { type: String, default: 'Main Academic Building' },
    building: { type: String, default: 'Main Academic Building' },
    capacity: { type: Number, required: true, default: 60 },
    roomType: { type: String, default: 'Classroom' },
    type: { type: String, default: 'Classroom' },
    department: { type: String, default: 'Central Pool' },
    facilities: { type: [String], default: [] },
    status: { type: String, default: 'Available' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Room = mongoose.model<IRoom>('Room', roomSchema);
