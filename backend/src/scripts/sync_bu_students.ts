import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/identity/User.js';
import { StudentProfile } from '../models/identity/StudentProfile.js';
import { Department } from '../models/infrastructure/Department.js';
import { Batch } from '../models/infrastructure/Batch.js';

dotenv.config();

export const BU_STUDENTS = [
  // ── CSE (Computer Science & Engineering) ─────────────────────────
  {
    studentId: '0421-2101',
    name: 'Tanvir Hasan',
    email: 'tanvir@student.dailycampus.edu',
    deptCode: 'CSE',
    batchCode: '56',
    section: 'A',
    phone: '01711224421',
    semester: 4,
  },
  {
    studentId: '20230104056',
    name: 'Nazmul Hasan',
    email: '20230104056@students.bu.edu.bd',
    deptCode: 'CSE',
    batchCode: '56',
    section: 'A',
    phone: '01711000056',
    semester: 4,
  },
  {
    studentId: '20230104088',
    name: 'Mehedi Hasan',
    email: 'mehedi.cse@students.bu.edu.bd',
    deptCode: 'CSE',
    batchCode: '56',
    section: 'B',
    phone: '01712000088',
    semester: 4,
  },
  {
    studentId: '20230104012',
    name: 'Farzana Akter',
    email: 'farzana.cse@students.bu.edu.bd',
    deptCode: 'CSE',
    batchCode: '57',
    section: 'A',
    phone: '01713000012',
    semester: 3,
  },
  {
    studentId: '20230104045',
    name: 'Mahir Faisal',
    email: 'mahir.cse@students.bu.edu.bd',
    deptCode: 'CSE',
    batchCode: '57',
    section: 'B',
    phone: '01714000045',
    semester: 3,
  },
  {
    studentId: '20240104001',
    name: 'Nusrat Jahan',
    email: 'nusrat.cse@students.bu.edu.bd',
    deptCode: 'CSE',
    batchCode: '58',
    section: 'A',
    phone: '01715000001',
    semester: 2,
  },

  // ── BBA (Business Administration) ────────────────────────────────
  {
    studentId: '20230201015',
    name: 'Samiul Alom',
    email: 'samiul.bba@students.bu.edu.bd',
    deptCode: 'BBA',
    batchCode: '29',
    section: 'A',
    phone: '01811000015',
    semester: 4,
  },
  {
    studentId: '20230201042',
    name: 'Anika Tabassum',
    email: 'anika.bba@students.bu.edu.bd',
    deptCode: 'BBA',
    batchCode: '29',
    section: 'B',
    phone: '01812000042',
    semester: 4,
  },
  {
    studentId: '20230201078',
    name: 'Rashedul Karim',
    email: 'rashedul.bba@students.bu.edu.bd',
    deptCode: 'BBA',
    batchCode: '30',
    section: 'A',
    phone: '01813000078',
    semester: 2,
  },

  // ── EEE (Electrical & Electronic Engineering) ────────────────────
  {
    studentId: '20230301007',
    name: 'Shakil Ahmed',
    email: 'shakil.eee@students.bu.edu.bd',
    deptCode: 'EEE',
    batchCode: '41',
    section: 'A',
    phone: '01911000007',
    semester: 4,
  },
  {
    studentId: '20230301033',
    name: 'Farhan Labib',
    email: 'farhan.eee@students.bu.edu.bd',
    deptCode: 'EEE',
    batchCode: '42',
    section: 'A',
    phone: '01912000033',
    semester: 2,
  },

  // ── ARCH (Architecture) ──────────────────────────────────────────
  {
    studentId: '20230401019',
    name: 'Tahsin Ahsan',
    email: 'tahsin.arch@students.bu.edu.bd',
    deptCode: 'ARCH',
    batchCode: '18',
    section: 'A',
    phone: '01611000019',
    semester: 5,
  },
  {
    studentId: '20230401050',
    name: 'Sumaiya Kabir',
    email: 'sumaiya.arch@students.bu.edu.bd',
    deptCode: 'ARCH',
    batchCode: '19',
    section: 'A',
    phone: '01612000050',
    semester: 3,
  },

  // ── LAW (Law) ────────────────────────────────────────────────────
  {
    studentId: '20230501021',
    name: 'Arifur Rahman',
    email: 'arifur.law@students.bu.edu.bd',
    deptCode: 'LAW',
    batchCode: '34',
    section: 'A',
    phone: '01511000021',
    semester: 4,
  },
  {
    studentId: '20230501066',
    name: 'Nabila Haque',
    email: 'nabila.law@students.bu.edu.bd',
    deptCode: 'LAW',
    batchCode: '35',
    section: 'A',
    phone: '01512000066',
    semester: 2,
  },

  // ── PHARM (Pharmacy) ─────────────────────────────────────────────
  {
    studentId: '20230601014',
    name: 'Sharmin Sultana',
    email: 'sharmin.pharm@students.bu.edu.bd',
    deptCode: 'PHARM',
    batchCode: '22',
    section: 'A',
    phone: '01721000014',
    semester: 4,
  },
  {
    studentId: '20230601039',
    name: 'Mahmudul Haque',
    email: 'mahmudul.pharm@students.bu.edu.bd',
    deptCode: 'PHARM',
    batchCode: '23',
    section: 'A',
    phone: '01722000039',
    semester: 2,
  },

  // ── ENG (English) ────────────────────────────────────────────────
  {
    studentId: '20230701027',
    name: 'Afrina Zaman',
    email: 'afrina.eng@students.bu.edu.bd',
    deptCode: 'ENG',
    batchCode: '25',
    section: 'A',
    phone: '01731000027',
    semester: 4,
  },

  // ── ECO (Economics) ──────────────────────────────────────────────
  {
    studentId: '20230801018',
    name: 'Sajjad Hossain',
    email: 'sajjad.eco@students.bu.edu.bd',
    deptCode: 'ECO',
    batchCode: '16',
    section: 'A',
    phone: '01741000018',
    semester: 4,
  },

  // ── MATH (Mathematics) ───────────────────────────────────────────
  {
    studentId: '20230901009',
    name: 'Imran Hossain',
    email: 'imran.math@students.bu.edu.bd',
    deptCode: 'MATH',
    batchCode: '13',
    section: 'A',
    phone: '01751000009',
    semester: 3,
  },

  // ── SOC (Sociology) ──────────────────────────────────────────────
  {
    studentId: '20231001025',
    name: 'Jannatul Ferdous',
    email: 'jannatul.soc@students.bu.edu.bd',
    deptCode: 'SOC',
    batchCode: '14',
    section: 'A',
    phone: '01761000025',
    semester: 3,
  },
];

