import mongoose, { Document, Schema } from 'mongoose';

export interface ICurriculumCourse {
  code: string;
  title: string;
  credit: number;
  type: 'THEORY' | 'LAB' | 'PROJECT';
  prerequisite?: string;
  syllabusOverview?: string;
}

export interface ICurriculumSemester {
  year: string;
  semesterNumber: number;
  semesterTerm: string;
  semesterTitle: string;
  courses: ICurriculumCourse[];
}

export interface ICurriculum extends Document {
  departmentId: mongoose.Types.ObjectId;
  curriculumTitle: string;
  systemType?: string;
  totalCredits: number;
  structure: ICurriculumSemester[];
  createdAt: Date;
  updatedAt: Date;
}

const curriculumSchema = new Schema<ICurriculum>(
  {
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true, unique: true },
    curriculumTitle: { type: String, required: true },
    systemType: { type: String, required: false, default: 'YEAR_TERM' },
    totalCredits: { type: Number, required: true, default: 0 },
    structure: [
      {
        year: { type: String, required: true },
        semesterNumber: { type: Number, required: true },
        semesterTerm: { type: String, required: false },
        semesterTitle: { type: String, required: true },
        courses: [
          {
            code: { type: String, required: true, uppercase: true },
            title: { type: String, required: true },
            credit: { type: Number, required: true },
            type: { type: String, default: 'THEORY' },
            prerequisite: { type: String, default: '' },
            syllabusOverview: { type: String, default: '' },
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

export const Curriculum = mongoose.model<ICurriculum>('Curriculum', curriculumSchema);
