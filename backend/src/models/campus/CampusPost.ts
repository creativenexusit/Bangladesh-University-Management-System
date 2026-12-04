import mongoose, { Document, Schema } from 'mongoose';

export type CampusPostType = 'JOB' | 'HOSTEL';

export interface ICampusPost extends Document {
  type: CampusPostType;
  title: string;
  description: string;
  locationOrOrg: string;
  compensationOrRent?: string;
  contactInfo: string;
  tags: string[];
  authorId: mongoose.Types.ObjectId;
  authorName: string;
  authorRole: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const campusPostSchema = new Schema<ICampusPost>(
  {
    type: {
      type: String,
      enum: ['JOB', 'HOSTEL'],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    locationOrOrg: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    compensationOrRent: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    contactInfo: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    tags: {
      type: [String],
      default: [],
    },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
    },
    authorRole: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + SEVEN_DAYS_MS),
      required: true,
    },
  },
  { timestamps: true }
);

// MongoDB TTL index: automatically removes documents once expiresAt is reached (7 days)
campusPostSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const CampusPost = mongoose.model<ICampusPost>('CampusPost', campusPostSchema);