export async function syncBuStudents() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is missing from environment variables');
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB Atlas for BU Students Sync...');

  // 1. Fetch live departments map
  const depts = await Department.find();
  const deptMap = new Map<string, mongoose.Types.ObjectId>();
  depts.forEach(d => {
    const code = (d.shortCode || (d as any).code || '').toUpperCase().trim();
    if (code) deptMap.set(code, d._id as mongoose.Types.ObjectId);
  });

  let syncedCount = 0;

  for (const s of BU_STUDENTS) {
    let deptId = deptMap.get(s.deptCode.toUpperCase());
    if (!deptId) {
      const fallbackDept = await Department.findOne({ shortCode: 'CSE' });
      deptId = fallbackDept?._id as mongoose.Types.ObjectId;
    }

    // Resolve or create Batch
    let batch = await Batch.findOne({
      departmentId: deptId,
      $or: [{ batchCode: s.batchCode }, { batchName: `Batch ${s.batchCode}` }],
    });
    if (!batch) {
      batch = await Batch.create({
        departmentId: deptId,
        batchName: `Batch ${s.batchCode}`,
        batchCode: s.batchCode,
        sections: [s.section],
        currentSemester: s.semester,
        status: 'ACTIVE',
      });
    }

    // Resolve or create User
    const cleanEmail = s.email.toLowerCase().trim();
    let user = await User.findOne({ email: cleanEmail });
    if (!user) {
      user = await User.create({
        name: s.name,
        email: cleanEmail,
        password: 'password123',
        role: 'STUDENT',
        departmentRole: 'NONE',
        departmentId: deptId,
        isFirstLogin: false,
        status: 'ACTIVE',
      });
    } else {
      user.name = s.name;
      user.departmentId = deptId;
      await user.save();
    }

    // Resolve or create StudentProfile
    const phoneLast4 = s.phone.slice(-4);
    const currentYear = new Date().getFullYear();
    const admissionYear = currentYear - 1;
    const passingYear = admissionYear + 4;

    let profile = await StudentProfile.findOne({ studentId: s.studentId });
    if (!profile) {
      profile = await StudentProfile.create({
        userId: user._id,
        studentId: s.studentId,
        phone: s.phone,
        phoneLast4,
        departmentId: deptId,
        admissionBatchId: batch._id,
        currentBatchId: batch._id,
        currentSection: s.section,
        currentSemester: s.semester,
        admissionYear,
        passingYear,
        tenureStatus: 'ACTIVE',
      });
      syncedCount++;
    } else {
      profile.userId = user._id as mongoose.Types.ObjectId;
      profile.departmentId = deptId;
      profile.admissionBatchId = batch._id as mongoose.Types.ObjectId;
      profile.currentBatchId = batch._id as mongoose.Types.ObjectId;
      profile.currentSection = s.section;
      profile.currentSemester = s.semester;
      profile.phone = s.phone;
      profile.phoneLast4 = phoneLast4;
      await profile.save();
      syncedCount++;
    }
  }

  console.log(`Successfully synced ${syncedCount} BU Students into MongoDB Atlas!`);
  await mongoose.disconnect();
}

// Auto-run if executed directly
if (process.argv[1]?.endsWith('sync_bu_students.ts') || process.argv[1]?.endsWith('sync_bu_students.js')) {
  syncBuStudents()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('Student Sync Error:', err);
      process.exit(1);
    });
}
