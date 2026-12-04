import mongoose, { Document, Schema } from 'mongoose';

export interface IClubContact {
  name?: string;
  phone?: string;
}

export interface ICampusClub extends Document {
  deptCode: string;
  name: string;
  description?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  websiteUrl?: string;
  contact1?: IClubContact;
  contact2?: IClubContact;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const campusClubSchema = new Schema<ICampusClub>(
  {
    deptCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    facebookUrl: { type: String, trim: true },
    youtubeUrl: { type: String, trim: true },
    websiteUrl: { type: String, trim: true },
    contact1: {
      name: { type: String, trim: true },
      phone: { type: String, trim: true },
    },
    contact2: {
      name: { type: String, trim: true },
      phone: { type: String, trim: true },
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

export const CampusClub = mongoose.model<ICampusClub>('CampusClub', campusClubSchema);
