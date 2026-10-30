import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/identity/User.js';
import { TeacherProfile } from '../models/identity/TeacherProfile.js';
import { Department } from '../models/infrastructure/Department.js';

dotenv.config();

export interface FacultyRawItem {
  name: string;
  category: string;
  designation: string;
  departmentRole: 'HEAD' | 'COORDINATOR' | 'NONE';
  phone: string;
  email: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE';
  officeRoom?: string;
  facultyCode: string;
  initials: string;
}

export const CSE_REAL_FACULTY: FacultyRawItem[] = [
  // ─── Professor & Head Of The Department ──────────────────────────────────
  {
    name: 'Md. Sadiq Iqbal',
    category: 'Professor & Head Of The Department',
    designation: 'Professor',
    departmentRole: 'HEAD',
    phone: '+8801755559312',
    email: 'sadiq.iqbal@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-401, Block A',
    facultyCode: 'FAC-CSE-SI',
    initials: 'MSI',
  },

  // ─── Professor ───────────────────────────────────────────────────────────
  {
    name: 'Prof. Dr. Md. Asraf Ali',
    category: 'Professor',
    designation: 'Professor',
    departmentRole: 'NONE',
    phone: '01717272969',
    email: 'asrafbabu@hotmail.com',
    status: 'ACTIVE',
    officeRoom: 'Room-402, Block A',
    facultyCode: 'FAC-CSE-AA',
    initials: 'MAA',
  },

  // ─── Associate Professor ─────────────────────────────────────────────────
  {
    name: 'Rokeya Khatun',
    category: 'Associate Professor',
    designation: 'Associate Professor',
    departmentRole: 'NONE',
    phone: '01674896020',
    email: 'rokeya.khatun@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-403, Block A',
    facultyCode: 'FAC-CSE-RK',
    initials: 'RK',
  },

  // ─── Assistant Professor ─────────────────────────────────────────────────
  {
    name: 'Mohammed Ibrahim Hussain',
    category: 'Assistant Professor',
    designation: 'Assistant Professor',
    departmentRole: 'NONE',
    phone: '+8801715801918',
    email: 'ibrahim.hussain@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-404, Block A',
    facultyCode: 'FAC-CSE-IH',
    initials: 'MIH',
  },
  {
    name: 'Umme Salma',
    category: 'Assistant Professor',
    designation: 'Assistant Professor',
    departmentRole: 'NONE',
    phone: '01739390812',
    email: 'umme.salma@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-404, Block A',
    facultyCode: 'FAC-CSE-US',
    initials: 'US',
  },
  {
    name: 'Mohammad Arifin Rahman Khan',
    category: 'Assistant Professor',
    designation: 'Assistant Professor',
    departmentRole: 'NONE',
    phone: '01707368066',
    email: 'arifincsebu@gmail.com',
    status: 'ACTIVE',
    officeRoom: 'Room-405, Block A',
    facultyCode: 'FAC-CSE-AK',
    initials: 'MARK',
  },

  // ─── Lecturer ────────────────────────────────────────────────────────────
  {
    name: 'Md. Riaz Uddin',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '01533163642',
    email: 'riaz.uddin@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-406, Block A',
    facultyCode: 'FAC-CSE-RU',
    initials: 'MRU',
  },
  {
    name: 'Pabon Shaha Chowdhury',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '01303240454',
    email: 'pabonshahacse15@gmail.com',
    status: 'ACTIVE',
    officeRoom: 'Room-406, Block A',
    facultyCode: 'FAC-CSE-PC',
    initials: 'PSC',
  },
  {
    name: 'Akash Kumar Pal',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '01984585472',
    email: 'akash.kumar@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-407, Block A',
    facultyCode: 'FAC-CSE-AP',
    initials: 'AKP',
  },
  {
    name: 'Rifat Uz Zaman',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '01799015977',
    email: 'rifatuz28@gmail.com',
    status: 'ACTIVE',
    officeRoom: 'Room-407, Block A',
    facultyCode: 'FAC-CSE-RZ',
    initials: 'RUZ',
  },
  {
    name: 'Tanveer Hasan',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '01952347342',
    email: 'tanveer.hasan@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-408, Block A',
    facultyCode: 'FAC-CSE-TH',
    initials: 'TH',
  },
  {
    name: 'Md. Ibrahim Hosen Sojib',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '01401732897',
    email: 'ibrahimhosen0119@gmail.com',
    status: 'ACTIVE',
    officeRoom: 'Room-408, Block A',
    facultyCode: 'FAC-CSE-IS',
    initials: 'MIHS',
  },
  {
    name: 'Nurul Amin Nahid',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '01842955519',
    email: 'nurul.nahid@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-409, Block A',
    facultyCode: 'FAC-CSE-NN',
    initials: 'NAN',
  },
  {
    name: 'Antar Sarker',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '01770615276',
    email: 'antar.sarker@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-409, Block A',
    facultyCode: 'FAC-CSE-AS',
    initials: 'AS',
  },
  {
    name: 'Md. Mamun',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '01794696753',
    email: 'abdullah.mamun@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-410, Block A',
    facultyCode: 'FAC-CSE-MM',
    initials: 'MM',
  },
  {
    name: 'Mahmud Naeem',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '+880 1349029320',
    email: 'mahmud.naeem@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-410, Block A',
    facultyCode: 'FAC-CSE-MN',
    initials: 'MN',
  },
  {
    name: 'Siam Sadik Nayem',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '01521560084',
    email: 'sadik.siam@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-411, Block A',
    facultyCode: 'FAC-CSE-SN',
    initials: 'SSN',
  },
  {
    name: 'Khandaker Tanha Tasnia',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '01752837255',
    email: 'khandaker.tanha@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-411, Block A',
    facultyCode: 'FAC-CSE-KT',
    initials: 'KTT',
  },
  {
    name: 'Md. Mesbahuddin Hasib',
    category: 'Lecturer',
    designation: 'Lecturer',
    departmentRole: 'NONE',
    phone: '01306006200',
    email: 'mesbah.hasib@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Room-412, Block A',
    facultyCode: 'FAC-CSE-MH',
    initials: 'MMH',
  },

  // ─── Part Time ───────────────────────────────────────────────────────────
  {
    name: 'Ashraful Kabir',
    category: 'Part Time',
    designation: 'Adjunct Faculty',
    departmentRole: 'NONE',
    phone: '01672013328',
    email: 'smile243anik@gmail.com',
    status: 'ACTIVE',
    officeRoom: 'Faculty Lounge, Block A',
    facultyCode: 'FAC-CSE-AKB',
    initials: 'AK',
  },
  {
    name: 'Faria Afrin Niha',
    category: 'Part Time',
    designation: 'Adjunct Faculty',
    departmentRole: 'NONE',
    phone: '01626380979',
    email: 'faria.afrin@bu.edu.bd',
    status: 'ACTIVE',
    officeRoom: 'Faculty Lounge, Block A',
    facultyCode: 'FAC-CSE-FN',
    initials: 'FAN',
  },

  // ─── On Study Leave ──────────────────────────────────────────────────────
  {
    name: 'Md. Iftekharul Islam',
    category: 'On Study Leave',
    designation: 'Assistant Professor',
    departmentRole: 'NONE',
    phone: '01676053439',
    email: 'iftekharul.islam@bu.edu.bd',
    status: 'ON_LEAVE',
    officeRoom: 'On Study Leave',
    facultyCode: 'FAC-CSE-II',
    initials: 'MII',
  },
  {
    name: 'Muhammad Minoar Hossain',
    category: 'On Study Leave',
    designation: 'Assistant Professor',
    departmentRole: 'NONE',
    phone: '01951895512',
    email: 'minoar.hossain@bu.edu.bd',
    status: 'ON_LEAVE',
    officeRoom: 'On Study Leave',
    facultyCode: 'FAC-CSE-MNH',
    initials: 'MMH2',
  },
  {
    name: 'Reshma Ahmed Swarna',
    category: 'On Study Leave',
    designation: 'Assistant Professor',
    departmentRole: 'NONE',
    phone: '01625697271',
    email: 'reshma.ahmed@bu.edu.bd',
    status: 'ON_LEAVE',
    officeRoom: 'On Study Leave',
    facultyCode: 'FAC-CSE-RS',
    initials: 'RAS',
  },

  // ─── Ex Faculty ──────────────────────────────────────────────────────────
  {
    name: 'Sadia Afrin Shampa',
    category: 'Ex Faculty',
    designation: 'Former Faculty',
    departmentRole: 'NONE',
    phone: '01717559069',
    email: 'sadia.afrin@bu.edu.bd',
    status: 'INACTIVE',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-SAS',
    initials: 'SAS',
  },
  {
    name: 'Zakir Hossain',
    category: 'Ex Faculty',
    designation: 'Former Faculty',
    departmentRole: 'NONE',
    phone: '01700000001',
    email: 'zakir.hossain@bu.edu.bd',
    status: 'INACTIVE',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-ZH',
    initials: 'ZH',
  },
  {
    name: 'Shishir Mallick',
    category: 'Ex Faculty',
    designation: 'Former Faculty',
    departmentRole: 'NONE',
    phone: '01777161961',
    email: 'shishir9250@gmail.com',
    status: 'INACTIVE',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-SM',
    initials: 'SM',
  },
  {
    name: 'Afsana Islam',
    category: 'Ex Faculty',
    designation: 'Former Faculty',
    departmentRole: 'NONE',
    phone: '01677266849',
    email: 'afsanahridita28@gmail.com',
    status: 'INACTIVE',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-AI',
    initials: 'AI',
  },
  {
    name: 'Md. Ahsan Habib',
    category: 'Ex Faculty',
    designation: 'Former Faculty',
    departmentRole: 'NONE',
    phone: '01303630790',
    email: 'ahsan.habib@bu.edu.bd',
    status: 'INACTIVE',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-AH',
    initials: 'MAH',
  },
  {
    name: 'Md. Wahidur Rahman',
    category: 'Ex Faculty',
    designation: 'Former Faculty',
    departmentRole: 'NONE',
    phone: '01779208267',
    email: 'wahidur.rahman@bu.edu.bd',
    status: 'INACTIVE',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-WR',
    initials: 'MWR',
  },
  {
    name: 'Tanvir Ahmed',
    category: 'Ex Faculty',
    designation: 'Former Faculty',
    departmentRole: 'NONE',
    phone: '01816299924',
    email: 'tanvir.ahmed@bu.edu.bd',
    status: 'INACTIVE',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-TA',
    initials: 'TA',
  },
  {
    name: 'Md. Shovon',
    category: 'Ex Faculty',
    designation: 'Former Faculty',
    departmentRole: 'NONE',
    phone: '01768668915',
    email: 'md.shovon@bu.edu.bd',
    status: 'INACTIVE',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-MS',
    initials: 'MS',
  },
  {
    name: 'Md. Fahad Hossain',
    category: 'Ex Faculty',
    designation: 'Former Faculty',
    departmentRole: 'NONE',
    phone: '01946704373',
    email: 'fahad.hossain@bu.edu.bd',
    status: 'INACTIVE',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-FH',
    initials: 'MFH',
  },
];

