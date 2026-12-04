import mongoose, { Document, Schema } from 'mongoose';

// ── 1. Administration Offices & Authorities ──────────────────────────────
export interface IAdministrationOffice extends Document {
  id: string;
  type: 'leadership' | 'service';
  department: string;
  name?: string;
  designation?: string;
  title?: string;
  room?: string;
  location?: string;
  phones: string[];
  email: string;
  order: number;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: Date;
  updatedAt: Date;
}

const administrationOfficeSchema = new Schema<IAdministrationOffice>(
  {
    id: { type: String, required: true, trim: true },
    type: { type: String, enum: ['leadership', 'service'], required: true, default: 'leadership' },
    department: { type: String, required: true, trim: true },
    name: { type: String, trim: true },
    designation: { type: String, trim: true },
    title: { type: String, trim: true },
    room: { type: String, trim: true },
    location: { type: String, trim: true },
    phones: [{ type: String, trim: true }],
    email: { type: String, required: true, trim: true, lowercase: true },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

// ── 2. Official Documents & Clearance Guides ─────────────────────────────
export interface IAdministrationDocument extends Document {
  id: string;
  dept: string;
  title: string;
  bnTitle?: string;
  collectionDesk: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  timeline: string;
  fee?: string;
  steps: string[];
  requiredDocs: string[];
  order: number;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: Date;
  updatedAt: Date;
}

const administrationDocumentSchema = new Schema<IAdministrationDocument>(
  {
    id: { type: String, required: true, trim: true },
    dept: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    bnTitle: { type: String, trim: true },
    collectionDesk: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    contactPhone: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, trim: true, lowercase: true },
    timeline: { type: String, required: true, trim: true },
    fee: { type: String, trim: true, default: 'Standard' },
    steps: [{ type: String, trim: true }],
    requiredDocs: [{ type: String, trim: true }],
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

export const AdministrationOffice = mongoose.model<IAdministrationOffice>(
  'AdministrationOffice',
  administrationOfficeSchema
);

export const AdministrationDocument = mongoose.model<IAdministrationDocument>(
  'AdministrationDocument',
  administrationDocumentSchema
);

