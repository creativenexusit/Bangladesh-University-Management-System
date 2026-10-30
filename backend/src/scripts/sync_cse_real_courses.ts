import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Department } from '../models/infrastructure/Department.js';
import { Course } from '../models/infrastructure/Course.js';
import { Curriculum } from '../models/infrastructure/Curriculum.js';
import { SemesterConfig } from '../models/infrastructure/SemesterConfig.js';

dotenv.config();

export interface CourseRawItem {
  code: string;
  title: string;
  credits: number;
  type: 'Theory' | 'Lab';
  year: string;
  semesterNumber: number;
  semesterName: string;
  termCode: string;
}

export const CSE_REAL_COURSES: CourseRawItem[] = [
  // ─── Year 1: First Semester (1st Semester, 16 Credits) ─────────────────────
  {
    code: 'CSE-1101',
    title: 'Introduction of Computer Science',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 1,
    semesterName: '1st Semester',
    termCode: '1.1',
  },
  {
    code: 'CSE-1102',
    title: 'Analog Electronics',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 1,
    semesterName: '1st Semester',
    termCode: '1.1',
  },
  {
    code: 'CSE-1103',
    title: 'Analog Electronics (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '1st Year',
    semesterNumber: 1,
    semesterName: '1st Semester',
    termCode: '1.1',
  },
  {
    code: 'CSE-1104',
    title: 'Math-I (Differential Calculus & Co-ordinate Geom.)',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 1,
    semesterName: '1st Semester',
    termCode: '1.1',
  },
  {
    code: 'CSE-1105',
    title: 'English I',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 1,
    semesterName: '1st Semester',
    termCode: '1.1',
  },
  {
    code: 'CSE-1106',
    title: 'Business Organization',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 1,
    semesterName: '1st Semester',
    termCode: '1.1',
  },

  // ─── Year 1: Second Semester (2nd Semester, 14 Credits) ────────────────────
  {
    code: 'CSE-1201',
    title: 'Structural Programming Language',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 2,
    semesterName: '2nd Semester',
    termCode: '1.2',
  },
  {
    code: 'CSE-1202',
    title: 'Structural Programming Language Lab',
    credits: 1.0,
    type: 'Lab',
    year: '1st Year',
    semesterNumber: 2,
    semesterName: '2nd Semester',
    termCode: '1.2',
  },
  {
    code: 'CSE-1203',
    title: 'Integral Calculus & Differential Equation',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 2,
    semesterName: '2nd Semester',
    termCode: '1.2',
  },
  {
    code: 'CSE-1204',
    title: 'Digital Logic',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 2,
    semesterName: '2nd Semester',
    termCode: '1.2',
  },
  {
    code: 'CSE-1205',
    title: 'Digital Logic (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '1st Year',
    semesterNumber: 2,
    semesterName: '2nd Semester',
    termCode: '1.2',
  },
  {
    code: 'CSE-1206',
    title: 'English II',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 2,
    semesterName: '2nd Semester',
    termCode: '1.2',
  },

  // ─── Year 1: Third Semester (3rd Semester, 15 Credits) ─────────────────────
  {
    code: 'CSE-1301',
    title: 'Physics',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 3,
    semesterName: '3rd Semester',
    termCode: '1.3',
  },
  {
    code: 'CSE-1302',
    title: 'Physics (lab)',
    credits: 1.0,
    type: 'Lab',
    year: '1st Year',
    semesterNumber: 3,
    semesterName: '3rd Semester',
    termCode: '1.3',
  },
  {
    code: 'CSE-1303',
    title: 'Electronic Device & Circuit',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 3,
    semesterName: '3rd Semester',
    termCode: '1.3',
  },
  {
    code: 'CSE-1304',
    title: 'Electronic Device & Circuit (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '1st Year',
    semesterNumber: 3,
    semesterName: '3rd Semester',
    termCode: '1.3',
  },
  {
    code: 'CSE-1305',
    title: 'Object Oriented Programming',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 3,
    semesterName: '3rd Semester',
    termCode: '1.3',
  },
  {
    code: 'CSE-1306',
    title: 'Object Oriented Programming (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '1st Year',
    semesterNumber: 3,
    semesterName: '3rd Semester',
    termCode: '1.3',
  },
  {
    code: 'CSE-1307',
    title: 'Government',
    credits: 3.0,
    type: 'Theory',
    year: '1st Year',
    semesterNumber: 3,
    semesterName: '3rd Semester',
    termCode: '1.3',
  },

  // ─── Year 2: First Semester (4th Semester, 14 Credits) ─────────────────────
  {
    code: 'CSE-2101',
    title: 'Programming Language (Java)',
    credits: 3.0,
    type: 'Theory',
    year: '2nd Year',
    semesterNumber: 4,
    semesterName: '4th Semester',
    termCode: '2.1',
  },
  {
    code: 'CSE-2102',
    title: 'Programming Language (Java) Lab',
    credits: 1.0,
    type: 'Lab',
    year: '2nd Year',
    semesterNumber: 4,
    semesterName: '4th Semester',
    termCode: '2.1',
  },
  {
    code: 'CSE-2103',
    title: 'Data Structure',
    credits: 3.0,
    type: 'Theory',
    year: '2nd Year',
    semesterNumber: 4,
    semesterName: '4th Semester',
    termCode: '2.1',
  },
  {
    code: 'CSE-2104',
    title: 'Data Structure (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '2nd Year',
    semesterNumber: 4,
    semesterName: '4th Semester',
    termCode: '2.1',
  },
  {
    code: 'CSE-2105',
    title: 'Discrete Mathematics',
    credits: 3.0,
    type: 'Theory',
    year: '2nd Year',
    semesterNumber: 4,
    semesterName: '4th Semester',
    termCode: '2.1',
  },
  {
    code: 'CSE-2106',
    title: 'Linear Algebra, Complex Variable & Laplace Transformation',
    credits: 3.0,
    type: 'Theory',
    year: '2nd Year',
    semesterNumber: 4,
    semesterName: '4th Semester',
    termCode: '2.1',
  },

  // ─── Year 2: Second Semester (5th Semester, 11 Credits) ────────────────────
  {
    code: 'CSE-2201',
    title: 'Algorithm (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '2nd Year',
    semesterNumber: 5,
    semesterName: '5th Semester',
    termCode: '2.2',
  },
  {
    code: 'CSE-2202',
    title: 'Algorithm',
    credits: 3.0,
    type: 'Theory',
    year: '2nd Year',
    semesterNumber: 5,
    semesterName: '5th Semester',
    termCode: '2.2',
  },
  {
    code: 'CSE-2203',
    title: 'Microprocessor & Assembly Language',
    credits: 3.0,
    type: 'Theory',
    year: '2nd Year',
    semesterNumber: 5,
    semesterName: '5th Semester',
    termCode: '2.2',
  },
  {
    code: 'CSE-2204',
    title: 'Microprocessor & Assembly Language (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '2nd Year',
    semesterNumber: 5,
    semesterName: '5th Semester',
    termCode: '2.2',
  },
  {
    code: 'CSE-2205',
    title: 'Statistics & Probability',
    credits: 3.0,
    type: 'Theory',
    year: '2nd Year',
    semesterNumber: 5,
    semesterName: '5th Semester',
    termCode: '2.2',
  },

  // ─── Year 2: Third Semester (6th Semester, 13 Credits) ─────────────────────
  {
    code: 'CSE-2301',
    title: 'Theory of Computation',
    credits: 3.0,
    type: 'Theory',
    year: '2nd Year',
    semesterNumber: 6,
    semesterName: '6th Semester',
    termCode: '2.3',
  },
  {
    code: 'CSE-2302',
    title: 'Data Communication',
    credits: 3.0,
    type: 'Theory',
    year: '2nd Year',
    semesterNumber: 6,
    semesterName: '6th Semester',
    termCode: '2.3',
  },
  {
    code: 'CSE-2303',
    title: 'Electrical Drives and Instrumentation',
    credits: 3.0,
    type: 'Theory',
    year: '2nd Year',
    semesterNumber: 6,
    semesterName: '6th Semester',
    termCode: '2.3',
  },
  {
    code: 'CSE-2304',
    title: 'Electrical Drives and Instrumentation (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '2nd Year',
    semesterNumber: 6,
    semesterName: '6th Semester',
    termCode: '2.3',
  },
  {
    code: 'CSE-2305',
    title: 'Web Programming',
    credits: 3.0,
    type: 'Theory',
    year: '2nd Year',
    semesterNumber: 6,
    semesterName: '6th Semester',
    termCode: '2.3',
  },

  // ─── Year 3: First Semester (7th Semester, 14 Credits) ─────────────────────
  {
    code: 'CSE-3101',
    title: 'Database System',
    credits: 3.0,
    type: 'Theory',
    year: '3rd Year',
    semesterNumber: 7,
    semesterName: '7th Semester',
    termCode: '3.1',
  },
  {
    code: 'CSE-3102',
    title: 'Database System (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '3rd Year',
    semesterNumber: 7,
    semesterName: '7th Semester',
    termCode: '3.1',
  },
  {
    code: 'CSE-3103',
    title: 'Operating System',
    credits: 3.0,
    type: 'Theory',
    year: '3rd Year',
    semesterNumber: 7,
    semesterName: '7th Semester',
    termCode: '3.1',
  },
  {
    code: 'CSE-3104',
    title: 'Operating System (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '3rd Year',
    semesterNumber: 7,
    semesterName: '7th Semester',
    termCode: '3.1',
  },
  {
    code: 'CSE-3105',
    title: 'Accounting',
    credits: 3.0,
    type: 'Theory',
    year: '3rd Year',
    semesterNumber: 7,
    semesterName: '7th Semester',
    termCode: '3.1',
  },
  {
    code: 'CSE-3106',
    title: 'VLSI Design',
    credits: 3.0,
    type: 'Theory',
    year: '3rd Year',
    semesterNumber: 7,
    semesterName: '7th Semester',
    termCode: '3.1',
  },

  // ─── Year 3: Second Semester (8th Semester, 14 Credits) ────────────────────
  {
    code: 'CSE-3201',
    title: 'Compiler Design',
    credits: 3.0,
    type: 'Theory',
    year: '3rd Year',
    semesterNumber: 8,
    semesterName: '8th Semester',
    termCode: '3.2',
  },
  {
    code: 'CSE-3202',
    title: 'Compiler Design (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '3rd Year',
    semesterNumber: 8,
    semesterName: '8th Semester',
    termCode: '3.2',
  },
  {
    code: 'CSE-3203',
    title: 'Digital System Design',
    credits: 3.0,
    type: 'Theory',
    year: '3rd Year',
    semesterNumber: 8,
    semesterName: '8th Semester',
    termCode: '3.2',
  },
  {
    code: 'CSE-3204',
    title: 'Digital System Design (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '3rd Year',
    semesterNumber: 8,
    semesterName: '8th Semester',
    termCode: '3.2',
  },
  {
    code: 'CSE-3205',
    title: 'Digital Electronics & Pulse Technique',
    credits: 3.0,
    type: 'Theory',
    year: '3rd Year',
    semesterNumber: 8,
    semesterName: '8th Semester',
    termCode: '3.2',
  },
  {
    code: 'CSE-3206',
    title: 'Software Engineering',
    credits: 3.0,
    type: 'Theory',
    year: '3rd Year',
    semesterNumber: 8,
    semesterName: '8th Semester',
    termCode: '3.2',
  },

  // ─── Year 3: Third Semester (9th Semester, 14 Credits) ─────────────────────
  {
    code: 'CSE-3301',
    title: 'Pattern Recognition',
    credits: 3.0,
    type: 'Theory',
    year: '3rd Year',
    semesterNumber: 9,
    semesterName: '9th Semester',
    termCode: '3.3',
  },
  {
    code: 'CSE-3302',
    title: 'Pattern Recognition (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '3rd Year',
    semesterNumber: 9,
    semesterName: '9th Semester',
    termCode: '3.3',
  },
  {
    code: 'CSE-3303',
    title: 'Computer Network',
    credits: 3.0,
    type: 'Theory',
    year: '3rd Year',
    semesterNumber: 9,
    semesterName: '9th Semester',
    termCode: '3.3',
  },
  {
    code: 'CSE-3304',
    title: 'Computer Network (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '3rd Year',
    semesterNumber: 9,
    semesterName: '9th Semester',
    termCode: '3.3',
  },
  {
    code: 'CSE-3305',
    title: 'E-Commerce',
    credits: 3.0,
    type: 'Theory',
    year: '3rd Year',
    semesterNumber: 9,
    semesterName: '9th Semester',
    termCode: '3.3',
  },
  {
    code: 'CSE-3306',
    title: 'Numerical Method',
    credits: 3.0,
    type: 'Theory',
    year: '3rd Year',
    semesterNumber: 9,
    semesterName: '9th Semester',
    termCode: '3.3',
  },

  // ─── Year 4: First Semester (10th Semester, 13 Credits) ────────────────────
  {
    code: 'CSE-4101',
    title: 'Project & Thesis I',
    credits: 3.0,
    type: 'Theory',
    year: '4th Year',
    semesterNumber: 10,
    semesterName: '10th Semester',
    termCode: '4.1',
  },
  {
    code: 'CSE-4102',
    title: 'Artificial Intelligence',
    credits: 3.0,
    type: 'Theory',
    year: '4th Year',
    semesterNumber: 10,
    semesterName: '10th Semester',
    termCode: '4.1',
  },
  {
    code: 'CSE-4103',
    title: 'Artificial Intelligence (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '4th Year',
    semesterNumber: 10,
    semesterName: '10th Semester',
    termCode: '4.1',
  },
  {
    code: 'CSE-4104',
    title: 'Accounting & Introduction to Finance & International Trade',
    credits: 3.0,
    type: 'Theory',
    year: '4th Year',
    semesterNumber: 10,
    semesterName: '10th Semester',
    termCode: '4.1',
  },
  {
    code: 'CSE-4105',
    title: 'Elective Major I',
    credits: 3.0,
    type: 'Theory',
    year: '4th Year',
    semesterNumber: 10,
    semesterName: '10th Semester',
    termCode: '4.1',
  },

  // ─── Year 4: Second Semester (11th Semester, 11 Credits) ───────────────────
  {
    code: 'CSE-4201',
    title: 'Project & Thesis II',
    credits: 3.0,
    type: 'Theory',
    year: '4th Year',
    semesterNumber: 11,
    semesterName: '11th Semester',
    termCode: '4.2',
  },
  {
    code: 'CSE-4202',
    title: 'Computer Graphics',
    credits: 3.0,
    type: 'Theory',
    year: '4th Year',
    semesterNumber: 11,
    semesterName: '11th Semester',
    termCode: '4.2',
  },
  {
    code: 'CSE-4203',
    title: 'Computer Graphics (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '4th Year',
    semesterNumber: 11,
    semesterName: '11th Semester',
    termCode: '4.2',
  },
  {
    code: 'CSE-4204',
    title: 'System Analysis & Design (Lab)',
    credits: 1.0,
    type: 'Lab',
    year: '4th Year',
    semesterNumber: 11,
    semesterName: '11th Semester',
    termCode: '4.2',
  },
  {
    code: 'CSE-4205',
    title: 'System Analysis & Design',
    credits: 3.0,
    type: 'Theory',
    year: '4th Year',
    semesterNumber: 11,
    semesterName: '11th Semester',
    termCode: '4.2',
  },

  // ─── Year 4: Third Semester (12th Semester, 12 Credits) ────────────────────
  {
    code: 'CSE-4301',
    title: 'Project & Thesis III',
    credits: 3.0,
    type: 'Theory',
    year: '4th Year',
    semesterNumber: 12,
    semesterName: '12th Semester',
    termCode: '4.3',
  },
  {
    code: 'CSE-4302',
    title: 'Elective Major II (System Programming)',
    credits: 3.0,
    type: 'Theory',
    year: '4th Year',
    semesterNumber: 12,
    semesterName: '12th Semester',
    termCode: '4.3',
  },
  {
    code: 'CSE-4303',
    title: 'Peripheral and Interfacing',
    credits: 3.0,
    type: 'Theory',
    year: '4th Year',
    semesterNumber: 12,
    semesterName: '12th Semester',
    termCode: '4.3',
  },
  {
    code: 'CSE-4304',
    title: 'Computer Organization & Architecture',
    credits: 3.0,
    type: 'Theory',
    year: '4th Year',
    semesterNumber: 12,
    semesterName: '12th Semester',
    termCode: '4.3',
  },
];

