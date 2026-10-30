import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: 'CENTRAL_ADMIN' | 'DEPT_ADMIN' | 'TEACHER' | 'STUDENT';
  departmentRole: 'HEAD' | 'COORDINATOR' | 'NONE';
  departmentId?: mongoose.Types.ObjectId | null;
  tokenVersion: number;
  isFirstLogin: boolean;
  status: 'ACTIVE' | 'BANNED' | 'GRADUATED' | 'ON_LEAVE' | 'INACTIVE';
  comparePassword(candidate: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['CENTRAL_ADMIN', 'DEPT_ADMIN', 'TEACHER', 'STUDENT'],
      required: true,
      default: 'STUDENT',
    },
    departmentRole: {
      type: String,
      enum: ['HEAD', 'COORDINATOR', 'NONE'],
      default: 'NONE',
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
    },
    tokenVersion: { type: Number, default: 0 },
    isFirstLogin: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['ACTIVE', 'BANNED', 'GRADUATED', 'ON_LEAVE', 'INACTIVE'],
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
);

userSchema.pre<IUser>('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model<IUser>('User', userSchema);
