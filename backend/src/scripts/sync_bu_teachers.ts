import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/identity/User.js';
import { TeacherProfile } from '../models/identity/TeacherProfile.js';
import { Department } from '../models/infrastructure/Department.js';

dotenv.config();

export const BU_TEACHERS = [
  // ─── CSE (Computer Science & Engineering) ──────────────────────────────
  // ─── CSE (Computer Science & Engineering - 33 Real Faculty Members) ────
  {
    name: 'Md. Sadiq Iqbal',
    email: 'sadiq.iqbal@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Professor',
    phone: '+8801755559312',
    officeRoom: 'Room-401, Block A',
    facultyCode: 'FAC-CSE-SI',
    initials: 'MSI',
    departmentRole: 'HEAD',
  },
  {
    name: 'Prof. Dr. Md. Asraf Ali',
    email: 'asrafbabu@hotmail.com',
    deptCode: 'CSE',
    designation: 'Professor',
    phone: '01717272969',
    officeRoom: 'Room-402, Block A',
    facultyCode: 'FAC-CSE-AA',
    initials: 'MAA',
    departmentRole: 'NONE',
  },
  {
    name: 'Rokeya Khatun',
    email: 'rokeya.khatun@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Associate Professor',
    phone: '01674896020',
    officeRoom: 'Room-403, Block A',
    facultyCode: 'FAC-CSE-RK',
    initials: 'RK',
    departmentRole: 'NONE',
  },
  {
    name: 'Mohammed Ibrahim Hussain',
    email: 'ibrahim.hussain@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Assistant Professor',
    phone: '+8801715801918',
    officeRoom: 'Room-404, Block A',
    facultyCode: 'FAC-CSE-IH',
    initials: 'MIH',
    departmentRole: 'NONE',
  },
  {
    name: 'Umme Salma',
    email: 'umme.salma@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Assistant Professor',
    phone: '01739390812',
    officeRoom: 'Room-404, Block A',
    facultyCode: 'FAC-CSE-US',
    initials: 'US',
    departmentRole: 'NONE',
  },
  {
    name: 'Mohammad Arifin Rahman Khan',
    email: 'arifincsebu@gmail.com',
    deptCode: 'CSE',
    designation: 'Assistant Professor',
    phone: '01707368066',
    officeRoom: 'Room-405, Block A',
    facultyCode: 'FAC-CSE-AK',
    initials: 'MARK',
    departmentRole: 'NONE',
  },
  {
    name: 'Md. Riaz Uddin',
    email: 'riaz.uddin@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '01533163642',
    officeRoom: 'Room-406, Block A',
    facultyCode: 'FAC-CSE-RU',
    initials: 'MRU',
    departmentRole: 'NONE',
  },
  {
    name: 'Pabon Shaha Chowdhury',
    email: 'pabonshahacse15@gmail.com',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '01303240454',
    officeRoom: 'Room-406, Block A',
    facultyCode: 'FAC-CSE-PC',
    initials: 'PSC',
    departmentRole: 'NONE',
  },
  {
    name: 'Akash Kumar Pal',
    email: 'akash.kumar@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '01984585472',
    officeRoom: 'Room-407, Block A',
    facultyCode: 'FAC-CSE-AP',
    initials: 'AKP',
    departmentRole: 'NONE',
  },
  {
    name: 'Rifat Uz Zaman',
    email: 'rifatuz28@gmail.com',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '01799015977',
    officeRoom: 'Room-407, Block A',
    facultyCode: 'FAC-CSE-RZ',
    initials: 'RUZ',
    departmentRole: 'NONE',
  },
  {
    name: 'Tanveer Hasan',
    email: 'tanveer.hasan@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '01952347342',
    officeRoom: 'Room-408, Block A',
    facultyCode: 'FAC-CSE-TH',
    initials: 'TH',
    departmentRole: 'NONE',
  },
  {
    name: 'Md. Ibrahim Hosen Sojib',
    email: 'ibrahimhosen0119@gmail.com',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '01401732897',
    officeRoom: 'Room-408, Block A',
    facultyCode: 'FAC-CSE-IS',
    initials: 'MIHS',
    departmentRole: 'NONE',
  },
  {
    name: 'Nurul Amin Nahid',
    email: 'nurul.nahid@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '01842955519',
    officeRoom: 'Room-409, Block A',
    facultyCode: 'FAC-CSE-NN',
    initials: 'NAN',
    departmentRole: 'NONE',
  },
  {
    name: 'Antar Sarker',
    email: 'antar.sarker@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '01770615276',
    officeRoom: 'Room-409, Block A',
    facultyCode: 'FAC-CSE-AS',
    initials: 'AS',
    departmentRole: 'NONE',
  },
  {
    name: 'Md. Mamun',
    email: 'abdullah.mamun@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '01794696753',
    officeRoom: 'Room-410, Block A',
    facultyCode: 'FAC-CSE-MM',
    initials: 'MM',
    departmentRole: 'NONE',
  },
  {
    name: 'Mahmud Naeem',
    email: 'mahmud.naeem@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '+880 1349029320',
    officeRoom: 'Room-410, Block A',
    facultyCode: 'FAC-CSE-MN',
    initials: 'MN',
    departmentRole: 'NONE',
  },
  {
    name: 'Siam Sadik Nayem',
    email: 'sadik.siam@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '01521560084',
    officeRoom: 'Room-411, Block A',
    facultyCode: 'FAC-CSE-SN',
    initials: 'SSN',
    departmentRole: 'NONE',
  },
  {
    name: 'Khandaker Tanha Tasnia',
    email: 'khandaker.tanha@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '01752837255',
    officeRoom: 'Room-411, Block A',
    facultyCode: 'FAC-CSE-KT',
    initials: 'KTT',
    departmentRole: 'NONE',
  },
  {
    name: 'Md. Mesbahuddin Hasib',
    email: 'mesbah.hasib@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Lecturer',
    phone: '01306006200',
    officeRoom: 'Room-412, Block A',
    facultyCode: 'FAC-CSE-MH',
    initials: 'MMH',
    departmentRole: 'NONE',
  },
  {
    name: 'Ashraful Kabir',
    email: 'smile243anik@gmail.com',
    deptCode: 'CSE',
    designation: 'Adjunct Faculty',
    phone: '01672013328',
    officeRoom: 'Faculty Lounge, Block A',
    facultyCode: 'FAC-CSE-AKB',
    initials: 'AK',
    departmentRole: 'NONE',
  },
  {
    name: 'Faria Afrin Niha',
    email: 'faria.afrin@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Adjunct Faculty',
    phone: '01626380979',
    officeRoom: 'Faculty Lounge, Block A',
    facultyCode: 'FAC-CSE-FN',
    initials: 'FAN',
    departmentRole: 'NONE',
  },
  {
    name: 'Md. Iftekharul Islam',
    email: 'iftekharul.islam@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Assistant Professor',
    phone: '01676053439',
    officeRoom: 'On Study Leave',
    facultyCode: 'FAC-CSE-II',
    initials: 'MII',
    departmentRole: 'NONE',
  },
  {
    name: 'Muhammad Minoar Hossain',
    email: 'minoar.hossain@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Assistant Professor',
    phone: '01951895512',
    officeRoom: 'On Study Leave',
    facultyCode: 'FAC-CSE-MNH',
    initials: 'MMH2',
    departmentRole: 'NONE',
  },
  {
    name: 'Reshma Ahmed Swarna',
    email: 'reshma.ahmed@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Assistant Professor',
    phone: '01625697271',
    officeRoom: 'On Study Leave',
    facultyCode: 'FAC-CSE-RS',
    initials: 'RAS',
    departmentRole: 'NONE',
  },
  {
    name: 'Sadia Afrin Shampa',
    email: 'sadia.afrin@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Former Faculty',
    phone: '01717559069',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-SAS',
    initials: 'SAS',
    departmentRole: 'NONE',
  },
  {
    name: 'Zakir Hossain',
    email: 'zakir.hossain@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Former Faculty',
    phone: '01700000001',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-ZH',
    initials: 'ZH',
    departmentRole: 'NONE',
  },
  {
    name: 'Shishir Mallick',
    email: 'shishir9250@gmail.com',
    deptCode: 'CSE',
    designation: 'Former Faculty',
    phone: '01777161961',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-SM',
    initials: 'SM',
    departmentRole: 'NONE',
  },
  {
    name: 'Afsana Islam',
    email: 'afsanahridita28@gmail.com',
    deptCode: 'CSE',
    designation: 'Former Faculty',
    phone: '01677266849',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-AI',
    initials: 'AI',
    departmentRole: 'NONE',
  },
  {
    name: 'Md. Ahsan Habib',
    email: 'ahsan.habib@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Former Faculty',
    phone: '01303630790',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-AH',
    initials: 'MAH',
    departmentRole: 'NONE',
  },
  {
    name: 'Md. Wahidur Rahman',
    email: 'wahidur.rahman@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Former Faculty',
    phone: '01779208267',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-WR',
    initials: 'MWR',
    departmentRole: 'NONE',
  },
  {
    name: 'Tanvir Ahmed',
    email: 'tanvir.ahmed@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Former Faculty',
    phone: '01816299924',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-TA',
    initials: 'TA',
    departmentRole: 'NONE',
  },
  {
    name: 'Md. Shovon',
    email: 'md.shovon@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Former Faculty',
    phone: '01768668915',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-MS',
    initials: 'MS',
    departmentRole: 'NONE',
  },
  {
    name: 'Md. Fahad Hossain',
    email: 'fahad.hossain@bu.edu.bd',
    deptCode: 'CSE',
    designation: 'Former Faculty',
    phone: '01946704373',
    officeRoom: 'Former Faculty',
    facultyCode: 'FAC-CSE-FH',
    initials: 'MFH',
    departmentRole: 'NONE',
  },

  // ─── BBA (Business Administration) ─────────────────────────────────────
  {
    name: 'Dr. Farhana Sultana',
    email: 'farhana.bba@dailycampus.edu',
    deptCode: 'BBA',
    designation: 'Professor',
    phone: '01717890123',
    officeRoom: 'Room-201, Block C',
    facultyCode: 'FAC-BBA-001',
    initials: 'FS',
    departmentRole: 'HEAD',
  },
  {
    name: 'Kazi Tariqul Islam',
    email: 'tariqul.bba@dailycampus.edu',
    deptCode: 'BBA',
    designation: 'Senior Lecturer',
    phone: '01718901234',
    officeRoom: 'Room-204, Block C',
    facultyCode: 'FAC-BBA-009',
    initials: 'KTI',
    departmentRole: 'COORDINATOR',
  },
  {
    name: 'Asif Mahmud',
    email: 'asif.bba@dailycampus.edu',
    deptCode: 'BBA',
    designation: 'Assistant Professor',
    phone: '01719001122',
    officeRoom: 'Room-206, Block C',
    facultyCode: 'FAC-BBA-015',
    initials: 'AM',
    departmentRole: 'NONE',
  },

  // ─── EEE (Electrical & Electronic Engineering) ─────────────────────────
  {
    name: 'Dr. Ashikur Rahman',
    email: 'ashikur.eee@dailycampus.edu',
    deptCode: 'EEE',
    designation: 'Professor',
    phone: '01715678901',
    officeRoom: 'Room-302, Block B',
    facultyCode: 'FAC-EEE-001',
    initials: 'AR',
    departmentRole: 'HEAD',
  },
  {
    name: 'Engr. Nusrat Jahan',
    email: 'nusrat.eee@dailycampus.edu',
    deptCode: 'EEE',
    designation: 'Lecturer',
    phone: '01716789012',
    officeRoom: 'Room-305, Block B',
    facultyCode: 'FAC-EEE-011',
    initials: 'NJ',
    departmentRole: 'COORDINATOR',
  },
  {
    name: 'Engr. Saiful Islam',
    email: 'saiful.eee@dailycampus.edu',
    deptCode: 'EEE',
    designation: 'Assistant Professor',
    phone: '01717002233',
    officeRoom: 'Room-308, Block B',
    facultyCode: 'FAC-EEE-014',
    initials: 'SI',
    departmentRole: 'NONE',
  },

  // ─── PHARM (Pharmacy) ──────────────────────────────────────────────────
  {
    name: 'Dr. Mohammad Ali',
    email: 'ali.pharm@dailycampus.edu',
    deptCode: 'PHARM',
    designation: 'Professor',
    phone: '01718112233',
    officeRoom: 'Health Science Complex, Level 2',
    facultyCode: 'FAC-PHM-001',
    initials: 'MA',
    departmentRole: 'HEAD',
  },
  {
    name: 'Dr. Nasrin Akter',
    email: 'nasrin.pharm@dailycampus.edu',
    deptCode: 'PHARM',
    designation: 'Associate Professor',
    phone: '01719223344',
    officeRoom: 'Health Science Complex, Level 3',
    facultyCode: 'FAC-PHM-008',
    initials: 'NA',
    departmentRole: 'COORDINATOR',
  },

  // ─── LAW (Department of Law) ───────────────────────────────────────────
  {
    name: 'Advocate Shamim Reza',
    email: 'shamim.law@dailycampus.edu',
    deptCode: 'LAW',
    designation: 'Assistant Professor',
    phone: '01720334455',
    officeRoom: 'Block B, Level 4, Room 402',
    facultyCode: 'FAC-LAW-001',
    initials: 'SR',
    departmentRole: 'HEAD',
  },
  {
    name: 'Barrister Tasnim Ahmed',
    email: 'tasnim.law@dailycampus.edu',
    deptCode: 'LAW',
    designation: 'Lecturer',
    phone: '01721445566',
    officeRoom: 'Block B, Level 4, Room 405',
    facultyCode: 'FAC-LAW-005',
    initials: 'TA',
    departmentRole: 'COORDINATOR',
  },

  // ─── ARCH (Department of Architecture) ─────────────────────────────────
  {
    name: 'Ar. Shamsul Wares',
    email: 'wares.arch@dailycampus.edu',
    deptCode: 'ARCH',
    designation: 'Professor',
    phone: '01722556677',
    officeRoom: 'Block A, Level 5, Room 502',
    facultyCode: 'FAC-ARC-001',
    initials: 'SW',
    departmentRole: 'HEAD',
  },
  {
    name: 'Ar. Nadia Rahman',
    email: 'nadia.arch@dailycampus.edu',
    deptCode: 'ARCH',
    designation: 'Assistant Professor',
    phone: '01723667788',
    officeRoom: 'Block A, Level 5, Room 505',
    facultyCode: 'FAC-ARC-006',
    initials: 'NR',
    departmentRole: 'COORDINATOR',
  },

  // ─── ENG (Department of English) ───────────────────────────────────────
  {
    name: 'Dr. Sarah Khan',
    email: 'sarah.eng@dailycampus.edu',
    deptCode: 'ENG',
    designation: 'Associate Professor',
    phone: '01724778899',
    officeRoom: 'Block B, Level 2, Room 205',
    facultyCode: 'FAC-ENG-001',
    initials: 'SK',
    departmentRole: 'HEAD',
  },
  {
    name: 'Rubayat Hossain',
    email: 'rubayat.eng@dailycampus.edu',
    deptCode: 'ENG',
    designation: 'Senior Lecturer',
    phone: '01725889900',
    officeRoom: 'Block B, Level 2, Room 208',
    facultyCode: 'FAC-ENG-004',
    initials: 'RH',
    departmentRole: 'COORDINATOR',
  },

  // ─── ECO (Department of Economics) ─────────────────────────────────────
  {
    name: 'Dr. M. K. Majumder',
    email: 'majumder.eco@dailycampus.edu',
    deptCode: 'ECO',
    designation: 'Professor',
    phone: '01726990011',
    officeRoom: 'Block B, Level 3, Room 305',
    facultyCode: 'FAC-ECO-001',
    initials: 'MKM',
    departmentRole: 'HEAD',
  },

  // ─── MATH (Department of Mathematics) ──────────────────────────────────
  {
    name: 'Dr. Abdul Hannan',
    email: 'hannan.math@dailycampus.edu',
    deptCode: 'MATH',
    designation: 'Professor',
    phone: '01727001122',
    officeRoom: 'Block A, Level 3, Room 302',
    facultyCode: 'FAC-MTH-001',
    initials: 'AH',
    departmentRole: 'HEAD',
  },

  // ─── SOC (Department of Sociology) ─────────────────────────────────────
  {
    name: 'Dr. Nurul Islam',
    email: 'nurul.soc@dailycampus.edu',
    deptCode: 'SOC',
    designation: 'Associate Professor',
    phone: '01728112233',
    officeRoom: 'Block C, Level 4, Room 402',
    facultyCode: 'FAC-SOC-001',
    initials: 'NI',
    departmentRole: 'HEAD',
  },
];

