import mongoose, { Document, Schema } from 'mongoose';

export interface ITeacherProfile extends Document {
  userId: mongoose.Types.ObjectId;
  departmentId: mongoose.Types.ObjectId;
  designation: string;
  officialEmail: string;
  phone: string;
  roomNumber: string;
  initials: string;
  facultyCode?: string;
  avatar: string;
  category?: string;
  officeHours?: string;
  bio?: string;
  researchInterests?: string;
  createdAt: Date;
  updatedAt: Date;
}

const teacherProfileSchema = new Schema<ITeacherProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    designation: { type: String, required: true },
    officialEmail: { type: String, required: true },
    phone: { type: String, default: '' },
    roomNumber: { type: String, default: '' },
    initials: { type: String, required: true, uppercase: true, trim: true },
    facultyCode: { type: String, default: '' },
    avatar: { type: String, default: '' },
    category: { type: String, default: 'General' },
    officeHours: { type: String, default: '' },
    bio: { type: String, default: '' },
    researchInterests: { type: String, default: '' },
  },
  { timestamps: true }
);

export const TeacherProfile = mongoose.model<ITeacherProfile>('TeacherProfile', teacherProfileSchema);
