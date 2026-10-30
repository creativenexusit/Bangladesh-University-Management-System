import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Department } from '../models/infrastructure/Department.js';

dotenv.config();

/**
 * Official Academic Departments of Bangladesh University
 * Directly synced to MongoDB Atlas production database.
 */
export const BU_DEPARTMENTS = [
  {
    shortCode: 'ARCH',
    name: 'Department of Architecture',
    officeRoom: 'Block A, Level 5, Room 502',
    building: 'Academic Block A',
    headName: 'Head of Architecture',
    headContact: '+88 0175555 9301',
    email: 'arch.head@bu.edu.bd',
    status: 'Active',
    studentsCount: 180,
    facultyCount: 14,
    roomsCount: 6,
    batchesCount: 5,
  },
  {
    shortCode: 'BBA',
    name: 'Department of Business Administration',
    officeRoom: 'Block C, Level 2, Room 204',
    building: 'Academic Block C',
    headName: 'Dr. Farhana Sultana',
    headContact: '+88 0175555 9302',
    email: 'bba.head@bu.edu.bd',
    status: 'Active',
    studentsCount: 520,
    facultyCount: 26,
    roomsCount: 10,
    batchesCount: 12,
  },
  {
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
  },
  {
    shortCode: 'ECO',
    name: 'Department of Economics',
    officeRoom: 'Block B, Level 3, Room 305',
    building: 'Academic Block B',
    headName: 'Head of Economics',
    headContact: '+88 0175555 9304',
    email: 'eco.head@bu.edu.bd',
    status: 'Active',
    studentsCount: 210,
    facultyCount: 12,
    roomsCount: 5,
    batchesCount: 4,
  },
  {
    shortCode: 'EEE',
    name: 'Department of Electrical & Electronic Engineering',
    officeRoom: 'Block B, Level 3, Room 301',
    building: 'Academic Block B',
    headName: 'Dr. Ashikur Rahman',
    headContact: '+88 0175555 9305',
    email: 'eee.head@bu.edu.bd',
    status: 'Active',
    studentsCount: 380,
    facultyCount: 20,
    roomsCount: 8,
    batchesCount: 6,
  },
  {
    shortCode: 'ENG',
    name: 'Department of English',
    officeRoom: 'Block A, Level 3, Room 308',
    building: 'Academic Block A',
    headName: 'Head of English',
    headContact: '+88 0175555 9306',
    email: 'eng.head@bu.edu.bd',
    status: 'Active',
    studentsCount: 260,
    facultyCount: 15,
    roomsCount: 6,
    batchesCount: 6,
  },
  {
    shortCode: 'LAW',
    name: 'Department of Law',
    officeRoom: 'Block C, Level 3, Room 302',
    building: 'Academic Block C',
    headName: 'Head of Law',
    headContact: '+88 0175555 9307',
    email: 'law.head@bu.edu.bd',
    status: 'Active',
    studentsCount: 310,
    facultyCount: 16,
    roomsCount: 6,
    batchesCount: 5,
  },
  {
    shortCode: 'MATH',
    name: 'Department of Mathematics',
    officeRoom: 'Block B, Level 2, Room 209',
    building: 'Academic Block B',
    headName: 'Head of Mathematics',
    headContact: '+88 0175555 9308',
    email: 'math.head@bu.edu.bd',
    status: 'Active',
    studentsCount: 140,
    facultyCount: 10,
    roomsCount: 4,
    batchesCount: 4,
  },
  {
    shortCode: 'PHARM',
    name: 'Department of Pharmacy',
    officeRoom: 'Health Science Building, Room 101',
    building: 'Health Science Complex',
    headName: 'Head of Pharmacy',
    headContact: '+88 0175555 9309',
    email: 'pharm.head@bu.edu.bd',
    status: 'Active',
    studentsCount: 320,
    facultyCount: 18,
    roomsCount: 8,
    batchesCount: 6,
  },
  {
    shortCode: 'SOC',
    name: 'Department of Sociology',
    officeRoom: 'Block B, Level 4, Room 406',
    building: 'Academic Block B',
    headName: 'Head of Sociology',
    headContact: '+88 0175555 9310',
    email: 'soc.head@bu.edu.bd',
    status: 'Active',
    studentsCount: 190,
    facultyCount: 11,
    roomsCount: 5,
    batchesCount: 4,
  },
];

export async function syncDatabaseDepartments() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dailycampus';
  console.log('Connecting to MongoDB Atlas Database...');
  await mongoose.connect(mongoUri);
  console.log(`Connected to host: ${mongoose.connection.host}, database: ${mongoose.connection.name}`);

  for (const dept of BU_DEPARTMENTS) {
    const res = await Department.findOneAndUpdate(
      { shortCode: dept.shortCode },
      { $set: dept },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log(`✅ Synced into DB [${res.shortCode}]: ${res.name} (ID: ${res._id})`);
  }

  const count = await Department.countDocuments();
  console.log(`\n🎉 Total permanent departments in MongoDB collection 'departments': ${count}`);

  await mongoose.disconnect();
  console.log('Database connection closed safely.');
}

if (process.argv[1] && process.argv[1].endsWith('sync_bu_departments.ts')) {
  syncDatabaseDepartments().catch(err => {
    console.error('Database sync error:', err);
    process.exit(1);
  });
}