export async function syncCseRealFacultyToDatabase() {
  const mongoUri =
    process.env.MONGO_URI ||
    'mongodb+srv://creativenexusit_db_user:nYXS28TfBcCJCdMn@cluster0.0hetbd3.mongodb.net/dailycampus?retryWrites=true&w=majority';

  console.log('⚡ Connecting to MongoDB Atlas for CSE faculty sync...');
  await mongoose.connect(mongoUri);

  // 1. Locate CSE Department
  const cseDept = await Department.findOne({ shortCode: 'CSE' });
  if (!cseDept) {
    throw new Error('CSE Department not found in database');
  }

  console.log(`Found CSE Department: ${cseDept.name} (${cseDept._id})`);

  // Update Department Head to Md. Sadiq Iqbal
  cseDept.headName = 'Md. Sadiq Iqbal';
  cseDept.headContact = '+8801755559312';
  cseDept.email = 'sadiq.iqbal@bu.edu.bd';
  cseDept.facultyCount = CSE_REAL_FACULTY.length;
  await cseDept.save();
  console.log(`✅ Updated CSE Department Head to Md. Sadiq Iqbal (${cseDept.email})`);

  // 2. Find all existing CSE teachers and remove old demo records
  const oldCseProfiles = await TeacherProfile.find({ departmentId: cseDept._id });
  const oldUserIds = oldCseProfiles.map(p => p.userId);

  // Also find users with deptCode CSE or emails matching old demo teachers
  const demoEmails = [
    'cse.head@dailycampus.edu',
    'teacher@dailycampus.edu',
    'sadia.cse@dailycampus.edu',
    'tanvir.cse@dailycampus.edu',
    'monirul.cse@dailycampus.edu',
    'dr.rahim@dailycampus.edu',
    'coordinator.cse@dailycampus.edu',
  ];

  await TeacherProfile.deleteMany({
    $or: [{ departmentId: cseDept._id }, { userId: { $in: oldUserIds } }, { officialEmail: { $in: demoEmails } }],
  });

  await User.deleteMany({
    $or: [{ _id: { $in: oldUserIds } }, { email: { $in: demoEmails } }],
  });

  console.log(`🧹 Cleaned ${oldCseProfiles.length} old demo faculty records from CSE.`);

  // 3. Insert all 33 real CSE faculty members
  let insertedCount = 0;
  for (const f of CSE_REAL_FACULTY) {
    // Check if user already exists
    let user = await User.findOne({ email: f.email.toLowerCase().trim() });
    if (!user) {
      user = await User.create({
        name: f.name.trim(),
        email: f.email.toLowerCase().trim(),
        password: 'password123',
        role: f.departmentRole === 'HEAD' ? 'DEPT_ADMIN' : 'TEACHER',
        departmentRole: f.departmentRole,
        departmentId: cseDept._id,
        status: f.status === 'ACTIVE' ? 'ACTIVE' : f.status === 'ON_LEAVE' ? 'ON_LEAVE' : 'INACTIVE',
        isFirstLogin: false,
      });
    } else {
      user.name = f.name.trim();
      user.role = f.departmentRole === 'HEAD' ? 'DEPT_ADMIN' : 'TEACHER';
      user.departmentRole = f.departmentRole;
      user.departmentId = cseDept._id;
      user.status = f.status === 'ACTIVE' ? 'ACTIVE' : f.status === 'ON_LEAVE' ? 'ON_LEAVE' : 'INACTIVE';
      await user.save();
    }

    // Create TeacherProfile
    await TeacherProfile.create({
      userId: user._id,
      departmentId: cseDept._id,
      designation: f.designation,
      officialEmail: f.email.toLowerCase().trim(),
      phone: f.phone.trim(),
      roomNumber: f.officeRoom || 'Academic Block A',
      initials: f.initials,
      facultyCode: f.facultyCode,
      avatar: '',
      category: f.category,
    });

    insertedCount++;
  }

  console.log(`✅ Successfully seeded ${insertedCount} real CSE faculty members into live database.`);

  await mongoose.disconnect();
  console.log('🎉 Live MongoDB Atlas database updated with official CSE faculty!');
}

if (process.argv[1]?.includes('sync_cse_real_faculty')) {
  syncCseRealFacultyToDatabase().catch(err => {
    console.error('❌ Sync error:', err);
    process.exit(1);
  });
}