export async function syncCseRealCoursesToDatabase() {
  const mongoUri =
    process.env.MONGO_URI ||
    'mongodb+srv://creativenexusit_db_user:nYXS28TfBcCJCdMn@cluster0.0hetbd3.mongodb.net/dailycampus?retryWrites=true&w=majority';

  console.log('⚡ Connecting to MongoDB Atlas for CSE courses sync...');
  await mongoose.connect(mongoUri);

  // 1. Locate CSE Department
  let cseDept = await Department.findOne({ shortCode: 'CSE' });
  if (!cseDept) {
    console.log('CSE Department not found, creating CSE department...');
    cseDept = await Department.create({
      shortCode: 'CSE',
      name: 'Department of Computer Science & Engineering',
      officeRoom: 'Block A, Level 4, Room 401',
      building: 'Academic Block A',
      headName: 'Dr. Mahmudul Hasan',
      headContact: '+88 0175555 9303',
      email: 'cse.head@bu.edu.bd',
      status: 'Active',
      studentsCount: 650,
      facultyCount: 32,
      roomsCount: 14,
      batchesCount: 10,
    });
  }

  console.log(`Found CSE Department: ${cseDept.name} (${cseDept._id})`);

  // 2. Remove all existing demo CSE courses
  const deletedOldCourses = await Course.deleteMany({ departmentId: cseDept._id });
  console.log(`🧹 Removed ${deletedOldCourses.deletedCount} old demo courses for CSE.`);

  // 3. Insert all 67 real CSE courses
  const courseDocs = CSE_REAL_COURSES.map(c => ({
    departmentId: cseDept._id,
    code: c.code,
    title: c.title,
    credits: c.credits,
    type: c.type.toUpperCase(),
    semester: c.semesterName,
    termCode: c.termCode,
    status: 'Active',
  }));

  const insertedCourses = await Course.insertMany(courseDocs);
  console.log(`✅ Successfully inserted ${insertedCourses.length} real CSE courses into 'courses' collection.`);

  // 4. Build 12 Semesters Curriculum Structure
  const terms = [
    { year: '1st Year', semNum: 1, termCode: '1.1', title: '1st Year 1st Semester (Term 1.1)' },
    { year: '1st Year', semNum: 2, termCode: '1.2', title: '1st Year 2nd Semester (Term 1.2)' },
    { year: '1st Year', semNum: 3, termCode: '1.3', title: '1st Year 3rd Semester (Term 1.3)' },
    { year: '2nd Year', semNum: 4, termCode: '2.1', title: '2nd Year 1st Semester (Term 2.1)' },
    { year: '2nd Year', semNum: 5, termCode: '2.2', title: '2nd Year 2nd Semester (Term 2.2)' },
    { year: '2nd Year', semNum: 6, termCode: '2.3', title: '2nd Year 3rd Semester (Term 2.3)' },
    { year: '3rd Year', semNum: 7, termCode: '3.1', title: '3rd Year 1st Semester (Term 3.1)' },
    { year: '3rd Year', semNum: 8, termCode: '3.2', title: '3rd Year 2nd Semester (Term 3.2)' },
    { year: '3rd Year', semNum: 9, termCode: '3.3', title: '3rd Year 3rd Semester (Term 3.3)' },
    { year: '4th Year', semNum: 10, termCode: '4.1', title: '4th Year 1st Semester (Term 4.1)' },
    { year: '4th Year', semNum: 11, termCode: '4.2', title: '4th Year 2nd Semester (Term 4.2)' },
    { year: '4th Year', semNum: 12, termCode: '4.3', title: '4th Year 3rd Semester (Term 4.3)' },
  ];

  const curriculumStructure = terms.map(t => {
    const semCourses = CSE_REAL_COURSES.filter(c => c.termCode === t.termCode);
    return {
      year: t.year,
      semesterNumber: t.semNum,
      semesterTerm: t.termCode,
      semesterTitle: t.title,
      courses: semCourses.map(c => ({
        code: c.code,
        title: c.title,
        credit: c.credits,
        type: c.type.toUpperCase() as 'THEORY' | 'LAB' | 'PROJECT',
        prerequisite: '',
        syllabusOverview: '',
      })),
    };
  });

  const totalCredits = CSE_REAL_COURSES.reduce((acc, c) => acc + c.credits, 0);

  // Upsert Curriculum for CSE
  const existingCurriculum = await Curriculum.findOne({ departmentId: cseDept._id });
  if (existingCurriculum) {
    existingCurriculum.curriculumTitle = 'B.Sc. in Computer Science & Engineering (Tri-Semester Curriculum)';
    existingCurriculum.systemType = 'TRI_SEMESTER';
    existingCurriculum.totalCredits = totalCredits;
    existingCurriculum.structure = curriculumStructure as any;
    await existingCurriculum.save();
    console.log(`✅ Updated existing Curriculum for CSE with ${totalCredits} total credits and 12 terms.`);
  } else {
    await Curriculum.create({
      departmentId: cseDept._id,
      curriculumTitle: 'B.Sc. in Computer Science & Engineering (Tri-Semester Curriculum)',
      systemType: 'TRI_SEMESTER',
      totalCredits,
      structure: curriculumStructure,
    });
    console.log(`✅ Created new Curriculum for CSE with ${totalCredits} total credits and 12 terms.`);
  }

  // 5. Update or Upsert SemesterConfig for CSE
  await SemesterConfig.findOneAndUpdate(
    { departmentId: cseDept._id },
    {
      systemType: 'TRI_SEMESTER',
      totalSemesters: 12,
      academicYear: '2026-2027',
      isRegistrationOpen: true,
    },
    { upsert: true, new: true }
  );
  console.log(`✅ Updated SemesterConfig for CSE (12 Semesters, TRI_SEMESTER).`);

  await mongoose.disconnect();
  console.log('🎉 All CSE real courses and curriculum synchronized successfully to MongoDB Atlas database!');
}

if (process.argv[1]?.includes('sync_cse_real_courses')) {
  syncCseRealCoursesToDatabase().catch(err => {
    console.error('❌ Sync error:', err);
    process.exit(1);
  });
}