async function syncTeachers() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('Missing MONGO_URI');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB Atlas');

  const depts = await Department.find();
  const deptMap = new Map<string, mongoose.Types.ObjectId>();
  depts.forEach(d => {
    deptMap.set(d.shortCode.toUpperCase(), d._id as mongoose.Types.ObjectId);
  });

  let createdCount = 0;
  let updatedCount = 0;

  for (const t of BU_TEACHERS) {
    const deptId = deptMap.get(t.deptCode.toUpperCase());
    if (!deptId) {
      console.warn(`Department ${t.deptCode} not found for ${t.name}`);
      continue;
    }

    const cleanEmail = t.email.toLowerCase().trim();
    const role = (t.departmentRole === 'HEAD' || t.departmentRole === 'COORDINATOR') ? 'DEPT_ADMIN' : 'TEACHER';

    let user = await User.findOne({ email: cleanEmail });
    if (!user) {
      user = await User.create({
        name: t.name,
        email: cleanEmail,
        password: 'teacher123',
        role,
        departmentRole: t.departmentRole as any,
        departmentId: deptId,
        isFirstLogin: false,
        status: 'ACTIVE',
      });
      createdCount++;
    } else {
      user.name = t.name;
      user.role = role;
      user.departmentRole = t.departmentRole as any;
      user.departmentId = deptId;
      await user.save();
      updatedCount++;
    }

    let profile = await TeacherProfile.findOne({ userId: user._id });
    if (!profile) {
      await TeacherProfile.create({
        userId: user._id,
        departmentId: deptId,
        designation: t.designation,
        officialEmail: cleanEmail,
        phone: t.phone,
        roomNumber: t.officeRoom,
        initials: t.initials,
        facultyCode: t.facultyCode,
      });
    } else {
      profile.departmentId = deptId;
      profile.designation = t.designation;
      profile.officialEmail = cleanEmail;
      profile.phone = t.phone;
      profile.roomNumber = t.officeRoom;
      profile.initials = t.initials;
      profile.facultyCode = t.facultyCode;
      await profile.save();
    }
  }

  const total = await TeacherProfile.countDocuments();
  console.log(`Synced BU Teachers: ${createdCount} created, ${updatedCount} updated. Total teachers in DB: ${total}`);
  await mongoose.disconnect();
}

syncTeachers().catch(err => {
  console.error('Error syncing teachers:', err);
  process.exit(1);
});
