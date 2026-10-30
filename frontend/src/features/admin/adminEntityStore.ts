/**
 * adminEntityStore.ts
 * Unified administrative data store for:
 * 1. University Rooms & Laboratories
 * 2. Teachers & Faculty Members
 * 3. Academic Departments
 * 
 * Includes persistent localStorage support with real-time reactive event dispatch.
 */

export interface CampusRoomItem {
  id: string;
  roomCode: string;
  title: string;
  building: string;
  floor: number | string;
  type:
    | 'Classroom'
    | 'Hall Room 1'
    | 'Hall Room 2'
    | 'Auditorium'
    | 'Computer Lab'
    | 'Electronics Lab'
    | 'Seminar Hall'
    | 'Conference Room'
    | string;
  capacity: number;
  facilities: string[];
  department: string; // 'CSE' | 'EEE' | 'BBA' | 'Textile' | 'Civil' | 'Central Pool'
  status: 'Available' | 'Occupied' | 'Maintenance';
  notes?: string;
}

export interface TeacherFacultyItem {
  id: string;
  facultyCode: string;
  name: string;
  designation: 'Professor' | 'Associate Professor' | 'Assistant Professor' | 'Senior Lecturer' | 'Lecturer' | 'Adjunct Faculty' | 'Former Faculty' | string;
  department: string;
  deptCode: string;
  email: string;
  phone: string;
  officeRoom: string;
  assignedCoursesCount: number;
  assignedSectionsCount: number;
  status: 'Active' | 'On Leave' | 'Sabbatical';
  avatar?: string;
  departmentRole?: 'HEAD' | 'COORDINATOR' | 'NONE';
  role?: 'TEACHER' | 'DEPT_ADMIN';
  category?: string;
}

export interface DepartmentEntityItem {
  id: string;
  code: string;
  name: string;
  headName: string;
  headEmail: string;
  studentsCount: number;
  batchesCount?: number;
  facultyCount: number;
  roomsCount: number;
  officeLocation: string;
  building?: string;
  status: 'Active' | 'Accredited' | 'Under Review';
}

const STORAGE_KEY_ROOMS = 'dailycampus_admin_rooms_v1';
const STORAGE_KEY_TEACHERS = 'dailycampus_admin_teachers_v2';
const STORAGE_KEY_DEPTS = 'dailycampus_admin_departments_v1';

// Default Campus Rooms
export const INITIAL_ROOMS: CampusRoomItem[] = [
  // ─── Level-1 (18 Rooms) ──────────────────────────────────────────────────
  { id: 'room_1001_cse', roomCode: '1001 CSE', title: '1001 CSE Classroom', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'CSE', status: 'Available', notes: 'Core CSE Hall' },
  { id: 'room_1002_cse', roomCode: '1002 CSE', title: '1002 CSE Classroom', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'CSE', status: 'Available', notes: 'Core CSE Hall' },
  { id: 'room_1003_cse', roomCode: '1003 CSE', title: '1003 CSE Classroom', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'CSE', status: 'Available', notes: 'Core CSE Hall' },
  { id: 'room_1004_cse', roomCode: '1004 CSE', title: '1004 CSE Classroom', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'CSE', status: 'Available', notes: 'Core CSE Hall' },
  { id: 'room_1005_cse', roomCode: '1005 CSE', title: '1005 CSE Classroom', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'CSE', status: 'Available', notes: 'Core CSE Hall' },
  { id: 'room_1006', roomCode: '1006', title: 'Room 1006', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1007', roomCode: '1007', title: 'Room 1007', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1008', roomCode: '1008', title: 'Room 1008', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1009', roomCode: '1009', title: 'Room 1009', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1010', roomCode: '1010', title: 'Room 1010', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1011', roomCode: '1011', title: 'Room 1011', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1012', roomCode: '1012', title: 'Room 1012', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1013', roomCode: '1013', title: 'Room 1013', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_plab_02', roomCode: 'P.Lab-02', title: 'Pharmacy Lab 02', building: 'Main Academic Building', floor: 'Level-1', type: 'Lab', capacity: 45, facilities: ['Lab Equipment', 'Air Conditioner', 'Wi-Fi'], department: 'PHARM', status: 'Available' },
  { id: 'room_1014', roomCode: '1014', title: 'Room 1014', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_plab_06', roomCode: 'P.Lab-06', title: 'Pharmacy Lab 06', building: 'Main Academic Building', floor: 'Level-1', type: 'Lab', capacity: 45, facilities: ['Lab Equipment', 'Air Conditioner', 'Wi-Fi'], department: 'PHARM', status: 'Available' },
  { id: 'room_eee_l1', roomCode: 'EEE.L-1', title: 'EEE Lab 1', building: 'Main Academic Building', floor: 'Level-1', type: 'Electronics Lab', capacity: 45, facilities: ['Oscilloscopes', 'Circuit Trainers', 'Air Conditioner'], department: 'EEE', status: 'Available' },
  { id: 'room_eee_l2', roomCode: 'EEE.L-2', title: 'EEE Lab 2', building: 'Main Academic Building', floor: 'Level-1', type: 'Electronics Lab', capacity: 45, facilities: ['Oscilloscopes', 'Circuit Trainers', 'Air Conditioner'], department: 'EEE', status: 'Available' },

  // ─── Level-2 (6 Rooms) ──────────────────────────────────────────────────
  { id: 'room_101_bus', roomCode: '101-BUS', title: '101 Business Administration', building: 'Main Academic Building', floor: 'Level-2', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Smart Board'], department: 'BBA', status: 'Available' },
  { id: 'room_102_bus', roomCode: '102-BUS', title: '102 Business Administration', building: 'Main Academic Building', floor: 'Level-2', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Smart Board'], department: 'BBA', status: 'Available' },
  { id: 'room_103_bus', roomCode: '103-BUS', title: '103 Business Administration', building: 'Main Academic Building', floor: 'Level-2', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Smart Board'], department: 'BBA', status: 'Available' },
  { id: 'room_104_bus', roomCode: '104-BUS', title: '104 Business Administration', building: 'Main Academic Building', floor: 'Level-2', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Smart Board'], department: 'BBA', status: 'Available' },
  { id: 'room_105_bus', roomCode: '105-BUS', title: '105 Business Administration', building: 'Main Academic Building', floor: 'Level-2', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Smart Board'], department: 'BBA', status: 'Available' },
  { id: 'room_106', roomCode: '106', title: 'Room 106', building: 'Main Academic Building', floor: 'Level-2', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },

  // ─── Level-3 (9 Rooms) ──────────────────────────────────────────────────
  { id: 'room_201_moot', roomCode: '201 Moot Court', title: '201 Moot Court Room', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 75, facilities: ['Moot Court Setup', 'Sound System', 'Air Conditioner'], department: 'LAW', status: 'Available' },
  { id: 'room_202', roomCode: '202', title: 'Room 202', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_203', roomCode: '203', title: 'Room 203', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_204', roomCode: '204', title: 'Room 204', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_205', roomCode: '205', title: 'Room 205', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_206', roomCode: '206', title: 'Room 206', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_207', roomCode: '207', title: 'Room 207', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_208', roomCode: '208', title: 'Room 208', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_209', roomCode: '209', title: 'Room 209', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
];

// Default Teachers & Faculty Members (Bangladesh University)
export const INITIAL_TEACHERS: TeacherFacultyItem[] = [
  // ─── Computer Science & Engineering (33 Official Faculty Members) ──────────
  {
    id: 'fac_cse_fac_cse_si',
    facultyCode: 'FAC-CSE-SI',
    name: 'Md. Sadiq Iqbal',
    designation: 'Professor',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'sadiq.iqbal@bu.edu.bd',
    phone: '+8801755559312',
    officeRoom: 'Room-401, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'HEAD',
    category: 'Professor & Head Of The Department',
  },
  {
    id: 'fac_cse_fac_cse_aa',
    facultyCode: 'FAC-CSE-AA',
    name: 'Prof. Dr. Md. Asraf Ali',
    designation: 'Professor',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'asrafbabu@hotmail.com',
    phone: '01717272969',
    officeRoom: 'Room-402, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Professor',
  },
  {
    id: 'fac_cse_fac_cse_rk',
    facultyCode: 'FAC-CSE-RK',
    name: 'Rokeya Khatun',
    designation: 'Associate Professor',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'rokeya.khatun@bu.edu.bd',
    phone: '01674896020',
    officeRoom: 'Room-403, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Associate Professor',
  },
  {
    id: 'fac_cse_fac_cse_ih',
    facultyCode: 'FAC-CSE-IH',
    name: 'Mohammed Ibrahim Hussain',
    designation: 'Assistant Professor',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'ibrahim.hussain@bu.edu.bd',
    phone: '+8801715801918',
    officeRoom: 'Room-404, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Assistant Professor',
  },
  {
    id: 'fac_cse_fac_cse_us',
    facultyCode: 'FAC-CSE-US',
    name: 'Umme Salma',
    designation: 'Assistant Professor',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'umme.salma@bu.edu.bd',
    phone: '01739390812',
    officeRoom: 'Room-404, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Assistant Professor',
  },
  {
    id: 'fac_cse_fac_cse_ak',
    facultyCode: 'FAC-CSE-AK',
    name: 'Mohammad Arifin Rahman Khan',
    designation: 'Assistant Professor',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'arifincsebu@gmail.com',
    phone: '01707368066',
    officeRoom: 'Room-405, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Assistant Professor',
  },
  {
    id: 'fac_cse_fac_cse_ru',
    facultyCode: 'FAC-CSE-RU',
    name: 'Md. Riaz Uddin',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'riaz.uddin@bu.edu.bd',
    phone: '01533163642',
    officeRoom: 'Room-406, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_pc',
    facultyCode: 'FAC-CSE-PC',
    name: 'Pabon Shaha Chowdhury',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'pabonshahacse15@gmail.com',
    phone: '01303240454',
    officeRoom: 'Room-406, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_ap',
    facultyCode: 'FAC-CSE-AP',
    name: 'Akash Kumar Pal',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'akash.kumar@bu.edu.bd',
    phone: '01984585472',
    officeRoom: 'Room-407, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_rz',
    facultyCode: 'FAC-CSE-RZ',
    name: 'Rifat Uz Zaman',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'rifatuz28@gmail.com',
    phone: '01799015977',
    officeRoom: 'Room-407, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_th',
    facultyCode: 'FAC-CSE-TH',
    name: 'Tanveer Hasan',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'tanveer.hasan@bu.edu.bd',
    phone: '01952347342',
    officeRoom: 'Room-408, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_is',
    facultyCode: 'FAC-CSE-IS',
    name: 'Md. Ibrahim Hosen Sojib',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'ibrahimhosen0119@gmail.com',
    phone: '01401732897',
    officeRoom: 'Room-408, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_nn',
    facultyCode: 'FAC-CSE-NN',
    name: 'Nurul Amin Nahid',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'nurul.nahid@bu.edu.bd',
    phone: '01842955519',
    officeRoom: 'Room-409, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_as',
    facultyCode: 'FAC-CSE-AS',
    name: 'Antar Sarker',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'antar.sarker@bu.edu.bd',
    phone: '01770615276',
    officeRoom: 'Room-409, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_mm',
    facultyCode: 'FAC-CSE-MM',
    name: 'Md. Mamun',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'abdullah.mamun@bu.edu.bd',
    phone: '01794696753',
    officeRoom: 'Room-410, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_mn',
    facultyCode: 'FAC-CSE-MN',
    name: 'Mahmud Naeem',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'mahmud.naeem@bu.edu.bd',
    phone: '+880 1349029320',
    officeRoom: 'Room-410, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_sn',
    facultyCode: 'FAC-CSE-SN',
    name: 'Siam Sadik Nayem',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'sadik.siam@bu.edu.bd',
    phone: '01521560084',
    officeRoom: 'Room-411, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_kt',
    facultyCode: 'FAC-CSE-KT',
    name: 'Khandaker Tanha Tasnia',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'khandaker.tanha@bu.edu.bd',
    phone: '01752837255',
    officeRoom: 'Room-411, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_mh',
    facultyCode: 'FAC-CSE-MH',
    name: 'Md. Mesbahuddin Hasib',
    designation: 'Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'mesbah.hasib@bu.edu.bd',
    phone: '01306006200',
    officeRoom: 'Room-412, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Lecturer',
  },
  {
    id: 'fac_cse_fac_cse_akb',
    facultyCode: 'FAC-CSE-AKB',
    name: 'Ashraful Kabir',
    designation: 'Adjunct Faculty',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'smile243anik@gmail.com',
    phone: '01672013328',
    officeRoom: 'Faculty Lounge, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Part Time',
  },
  {
    id: 'fac_cse_fac_cse_fn',
    facultyCode: 'FAC-CSE-FN',
    name: 'Faria Afrin Niha',
    designation: 'Adjunct Faculty',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'faria.afrin@bu.edu.bd',
    phone: '01626380979',
    officeRoom: 'Faculty Lounge, Block A',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'NONE',
    category: 'Part Time',
  },
  {
    id: 'fac_cse_fac_cse_ii',
    facultyCode: 'FAC-CSE-II',
    name: 'Md. Iftekharul Islam',
    designation: 'Assistant Professor',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'iftekharul.islam@bu.edu.bd',
    phone: '01676053439',
    officeRoom: 'On Study Leave',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'On Leave',
    departmentRole: 'NONE',
    category: 'On Study Leave',
  },
  {
    id: 'fac_cse_fac_cse_mnh',
    facultyCode: 'FAC-CSE-MNH',
    name: 'Muhammad Minoar Hossain',
    designation: 'Assistant Professor',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'minoar.hossain@bu.edu.bd',
    phone: '01951895512',
    officeRoom: 'On Study Leave',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'On Leave',
    departmentRole: 'NONE',
    category: 'On Study Leave',
  },
  {
    id: 'fac_cse_fac_cse_rs',
    facultyCode: 'FAC-CSE-RS',
    name: 'Reshma Ahmed Swarna',
    designation: 'Assistant Professor',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'reshma.ahmed@bu.edu.bd',
    phone: '01625697271',
    officeRoom: 'On Study Leave',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'On Leave',
    departmentRole: 'NONE',
    category: 'On Study Leave',
  },
  {
    id: 'fac_cse_fac_cse_sas',
    facultyCode: 'FAC-CSE-SAS',
    name: 'Sadia Afrin Shampa',
    designation: 'Former Faculty',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'sadia.afrin@bu.edu.bd',
    phone: '01717559069',
    officeRoom: 'Former Faculty',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Sabbatical',
    departmentRole: 'NONE',
    category: 'Ex Faculty',
  },
  {
    id: 'fac_cse_fac_cse_zh',
    facultyCode: 'FAC-CSE-ZH',
    name: 'Zakir Hossain',
    designation: 'Former Faculty',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'zakir.hossain@bu.edu.bd',
    phone: '01700000001',
    officeRoom: 'Former Faculty',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Sabbatical',
    departmentRole: 'NONE',
    category: 'Ex Faculty',
  },
  {
    id: 'fac_cse_fac_cse_sm',
    facultyCode: 'FAC-CSE-SM',
    name: 'Shishir Mallick',
    designation: 'Former Faculty',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'shishir9250@gmail.com',
    phone: '01777161961',
    officeRoom: 'Former Faculty',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Sabbatical',
    departmentRole: 'NONE',
    category: 'Ex Faculty',
  },
  {
    id: 'fac_cse_fac_cse_ai',
    facultyCode: 'FAC-CSE-AI',
    name: 'Afsana Islam',
    designation: 'Former Faculty',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'afsanahridita28@gmail.com',
    phone: '01677266849',
    officeRoom: 'Former Faculty',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Sabbatical',
    departmentRole: 'NONE',
    category: 'Ex Faculty',
  },
  {
    id: 'fac_cse_fac_cse_ah',
    facultyCode: 'FAC-CSE-AH',
    name: 'Md. Ahsan Habib',
    designation: 'Former Faculty',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'ahsan.habib@bu.edu.bd',
    phone: '01303630790',
    officeRoom: 'Former Faculty',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Sabbatical',
    departmentRole: 'NONE',
    category: 'Ex Faculty',
  },
  {
    id: 'fac_cse_fac_cse_wr',
    facultyCode: 'FAC-CSE-WR',
    name: 'Md. Wahidur Rahman',
    designation: 'Former Faculty',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'wahidur.rahman@bu.edu.bd',
    phone: '01779208267',
    officeRoom: 'Former Faculty',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Sabbatical',
    departmentRole: 'NONE',
    category: 'Ex Faculty',
  },
  {
    id: 'fac_cse_fac_cse_ta',
    facultyCode: 'FAC-CSE-TA',
    name: 'Tanvir Ahmed',
    designation: 'Former Faculty',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'tanvir.ahmed@bu.edu.bd',
    phone: '01816299924',
    officeRoom: 'Former Faculty',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Sabbatical',
    departmentRole: 'NONE',
    category: 'Ex Faculty',
  },
  {
    id: 'fac_cse_fac_cse_ms',
    facultyCode: 'FAC-CSE-MS',
    name: 'Md. Shovon',
    designation: 'Former Faculty',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'md.shovon@bu.edu.bd',
    phone: '01768668915',
    officeRoom: 'Former Faculty',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Sabbatical',
    departmentRole: 'NONE',
    category: 'Ex Faculty',
  },
  {
    id: 'fac_cse_fac_cse_fh',
    facultyCode: 'FAC-CSE-FH',
    name: 'Md. Fahad Hossain',
    designation: 'Former Faculty',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: 'fahad.hossain@bu.edu.bd',
    phone: '01946704373',
    officeRoom: 'Former Faculty',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Sabbatical',
    departmentRole: 'NONE',
    category: 'Ex Faculty',
  },

  // ─── Other Academic Departments ───────────────────────────────────────────
  {
    id: 'fac_eee_005',
    facultyCode: 'FAC-EEE-005',
    name: 'Dr. Ashikur Rahman',
    designation: 'Professor',
    department: 'Electrical & Electronic Engineering',
    deptCode: 'EEE',
    email: 'ashikur.eee@dailycampus.edu',
    phone: '+880 1715-678901',
    officeRoom: 'Room-302, Block B',
    assignedCoursesCount: 3,
    assignedSectionsCount: 4,
    status: 'Active',
  },
  {
    id: 'fac_eee_011',
    facultyCode: 'FAC-EEE-011',
    name: 'Engr. Nusrat Jahan',
    designation: 'Lecturer',
    department: 'Electrical & Electronic Engineering',
    deptCode: 'EEE',
    email: 'nusrat.eee@dailycampus.edu',
    phone: '+880 1716-789012',
    officeRoom: 'Room-305, Block B',
    assignedCoursesCount: 3,
    assignedSectionsCount: 6,
    status: 'Active',
  },
  {
    id: 'fac_bba_003',
    facultyCode: 'FAC-BBA-003',
    name: 'Dr. Farhana Sultana',
    designation: 'Professor',
    department: 'Business Administration',
    deptCode: 'BBA',
    email: 'farhana.bba@dailycampus.edu',
    phone: '+880 1717-890123',
    officeRoom: 'Room-201, Block C',
    assignedCoursesCount: 2,
    assignedSectionsCount: 4,
    status: 'Active',
    departmentRole: 'HEAD',
  },
  {
    id: 'fac_bba_009',
    facultyCode: 'FAC-BBA-009',
    name: 'Kazi Tariqul Islam',
    designation: 'Senior Lecturer',
    department: 'Business Administration',
    deptCode: 'BBA',
    email: 'tariqul.bba@dailycampus.edu',
    phone: '+880 1718-901234',
    officeRoom: 'Room-204, Block C',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: 'Active',
    departmentRole: 'COORDINATOR',
  },
];

// Default Academic Departments (Bangladesh University)
export const INITIAL_DEPARTMENTS: DepartmentEntityItem[] = [
  {
    id: 'dept_arch',
    code: 'ARCH',
    name: 'Department of Architecture',
    headName: 'Head of Architecture',
    headEmail: 'arch.head@bu.edu.bd',
    studentsCount: 180,
    batchesCount: 5,
    facultyCount: 14,
    roomsCount: 6,
    officeLocation: 'Block A, Level 5, Room 502',
    building: 'Academic Block A',
    status: 'Active',
  },
  {
    id: 'dept_bba',
    code: 'BBA',
    name: 'Department of Business Administration',
    headName: 'Dr. Farhana Sultana',
    headEmail: 'bba.head@bu.edu.bd',
    studentsCount: 520,
    batchesCount: 12,
    facultyCount: 26,
    roomsCount: 10,
    officeLocation: 'Block C, Level 2, Room 204',
    building: 'Academic Block C',
    status: 'Active',
  },
  {
    id: 'dept_cse',
    code: 'CSE',
    name: 'Department of Computer Science & Engineering',
    headName: 'Md. Sadiq Iqbal',
    headEmail: 'sadiq.iqbal@bu.edu.bd',
    studentsCount: 650,
    batchesCount: 10,
    facultyCount: 33,
    roomsCount: 14,
    officeLocation: 'Block A, Level 4, Room 401',
    building: 'Academic Block A',
    status: 'Active',
  },
  {
    id: 'dept_eco',
    code: 'ECO',
    name: 'Department of Economics',
    headName: 'Head of Economics',
    headEmail: 'eco.head@bu.edu.bd',
    studentsCount: 210,
    batchesCount: 4,
    facultyCount: 12,
    roomsCount: 5,
    officeLocation: 'Block B, Level 3, Room 305',
    building: 'Academic Block B',
    status: 'Active',
  },
  {
    id: 'dept_eee',
    code: 'EEE',
    name: 'Department of Electrical & Electronic Engineering',
    headName: 'Dr. Ashikur Rahman',
    headEmail: 'eee.head@bu.edu.bd',
    studentsCount: 380,
    batchesCount: 6,
    facultyCount: 20,
    roomsCount: 8,
    officeLocation: 'Block B, Level 3, Room 301',
    building: 'Academic Block B',
    status: 'Active',
  },
  {
    id: 'dept_eng',
    code: 'ENG',
    name: 'Department of English',
    headName: 'Head of English',
    headEmail: 'eng.head@bu.edu.bd',
    studentsCount: 260,
    batchesCount: 6,
    facultyCount: 15,
    roomsCount: 6,
    officeLocation: 'Block A, Level 3, Room 308',
    building: 'Academic Block A',
    status: 'Active',
  },
  {
    id: 'dept_law',
    code: 'LAW',
    name: 'Department of Law',
    headName: 'Head of Law',
    headEmail: 'law.head@bu.edu.bd',
    studentsCount: 310,
    batchesCount: 5,
    facultyCount: 16,
    roomsCount: 6,
    officeLocation: 'Block C, Level 3, Room 302',
    building: 'Academic Block C',
    status: 'Active',
  },
  {
    id: 'dept_math',
    code: 'MATH',
    name: 'Department of Mathematics',
    headName: 'Head of Mathematics',
    headEmail: 'math.head@bu.edu.bd',
    studentsCount: 140,
    batchesCount: 4,
    facultyCount: 10,
    roomsCount: 4,
    officeLocation: 'Block B, Level 2, Room 209',
    building: 'Academic Block B',
    status: 'Active',
  },
  {
    id: 'dept_pharm',
    code: 'PHARM',
    name: 'Department of Pharmacy',
    headName: 'Head of Pharmacy',
    headEmail: 'pharm.head@bu.edu.bd',
    studentsCount: 320,
    batchesCount: 6,
    facultyCount: 18,
    roomsCount: 8,
    officeLocation: 'Health Science Building, Room 101',
    building: 'Health Science Complex',
    status: 'Active',
  },
  {
    id: 'dept_soc',
    code: 'SOC',
    name: 'Department of Sociology',
    headName: 'Head of Sociology',
    headEmail: 'soc.head@bu.edu.bd',
    studentsCount: 190,
    batchesCount: 4,
    facultyCount: 11,
    roomsCount: 5,
    officeLocation: 'Block B, Level 4, Room 406',
    building: 'Academic Block B',
    status: 'Active',
  },
];

// Helper to broadcast state changes across components
function notifyStoreUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('campus_admin_store_updated'));
  }
}

// ----------------- ROOMS STORE -----------------
export const getAdminRooms = (): CampusRoomItem[] => {
  if (typeof window === 'undefined') return INITIAL_ROOMS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ROOMS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_ROOMS, JSON.stringify(INITIAL_ROOMS));
      return INITIAL_ROOMS;
    }
    const parsed: CampusRoomItem[] = JSON.parse(raw);
    // If stored rooms contain old demo rooms (like room_101 or Lab-302 or Auditorium-01), purge and reset to real BU rooms
    if (Array.isArray(parsed) && (parsed.some(r => r.roomCode === 'Room-101' || r.roomCode === 'Lab-302' || r.roomCode === 'Auditorium-01') || parsed.length !== INITIAL_ROOMS.length)) {
      localStorage.setItem(STORAGE_KEY_ROOMS, JSON.stringify(INITIAL_ROOMS));
      return INITIAL_ROOMS;
    }
    return parsed;
  } catch {
    return INITIAL_ROOMS;
  }
};

export const saveAdminRoom = (room: Omit<CampusRoomItem, 'id'> & { id?: string }): CampusRoomItem => {
  const rooms = getAdminRooms();
  let savedItem: CampusRoomItem;

  if (room.id) {
    // Update existing
    savedItem = room as CampusRoomItem;
    const index = rooms.findIndex(r => r.id === room.id);
    if (index !== -1) {
      rooms[index] = savedItem;
    } else {
      rooms.unshift(savedItem);
    }
  } else {
    // Create new
    const newId = `room_${Date.now()}`;
    savedItem = {
      ...room,
      id: newId,
    };
    rooms.unshift(savedItem);
  }

  localStorage.setItem(STORAGE_KEY_ROOMS, JSON.stringify(rooms));
  notifyStoreUpdate();
  return savedItem;
};

export const deleteAdminRoom = (id: string): boolean => {
  const rooms = getAdminRooms();
  const filtered = rooms.filter(r => r.id !== id);
  if (filtered.length !== rooms.length) {
    localStorage.setItem(STORAGE_KEY_ROOMS, JSON.stringify(filtered));
    notifyStoreUpdate();
    return true;
  }
  return false;
};

export const toggleAdminRoomStatus = (id: string): CampusRoomItem | null => {
  const rooms = getAdminRooms();
  const room = rooms.find(r => r.id === id);
  if (!room) return null;

  const nextStatus: CampusRoomItem['status'] =
    room.status === 'Available' ? 'Occupied' : room.status === 'Occupied' ? 'Maintenance' : 'Available';
  room.status = nextStatus;

  localStorage.setItem(STORAGE_KEY_ROOMS, JSON.stringify(rooms));
  notifyStoreUpdate();
  return room;
};

// ----------------- TEACHERS STORE -----------------
export const getAdminTeachers = (): TeacherFacultyItem[] => {
  if (typeof window === 'undefined') return INITIAL_TEACHERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TEACHERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_TEACHERS, JSON.stringify(INITIAL_TEACHERS));
      return INITIAL_TEACHERS;
    }
    const parsed = JSON.parse(raw);
    const cseTeachers = Array.isArray(parsed) ? parsed.filter((t: any) => t.deptCode === 'CSE') : [];
    // If cache has old demo data or missing full real faculty, refresh
    if (cseTeachers.length < 15 || cseTeachers.some((t: any) => t.name === 'Dr. Mahmudul Hasan' || t.email === 'cse.head@dailycampus.edu')) {
      localStorage.setItem(STORAGE_KEY_TEACHERS, JSON.stringify(INITIAL_TEACHERS));
      return INITIAL_TEACHERS;
    }
    return parsed;
  } catch {
    return INITIAL_TEACHERS;
  }
};

export const saveAdminTeacher = (teacher: Omit<TeacherFacultyItem, 'id'> & { id?: string }): TeacherFacultyItem => {
  const teachers = getAdminTeachers();
  let savedItem: TeacherFacultyItem;

  if (teacher.id) {
    // Update existing
    savedItem = teacher as TeacherFacultyItem;
    const index = teachers.findIndex(t => t.id === teacher.id);
    if (index !== -1) {
      teachers[index] = savedItem;
    } else {
      teachers.unshift(savedItem);
    }
  } else {
    // Create new
    const newId = `fac_${Date.now()}`;
    savedItem = {
      ...teacher,
      id: newId,
    };
    teachers.unshift(savedItem);
  }

  localStorage.setItem(STORAGE_KEY_TEACHERS, JSON.stringify(teachers));
  notifyStoreUpdate();
  return savedItem;
};

export const deleteAdminTeacher = (id: string): boolean => {
  const teachers = getAdminTeachers();
  const filtered = teachers.filter(t => t.id !== id);
  if (filtered.length !== teachers.length) {
    localStorage.setItem(STORAGE_KEY_TEACHERS, JSON.stringify(filtered));
    notifyStoreUpdate();
    return true;
  }
  return false;
};

export const toggleAdminTeacherStatus = (id: string): TeacherFacultyItem | null => {
  const teachers = getAdminTeachers();
  const teacher = teachers.find(t => t.id === id);
  if (!teacher) return null;

  teacher.status = teacher.status === 'Active' ? 'On Leave' : 'Active';
  localStorage.setItem(STORAGE_KEY_TEACHERS, JSON.stringify(teachers));
  notifyStoreUpdate();
  return teacher;
};

// ----------------- DEPARTMENTS STORE -----------------
export const getAdminDepartments = (): DepartmentEntityItem[] => {
  if (typeof window === 'undefined') return INITIAL_DEPARTMENTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DEPTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_DEPTS, JSON.stringify(INITIAL_DEPARTMENTS));
      return INITIAL_DEPARTMENTS;
    }
    const parsed = JSON.parse(raw);
    // If stored data contains old demo departments (like Textile or Civil), purge and replace with real BU departments
    if (Array.isArray(parsed) && (parsed.some((d: any) => d.code === 'TEXTILE' || d.code === 'CIVIL') || parsed.length !== INITIAL_DEPARTMENTS.length)) {
      localStorage.setItem(STORAGE_KEY_DEPTS, JSON.stringify(INITIAL_DEPARTMENTS));
      return INITIAL_DEPARTMENTS;
    }
    return parsed;
  } catch {
    return INITIAL_DEPARTMENTS;
  }
};

export const saveAdminDepartment = (dept: Omit<DepartmentEntityItem, 'id'> & { id?: string }): DepartmentEntityItem => {
  const depts = getAdminDepartments();
  let savedItem: DepartmentEntityItem;

  if (dept.id) {
    savedItem = dept as DepartmentEntityItem;
    const index = depts.findIndex(d => d.id === dept.id);
    if (index !== -1) {
      depts[index] = savedItem;
    } else {
      depts.unshift(savedItem);
    }
  } else {
    const newId = `dept_${Date.now()}`;
    savedItem = {
      ...dept,
      id: newId,
    };
    depts.unshift(savedItem);
  }

  localStorage.setItem(STORAGE_KEY_DEPTS, JSON.stringify(depts));
  notifyStoreUpdate();
  return savedItem;
};

export const deleteAdminDepartment = (id: string): boolean => {
  const depts = getAdminDepartments();
  const filtered = depts.filter(d => d.id !== id);
  if (filtered.length !== depts.length) {
    localStorage.setItem(STORAGE_KEY_DEPTS, JSON.stringify(filtered));
    notifyStoreUpdate();
    return true;
  }
  return false;
};

// ----------------- STUDENTS STORE -----------------
export interface StudentAdminItem {
  id: string;
  studentId: string;
  name: string;
  department: string;
  deptCode: string;
  batch: string;
  section: string;
  email: string;
  phone: string;
  status: 'Active' | 'Graduated' | 'On Leave';
}

const STORAGE_KEY_STUDENTS = 'dailycampus_admin_students_v1';

export const INITIAL_STUDENTS: StudentAdminItem[] = [
  {
    id: 'std_01',
    studentId: '20230104056',
    name: 'Rahim Ahmed',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    batch: '56',
    section: 'A',
    email: 'student@dailycampus.edu',
    phone: '+880 1812-345678',
    status: 'Active',
  },
  {
    id: 'std_02',
    studentId: '20230104057',
    name: 'Sumaiya Akter',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    batch: '56',
    section: 'A',
    email: 'sumaiya.cse@dailycampus.edu',
    phone: '+880 1813-456789',
    status: 'Active',
  },
  {
    id: 'std_03',
    studentId: '20230104058',
    name: 'Tanvir Hossain',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    batch: '56',
    section: 'B',
    email: 'tanvir.cse@dailycampus.edu',
    phone: '+880 1814-567890',
    status: 'Active',
  },
  {
    id: 'std_04',
    studentId: '20230205012',
    name: 'Nusrat Jahan Mim',
    department: 'Electrical & Electronic Engineering',
    deptCode: 'EEE',
    batch: '52',
    section: 'A',
    email: 'mim.eee@dailycampus.edu',
    phone: '+880 1815-678901',
    status: 'Active',
  },
  {
    id: 'std_05',
    studentId: '20220306024',
    name: 'Farhan Kabir',
    department: 'Business Administration',
    deptCode: 'BBA',
    batch: '48',
    section: 'A',
    email: 'farhan.bba@dailycampus.edu',
    phone: '+880 1816-789012',
    status: 'Active',
  },
];

export const getAdminStudents = (): StudentAdminItem[] => {
  if (typeof window === 'undefined') return INITIAL_STUDENTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STUDENTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(INITIAL_STUDENTS));
      return INITIAL_STUDENTS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_STUDENTS;
  }
};

export const saveAdminStudent = (std: Omit<StudentAdminItem, 'id'> & { id?: string }): StudentAdminItem => {
  const students = getAdminStudents();
  let savedItem: StudentAdminItem;

  if (std.id) {
    savedItem = std as StudentAdminItem;
    const index = students.findIndex(s => s.id === std.id);
    if (index !== -1) {
      students[index] = savedItem;
    } else {
      students.unshift(savedItem);
    }
  } else {
    const newId = `std_${Date.now()}`;
    savedItem = {
      ...std,
      id: newId,
    };
    students.unshift(savedItem);
  }

  localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
  notifyStoreUpdate();
  return savedItem;
};

export const deleteAdminStudent = (id: string): boolean => {
  const students = getAdminStudents();
  const filtered = students.filter(s => s.id !== id);
  if (filtered.length !== students.length) {
    localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(filtered));
    notifyStoreUpdate();
    return true;
  }
  return false;
};

// ----------------- COURSES STORE -----------------
export interface CourseAdminItem {
  id: string;
  courseCode: string;
  title: string;
  credits: number;
  type: 'Theory' | 'Lab';
  department: string;
  deptCode: string;
  semester: string;
  status: 'Active' | 'Archived';
}

const STORAGE_KEY_COURSES = 'dailycampus_admin_courses_v2';

export const INITIAL_COURSES: CourseAdminItem[] = [
  // ─── Computer Science & Engineering (67 Real Institutional Curriculum Courses) ─────
  {
    id: 'crs_cse_cse_1101',
    courseCode: 'CSE-1101',
    title: 'Introduction of Computer Science',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '1st Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1102',
    courseCode: 'CSE-1102',
    title: 'Analog Electronics',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '1st Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1103',
    courseCode: 'CSE-1103',
    title: 'Analog Electronics (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '1st Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1104',
    courseCode: 'CSE-1104',
    title: 'Math-I (Differential Calculus & Co-ordinate Geom.)',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '1st Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1105',
    courseCode: 'CSE-1105',
    title: 'English I',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '1st Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1106',
    courseCode: 'CSE-1106',
    title: 'Business Organization',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '1st Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1201',
    courseCode: 'CSE-1201',
    title: 'Structural Programming Language',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '2nd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1202',
    courseCode: 'CSE-1202',
    title: 'Structural Programming Language Lab',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '2nd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1203',
    courseCode: 'CSE-1203',
    title: 'Integral Calculus & Differential Equation',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '2nd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1204',
    courseCode: 'CSE-1204',
    title: 'Digital Logic',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '2nd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1205',
    courseCode: 'CSE-1205',
    title: 'Digital Logic (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '2nd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1206',
    courseCode: 'CSE-1206',
    title: 'English II',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '2nd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1301',
    courseCode: 'CSE-1301',
    title: 'Physics',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '3rd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1302',
    courseCode: 'CSE-1302',
    title: 'Physics (lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '3rd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1303',
    courseCode: 'CSE-1303',
    title: 'Electronic Device & Circuit',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '3rd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1304',
    courseCode: 'CSE-1304',
    title: 'Electronic Device & Circuit (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '3rd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1305',
    courseCode: 'CSE-1305',
    title: 'Object Oriented Programming',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '3rd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1306',
    courseCode: 'CSE-1306',
    title: 'Object Oriented Programming (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '3rd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_1307',
    courseCode: 'CSE-1307',
    title: 'Government',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '3rd Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2101',
    courseCode: 'CSE-2101',
    title: 'Programming Language (Java)',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '4th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2102',
    courseCode: 'CSE-2102',
    title: 'Programming Language (Java) Lab',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '4th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2103',
    courseCode: 'CSE-2103',
    title: 'Data Structure',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '4th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2104',
    courseCode: 'CSE-2104',
    title: 'Data Structure (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '4th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2105',
    courseCode: 'CSE-2105',
    title: 'Discrete Mathematics',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '4th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2106',
    courseCode: 'CSE-2106',
    title: 'Linear Algebra, Complex Variable & Laplace Transformation',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '4th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2201',
    courseCode: 'CSE-2201',
    title: 'Algorithm (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '5th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2202',
    courseCode: 'CSE-2202',
    title: 'Algorithm',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '5th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2203',
    courseCode: 'CSE-2203',
    title: 'Microprocessor & Assembly Language',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '5th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2204',
    courseCode: 'CSE-2204',
    title: 'Microprocessor & Assembly Language (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '5th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2205',
    courseCode: 'CSE-2205',
    title: 'Statistics & Probability',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '5th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2301',
    courseCode: 'CSE-2301',
    title: 'Theory of Computation',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '6th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2302',
    courseCode: 'CSE-2302',
    title: 'Data Communication',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '6th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2303',
    courseCode: 'CSE-2303',
    title: 'Electrical Drives and Instrumentation',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '6th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2304',
    courseCode: 'CSE-2304',
    title: 'Electrical Drives and Instrumentation (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '6th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_2305',
    courseCode: 'CSE-2305',
    title: 'Web Programming',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '6th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3101',
    courseCode: 'CSE-3101',
    title: 'Database System',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '7th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3102',
    courseCode: 'CSE-3102',
    title: 'Database System (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '7th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3103',
    courseCode: 'CSE-3103',
    title: 'Operating System',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '7th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3104',
    courseCode: 'CSE-3104',
    title: 'Operating System (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '7th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3105',
    courseCode: 'CSE-3105',
    title: 'Accounting',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '7th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3106',
    courseCode: 'CSE-3106',
    title: 'VLSI Design',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '7th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3201',
    courseCode: 'CSE-3201',
    title: 'Compiler Design',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '8th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3202',
    courseCode: 'CSE-3202',
    title: 'Compiler Design (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '8th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3203',
    courseCode: 'CSE-3203',
    title: 'Digital System Design',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '8th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3204',
    courseCode: 'CSE-3204',
    title: 'Digital System Design (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '8th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3205',
    courseCode: 'CSE-3205',
    title: 'Digital Electronics & Pulse Technique',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '8th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3206',
    courseCode: 'CSE-3206',
    title: 'Software Engineering',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '8th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3301',
    courseCode: 'CSE-3301',
    title: 'Pattern Recognition',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '9th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3302',
    courseCode: 'CSE-3302',
    title: 'Pattern Recognition (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '9th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3303',
    courseCode: 'CSE-3303',
    title: 'Computer Network',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '9th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3304',
    courseCode: 'CSE-3304',
    title: 'Computer Network (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '9th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3305',
    courseCode: 'CSE-3305',
    title: 'E-Commerce',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '9th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_3306',
    courseCode: 'CSE-3306',
    title: 'Numerical Method',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '9th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4101',
    courseCode: 'CSE-4101',
    title: 'Project & Thesis I',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '10th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4102',
    courseCode: 'CSE-4102',
    title: 'Artificial Intelligence',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '10th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4103',
    courseCode: 'CSE-4103',
    title: 'Artificial Intelligence (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '10th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4104',
    courseCode: 'CSE-4104',
    title: 'Accounting & Introduction to Finance & International Trade',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '10th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4105',
    courseCode: 'CSE-4105',
    title: 'Elective Major I',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '10th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4201',
    courseCode: 'CSE-4201',
    title: 'Project & Thesis II',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '11th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4202',
    courseCode: 'CSE-4202',
    title: 'Computer Graphics',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '11th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4203',
    courseCode: 'CSE-4203',
    title: 'Computer Graphics (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '11th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4204',
    courseCode: 'CSE-4204',
    title: 'System Analysis & Design (Lab)',
    credits: 1.0,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '11th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4205',
    courseCode: 'CSE-4205',
    title: 'System Analysis & Design',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '11th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4301',
    courseCode: 'CSE-4301',
    title: 'Project & Thesis III',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '12th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4302',
    courseCode: 'CSE-4302',
    title: 'Elective Major II (System Programming)',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '12th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4303',
    courseCode: 'CSE-4303',
    title: 'Peripheral and Interfacing',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '12th Semester',
    status: 'Active',
  },
  {
    id: 'crs_cse_cse_4304',
    courseCode: 'CSE-4304',
    title: 'Computer Organization & Architecture',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '12th Semester',
    status: 'Active',
  },

  // ─── Other Academic Departments ───────────────────────────────────────────
  {
    id: 'crs_eee_211',
    courseCode: 'EEE-211',
    title: 'Analog Electronics & Circuits',
    credits: 3.0,
    type: 'Theory',
    department: 'Electrical & Electronic Engineering',
    deptCode: 'EEE',
    semester: '4th Semester',
    status: 'Active',
  },
  {
    id: 'crs_bus_101',
    courseCode: 'BUS-101',
    title: 'Principles of Management',
    credits: 3.0,
    type: 'Theory',
    department: 'Business Administration',
    deptCode: 'BBA',
    semester: '2nd Semester',
    status: 'Active',
  },
];

export const getAdminCourses = (): CourseAdminItem[] => {
  if (typeof window === 'undefined') return INITIAL_COURSES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_COURSES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_COURSES, JSON.stringify(INITIAL_COURSES));
      return INITIAL_COURSES;
    }
    const parsed = JSON.parse(raw);
    // If cache has old demo data or missing full CSE real courses, refresh to updated catalog
    const cseCourses = Array.isArray(parsed) ? parsed.filter((c: any) => c.deptCode === 'CSE') : [];
    if (cseCourses.length < 20 || cseCourses.some((c: any) => c.courseCode === 'CSE-311' && c.title === 'Database Management Systems')) {
      localStorage.setItem(STORAGE_KEY_COURSES, JSON.stringify(INITIAL_COURSES));
      return INITIAL_COURSES;
    }
    return parsed;
  } catch {
    return INITIAL_COURSES;
  }
};

export const saveAdminCourse = (course: Omit<CourseAdminItem, 'id'> & { id?: string }): CourseAdminItem => {
  const courses = getAdminCourses();
  let savedItem: CourseAdminItem;

  if (course.id) {
    savedItem = course as CourseAdminItem;
    const index = courses.findIndex(c => c.id === course.id);
    if (index !== -1) {
      courses[index] = savedItem;
    } else {
      courses.unshift(savedItem);
    }
  } else {
    const newId = `crs_${Date.now()}`;
    savedItem = {
      ...course,
      id: newId,
    };
    courses.unshift(savedItem);
  }

  localStorage.setItem(STORAGE_KEY_COURSES, JSON.stringify(courses));
  notifyStoreUpdate();
  return savedItem;
};

export const deleteAdminCourse = (id: string): boolean => {
  const courses = getAdminCourses();
  const filtered = courses.filter(c => c.id !== id);
  if (filtered.length !== courses.length) {
    localStorage.setItem(STORAGE_KEY_COURSES, JSON.stringify(filtered));
    notifyStoreUpdate();
    return true;
  }
  return false;
};

// ----------------- BUS SCHEDULES STORE (Central University Model) -----------------
export interface BusScheduleItem {
  id: string;
  busNumber: string;
  routeTitle: string;
  departureTime: string;
  stops: string[];
  driverName: string;
  driverPhone: string;
  status: 'ACTIVE' | 'DELAYED' | 'CANCELLED';
}

const STORAGE_KEY_BUS = 'dailycampus_admin_bus_v1';

export const INITIAL_BUS_SCHEDULES: BusScheduleItem[] = [
  {
    id: 'bus_01',
    busNumber: 'BU-Bus-01 (Padma)',
    routeTitle: 'Campus ⇄ Mirpur-10 & Farmgate',
    departureTime: '07:30 AM',
    stops: ['Mirpur 10', 'Kazipara', 'Agargaon', 'Bijoy Sarani', 'Campus Gate 1'],
    driverName: 'Md. Alamgir Hossain',
    driverPhone: '+880 1711-234567',
    status: 'ACTIVE',
  },
  {
    id: 'bus_02',
    busNumber: 'BU-Bus-02 (Meghna)',
    routeTitle: 'Campus ⇄ Uttara & Mohakhali',
    departureTime: '07:15 AM',
    stops: ['Uttara House Building', 'Airport', 'Khilkhet', 'Mohakhali', 'Campus Gate 2'],
    driverName: 'Abdul Karim',
    driverPhone: '+880 1712-345678',
    status: 'ACTIVE',
  },
  {
    id: 'bus_03',
    busNumber: 'BU-Bus-03 (Jamuna)',
    routeTitle: 'Campus ⇄ Dhanmondi & Science Lab',
    departureTime: '08:00 AM',
    stops: ['Dhanmondi 27', 'Kalabagan', 'Science Lab', 'New Market', 'Campus Gate 1'],
    driverName: 'Sultan Ahmed',
    driverPhone: '+880 1713-456789',
    status: 'ACTIVE',
  },
  {
    id: 'bus_04',
    busNumber: 'BU-Bus-04 (Karnafuli)',
    routeTitle: 'Campus ⇄ Jatrabari & Motijheel',
    departureTime: '07:20 AM',
    stops: ['Jatrabari', 'Sayedabad', 'Motijheel Shapla', 'Kakrail', 'Campus Gate 1'],
    driverName: 'Faruk Mia',
    driverPhone: '+880 1714-567890',
    status: 'DELAYED',
  },
];

export const getAdminBusSchedules = (): BusScheduleItem[] => {
  if (typeof window === 'undefined') return INITIAL_BUS_SCHEDULES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BUS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_BUS, JSON.stringify(INITIAL_BUS_SCHEDULES));
      return INITIAL_BUS_SCHEDULES;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_BUS_SCHEDULES;
  }
};

export const saveAdminBusSchedule = (bus: Omit<BusScheduleItem, 'id'> & { id?: string }): BusScheduleItem => {
  const list = getAdminBusSchedules();
  let savedItem: BusScheduleItem;

  if (bus.id) {
    savedItem = bus as BusScheduleItem;
    const idx = list.findIndex(b => b.id === bus.id);
    if (idx !== -1) {
      list[idx] = savedItem;
    } else {
      list.unshift(savedItem);
    }
  } else {
    savedItem = {
      ...bus,
      id: `bus_${Date.now()}`,
    };
    list.unshift(savedItem);
  }

  localStorage.setItem(STORAGE_KEY_BUS, JSON.stringify(list));
  notifyStoreUpdate();
  return savedItem;
};

export const deleteAdminBusSchedule = (id: string): boolean => {
  const list = getAdminBusSchedules();
  const filtered = list.filter(b => b.id !== id);
  if (filtered.length !== list.length) {
    localStorage.setItem(STORAGE_KEY_BUS, JSON.stringify(filtered));
    notifyStoreUpdate();
    return true;
  }
  return false;
};

// ----------------- CLASS ROUTINES STORE (Central Master Schedule Model) -----------------
export interface ClassRoutineItem {
  id: string;
  deptCode: string;
  department: string;
  batch: string;
  section: string;
  courseCode: string;
  courseTitle: string;
  teacherName: string;
  teacherCode?: string;
  roomCode: string;
  floor?: string;
  dayOfWeek: 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string;
  endTime: string;
  slotId?: string;
  colorTag?: string;
}

const STORAGE_KEY_CLASS_ROUTINE = 'dailycampus_admin_class_routine_v2';

export const INITIAL_CLASS_ROUTINES: ClassRoutineItem[] = [
  // --- LEVEL-1 CSE (Rows 1-5) ---
  {
    id: 'rtn_s26_01',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '75',
    section: 'A',
    courseCode: 'CSE-1204',
    courseTitle: 'Structured Programming Language',
    teacherName: 'Prof. Anisul Wahed',
    teacherCode: 'AW',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_02',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '75',
    section: 'B',
    courseCode: 'CSE-1204',
    courseTitle: 'Structured Programming Language',
    teacherName: 'Prof. Anisul Wahed',
    teacherCode: 'AW',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_03',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '76',
    section: 'A',
    courseCode: 'CSE-1102',
    courseTitle: 'Computer Fundamentals Lab',
    teacherName: 'Dr. Ashiqur S.',
    teacherCode: 'AS',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_04',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '74',
    section: 'B',
    courseCode: 'CSE-1305',
    courseTitle: 'Data Communication',
    teacherName: 'Partha Sarathi C.',
    teacherCode: 'PSC',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_05',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '67',
    section: 'B',
    courseCode: 'CSE-4102',
    courseTitle: 'Software Engineering Project',
    teacherName: 'Dr. Mahmudul Hasan',
    teacherCode: 'MH',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '1:20 pm',
    endTime: '2:40 pm',
    slotId: 'slot_5',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_06',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '67',
    section: 'B',
    courseCode: 'CSE-4103',
    courseTitle: 'Artificial Intelligence & Neural Networks',
    teacherName: 'Dr. Mahmudul Hasan',
    teacherCode: 'MH',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '2:40 pm',
    endTime: '4:00 pm',
    slotId: 'slot_6',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_07',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '74',
    section: 'C',
    courseCode: 'CSE-2105',
    courseTitle: 'Theory of Computation',
    teacherName: 'Rashidul Hasan',
    teacherCode: 'RH',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '6:00 pm',
    endTime: '7:30 pm',
    slotId: 'slot_7',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_08',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '74',
    section: 'C',
    courseCode: 'CSE-2105',
    courseTitle: 'Theory of Computation Lab',
    teacherName: 'Rashidul Hasan',
    teacherCode: 'RH',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '7:30 pm',
    endTime: '9:00 pm',
    slotId: 'slot_8',
    colorTag: '#00E676',
  },

  // Row 2: 1002 CSE
  {
    id: 'rtn_s26_09',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '76',
    section: 'A',
    courseCode: 'CSE-1106',
    courseTitle: 'Business Organization',
    teacherName: 'Faculty BUS.O',
    teacherCode: 'BUS.O',
    roomCode: '1002 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_10',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '76',
    section: 'A',
    courseCode: 'CSE-1105',
    courseTitle: 'English Communication 1',
    teacherName: 'Faculty ENG 1',
    teacherCode: 'ENG 1',
    roomCode: '1002 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_11',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '74',
    section: 'A',
    courseCode: 'CSE-1305',
    courseTitle: 'Data Communication',
    teacherName: 'Partha Sarathi C.',
    teacherCode: 'PSC',
    roomCode: '1002 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_12',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '74',
    section: 'A',
    courseCode: 'CSE-1303',
    courseTitle: 'Discrete Mathematics',
    teacherName: 'Dr. S. S. N.',
    teacherCode: 'SSN',
    roomCode: '1002 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_13',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '72',
    section: 'A',
    courseCode: 'CSE-2203',
    courseTitle: 'Microprocessors & Interfacing',
    teacherName: 'Imtiaz Hasan S.',
    teacherCode: 'IHS',
    roomCode: '1002 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '1:20 pm',
    endTime: '2:40 pm',
    slotId: 'slot_5',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_14',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '72',
    section: 'B',
    courseCode: 'CSE-2203',
    courseTitle: 'Microprocessors & Interfacing',
    teacherName: 'Imtiaz Hasan S.',
    teacherCode: 'IHS',
    roomCode: '1002 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '2:40 pm',
    endTime: '4:00 pm',
    slotId: 'slot_6',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_15',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '71',
    section: 'C',
    courseCode: 'CSE-3106',
    courseTitle: 'Computer Networks Lab',
    teacherName: 'Tariqur Rahman',
    teacherCode: 'TR',
    roomCode: '1002 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '6:00 pm',
    endTime: '7:30 pm',
    slotId: 'slot_7',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_16',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '71',
    section: 'C',
    courseCode: 'CSE-3106',
    courseTitle: 'Computer Networks Lab',
    teacherName: 'Tariqur Rahman',
    teacherCode: 'TR',
    roomCode: '1002 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '7:30 pm',
    endTime: '9:00 pm',
    slotId: 'slot_8',
    colorTag: '#00E676',
  },

  // Row 3: 1003 CSE
  {
    id: 'rtn_s26_17',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '75',
    section: 'B',
    courseCode: 'CSE-1203',
    courseTitle: 'Calculus & Coordinate Geometry',
    teacherName: 'Math Faculty',
    teacherCode: 'MATH 2',
    roomCode: '1003 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_18',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '75',
    section: 'A',
    courseCode: 'CSE-1203',
    courseTitle: 'Calculus & Coordinate Geometry',
    teacherName: 'Math Faculty',
    teacherCode: 'MATH 2',
    roomCode: '1003 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_19',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '74',
    section: 'B',
    courseCode: 'CSE-1303',
    courseTitle: 'Discrete Mathematics',
    teacherName: 'Dr. S. S. N.',
    teacherCode: 'SSN',
    roomCode: '1003 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_20',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '73',
    section: 'B',
    courseCode: 'CSE-2102',
    courseTitle: 'Data Structures Lab',
    teacherName: 'Imtiaz Hasan S.',
    teacherCode: 'IHS',
    roomCode: '1003 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_21',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '70',
    section: 'A',
    courseCode: 'CSE-3106',
    courseTitle: 'Computer Networks Lab',
    teacherName: 'Md. Nazmul',
    teacherCode: 'MN',
    roomCode: '1003 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '1:20 pm',
    endTime: '2:40 pm',
    slotId: 'slot_5',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_22',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '70',
    section: 'A',
    courseCode: 'CSE-3101',
    courseTitle: 'Database Systems',
    teacherName: 'Tanvir Hossain',
    teacherCode: 'TH',
    roomCode: '1003 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '2:40 pm',
    endTime: '4:00 pm',
    slotId: 'slot_6',
    colorTag: '#00E676',
  },

  // Row 4: 1004 CSE
  {
    id: 'rtn_s26_23',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '69',
    section: 'A',
    courseCode: 'CSE-3201',
    courseTitle: 'Operating Systems',
    teacherName: 'Tariq Al Fatah',
    teacherCode: 'TAF',
    roomCode: '1004 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_24',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '69',
    section: 'A',
    courseCode: 'CSE-3205',
    courseTitle: 'Software Architecture & Design',
    teacherName: 'Dr. S. S. N.',
    teacherCode: 'SSN',
    roomCode: '1004 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_25',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '73',
    section: 'A',
    courseCode: 'CSE-2102',
    courseTitle: 'Data Structures Lab',
    teacherName: 'Imtiaz Hasan S.',
    teacherCode: 'IHS',
    roomCode: '1004 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_26',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '67',
    section: 'B',
    courseCode: 'CSE-4105',
    courseTitle: 'Machine Learning',
    teacherName: 'Dr. Ashikur Rahman',
    teacherCode: 'ARK',
    roomCode: '1004 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#00E676',
  },

  // Row 5: 1005 CSE
  {
    id: 'rtn_s26_27',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '68',
    section: 'A',
    courseCode: 'CSE-3305',
    courseTitle: 'Computer Graphics & Multimedia',
    teacherName: 'Dr. Ashiqur S.',
    teacherCode: 'AS',
    roomCode: '1005 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_28',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '68',
    section: 'A',
    courseCode: 'CSE-3304',
    courseTitle: 'Computer Networks',
    teacherName: 'Dr. Ashikur Rahman',
    teacherCode: 'ARK',
    roomCode: '1005 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_29',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '73',
    section: 'B',
    courseCode: 'CSE-2105',
    courseTitle: 'Theory of Computation',
    teacherName: 'Anup Kumar P.',
    teacherCode: 'AKP',
    roomCode: '1005 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_30',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '73',
    section: 'A',
    courseCode: 'CSE-2105',
    courseTitle: 'Theory of Computation',
    teacherName: 'Anup Kumar P.',
    teacherCode: 'AKP',
    roomCode: '1005 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_31',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '72',
    section: 'B',
    courseCode: 'CSE-2205',
    courseTitle: 'Algorithms Analysis & Design',
    teacherName: 'Anup Kumar P.',
    teacherCode: 'AKP',
    roomCode: '1005 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '1:20 pm',
    endTime: '2:40 pm',
    slotId: 'slot_5',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_32',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '72',
    section: 'A',
    courseCode: 'CSE-2205',
    courseTitle: 'Algorithms Analysis & Design',
    teacherName: 'Anup Kumar P.',
    teacherCode: 'AKP',
    roomCode: '1005 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '2:40 pm',
    endTime: '4:00 pm',
    slotId: 'slot_6',
    colorTag: '#00E676',
  },

  // Row 6: 1006 (Pharmacy & Social Science)
  {
    id: 'rtn_s26_33',
    deptCode: 'PHARMACY',
    department: 'Pharmacy',
    batch: '42th',
    section: 'A',
    courseCode: 'PHA-4113',
    courseTitle: 'Medicinal Chemistry II',
    teacherName: 'Farhana Ahmed',
    teacherCode: 'FA',
    roomCode: '1006',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#FF7043',
  },
  {
    id: 'rtn_s26_34',
    deptCode: 'PHARMACY',
    department: 'Pharmacy',
    batch: '42th',
    section: 'A',
    courseCode: 'PHA-4114',
    courseTitle: 'Pharmaceutical Analysis',
    teacherName: 'Fazlul Bari',
    teacherCode: 'FBA',
    roomCode: '1006',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#FF7043',
  },
  {
    id: 'rtn_s26_35',
    deptCode: 'PHARMACY',
    department: 'Pharmacy',
    batch: '41th',
    section: 'A',
    courseCode: 'PHA-4215',
    courseTitle: 'Pharmacology & Toxicology',
    teacherName: 'Taufiq Elahi',
    teacherCode: 'TE',
    roomCode: '1006',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#FF7043',
  },
  {
    id: 'rtn_s26_36',
    deptCode: 'SOC',
    department: 'Sociology',
    batch: '55',
    section: 'A',
    courseCode: 'SOC-4204',
    courseTitle: 'Sociological Theory',
    teacherName: 'Fahim Chowdhury',
    teacherCode: 'FC',
    roomCode: '1006',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#D4E157',
  },
  {
    id: 'rtn_s26_37',
    deptCode: 'PHARMACY',
    department: 'Pharmacy',
    batch: '41th',
    section: 'A',
    courseCode: 'PHA-4213',
    courseTitle: 'Clinical Pharmacy & Practice',
    teacherName: 'Anisur Anwar',
    teacherCode: 'AA',
    roomCode: '1006',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '1:20 pm',
    endTime: '2:40 pm',
    slotId: 'slot_5',
    colorTag: '#FF7043',
  },
  {
    id: 'rtn_s26_38',
    deptCode: 'PHARMACY',
    department: 'Pharmacy',
    batch: '47th',
    section: 'A',
    courseCode: '0910-1211',
    courseTitle: 'Basic Pharmacology',
    teacherName: 'Tanvir Ahmed',
    teacherCode: 'TA',
    roomCode: '1006',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '2:40 pm',
    endTime: '4:00 pm',
    slotId: 'slot_6',
    colorTag: '#FF7043',
  },

  // Row 7: 1007
  {
    id: 'rtn_s26_39',
    deptCode: 'SOC',
    department: 'Sociology',
    batch: '63',
    section: 'A',
    courseCode: 'SOC-1303',
    courseTitle: 'Social Psychology',
    teacherName: 'Shampa Yesmin',
    teacherCode: 'SY',
    roomCode: '1007',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#FFFFFF',
  },
  {
    id: 'rtn_s26_40',
    deptCode: 'SOC',
    department: 'Sociology',
    batch: '61',
    section: 'A',
    courseCode: 'SOC-2102',
    courseTitle: 'Gender & Society',
    teacherName: 'Dilara T.',
    teacherCode: 'DT',
    roomCode: '1007',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#FFFFFF',
  },
  {
    id: 'rtn_s26_41',
    deptCode: 'SOC',
    department: 'Sociology',
    batch: '64',
    section: 'A',
    courseCode: 'SOC-1302',
    courseTitle: 'Cultural Anthropology',
    teacherName: 'Fahim Chowdhury',
    teacherCode: 'FC',
    roomCode: '1007',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#FFFFFF',
  },
  {
    id: 'rtn_s26_42',
    deptCode: 'SOC',
    department: 'Sociology',
    batch: '60',
    section: 'A',
    courseCode: 'SOC-2304',
    courseTitle: 'Research Methodology',
    teacherName: 'Shampa Yesmin',
    teacherCode: 'SY',
    roomCode: '1007',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#FFFFFF',
  },
  {
    id: 'rtn_s26_43',
    deptCode: 'SOC',
    department: 'Sociology',
    batch: '54B',
    section: 'B',
    courseCode: 'SOC-4302',
    courseTitle: 'Urban Sociology',
    teacherName: 'Farhad M.',
    teacherCode: 'FM',
    roomCode: '1007',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '2:40 pm',
    endTime: '4:00 pm',
    slotId: 'slot_6',
    colorTag: '#FFFFFF',
  },

  // Row 10: 1010
  {
    id: 'rtn_s26_44',
    deptCode: 'SOC',
    department: 'Sociology',
    batch: 'A',
    section: 'A',
    courseCode: 'Com Skill-I',
    courseTitle: 'Communication Skills I',
    teacherName: 'Kamal T.',
    teacherCode: 'KTT',
    roomCode: '1010',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_45',
    deptCode: 'ECO',
    department: 'Economics',
    batch: 'B',
    section: 'B',
    courseCode: 'Com Skill-I',
    courseTitle: 'Communication Skills I',
    teacherName: 'Kamal T.',
    teacherCode: 'KTT',
    roomCode: '1010',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_46',
    deptCode: 'ENG',
    department: 'English',
    batch: 'C',
    section: 'C',
    courseCode: 'Com Skill-I',
    courseTitle: 'Communication Skills I',
    teacherName: 'Kamal T.',
    teacherCode: 'KTT',
    roomCode: '1010',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_s26_47',
    deptCode: 'SOC',
    department: 'Sociology',
    batch: '65',
    section: 'A',
    courseCode: 'SOC-1102',
    courseTitle: 'Introduction to Sociology',
    teacherName: 'Ehsan Ahmed',
    teacherCode: 'EA',
    roomCode: '1010',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#00E676',
  },

  // Row 11: 1011 (EEE & Sciences)
  {
    id: 'rtn_s26_48',
    deptCode: 'EEE',
    department: 'Electrical & Electronic Engineering',
    batch: '39R',
    section: 'OS',
    courseCode: 'EEE 3203',
    courseTitle: 'Electrical Machines II',
    teacherName: 'Faculty OS 39R',
    teacherCode: 'OS 39R',
    roomCode: '1011',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#FB8C00',
  },
  {
    id: 'rtn_s26_49',
    deptCode: 'EEE',
    department: 'Electrical & Electronic Engineering',
    batch: '44R',
    section: 'A',
    courseCode: 'EEE 1105',
    courseTitle: 'Basic Electrical Circuit Lab',
    teacherName: 'Faruq R.',
    teacherCode: 'FRA',
    roomCode: '1011',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#FB8C00',
  },
  {
    id: 'rtn_s26_50',
    deptCode: 'EEE',
    department: 'Electrical & Electronic Engineering',
    batch: '39R',
    section: 'OS',
    courseCode: 'EEE 3203',
    courseTitle: 'Electrical Machines II',
    teacherName: 'Faculty OS 39R',
    teacherCode: 'OS 39R',
    roomCode: '1011',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#FB8C00',
  },
  {
    id: 'rtn_s26_51',
    deptCode: 'EEE',
    department: 'Electrical & Electronic Engineering',
    batch: '37R',
    section: 'A',
    courseCode: 'EEE 4133',
    courseTitle: 'Power Electronics',
    teacherName: 'Shakil R.',
    teacherCode: 'SKR',
    roomCode: '1011',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '1:20 pm',
    endTime: '2:40 pm',
    slotId: 'slot_5',
    colorTag: '#FB8C00',
  },
  {
    id: 'rtn_s26_52',
    deptCode: 'EEE',
    department: 'Electrical & Electronic Engineering',
    batch: '42R',
    section: 'A',
    courseCode: 'EEE 2103',
    courseTitle: 'Electronic Devices',
    teacherName: 'Shakil K.',
    teacherCode: 'SK',
    roomCode: '1011',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '2:40 pm',
    endTime: '4:00 pm',
    slotId: 'slot_6',
    colorTag: '#FB8C00',
  },

  // Level-2: Row 19: 101-BUS
  {
    id: 'rtn_s26_53',
    deptCode: 'BBA',
    department: 'Business Administration',
    batch: '75 D',
    section: 'D',
    courseCode: 'GED0611 1101',
    courseTitle: 'Introduction to Business',
    teacherName: 'Mahmud N.',
    teacherCode: 'MNU',
    roomCode: '101-BUS',
    floor: 'Level-2',
    dayOfWeek: 'Sunday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#FFFFFF',
  },
  {
    id: 'rtn_s26_54',
    deptCode: 'BBA',
    department: 'Business Administration',
    batch: '71 A',
    section: 'A',
    courseCode: 'GED0231 1201',
    courseTitle: 'Business Ethics & Governance',
    teacherName: 'Nazrul K.',
    teacherCode: 'NK',
    roomCode: '101-BUS',
    floor: 'Level-2',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#FFFFFF',
  },
  {
    id: 'rtn_s26_55',
    deptCode: 'BBA',
    department: 'Business Administration',
    batch: '71 A',
    section: 'A',
    courseCode: 'BUS0413 1203',
    courseTitle: 'Financial Accounting',
    teacherName: 'Dr. A. I. Gazi',
    teacherCode: 'AIG',
    roomCode: '101-BUS',
    floor: 'Level-2',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#FFFFFF',
  },
  {
    id: 'rtn_s26_56',
    deptCode: 'BBA',
    department: 'Business Administration',
    batch: '71 B',
    section: 'B',
    courseCode: 'GED0231 1201',
    courseTitle: 'Business Ethics & Governance',
    teacherName: 'Nazrul K.',
    teacherCode: 'NK',
    roomCode: '101-BUS',
    floor: 'Level-2',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#FFFFFF',
  },

  // Level-2: Row 24: 106 (English)
  {
    id: 'rtn_s26_57',
    deptCode: 'ENG',
    department: 'English',
    batch: '71 A',
    section: 'A',
    courseCode: 'ENG 1101',
    courseTitle: 'English Language Foundations',
    teacherName: 'Debabrata',
    teacherCode: 'DDB',
    roomCode: '106',
    floor: 'Level-2',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#D4E157',
  },
  {
    id: 'rtn_s26_58',
    deptCode: 'ENG',
    department: 'English',
    batch: '63',
    section: 'A',
    courseCode: 'ENG 3301',
    courseTitle: '19th Century British Poetry',
    teacherName: 'Sultan L.',
    teacherCode: 'SL',
    roomCode: '106',
    floor: 'Level-2',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#D4E157',
  },
  {
    id: 'rtn_s26_59',
    deptCode: 'ENG',
    department: 'English',
    batch: '60',
    section: 'A',
    courseCode: 'ENG 4301',
    courseTitle: 'Modern American Drama',
    teacherName: 'Tareq J.',
    teacherCode: 'TJ',
    roomCode: '106',
    floor: 'Level-2',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#D4E157',
  },

  // Level-3: Row 28: 204 (Economics & English)
  {
    id: 'rtn_s26_60',
    deptCode: 'ECO',
    department: 'Economics',
    batch: '57',
    section: 'A',
    courseCode: 'ECO 3302',
    courseTitle: 'Applied Econometrics',
    teacherName: 'Tauhidul I.',
    teacherCode: 'TI',
    roomCode: '204',
    floor: 'Level-3',
    dayOfWeek: 'Sunday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#D4E157',
  },
  {
    id: 'rtn_s26_61',
    deptCode: 'ENG',
    department: 'English',
    batch: '66',
    section: 'A',
    courseCode: 'ENG 2302',
    courseTitle: 'Shakespearean Plays',
    teacherName: 'Fahmid D.',
    teacherCode: 'FDY',
    roomCode: '204',
    floor: 'Level-3',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#D4E157',
  },
  {
    id: 'rtn_s26_62',
    deptCode: 'ENG',
    department: 'English',
    batch: '71 B',
    section: 'B',
    courseCode: 'ENG 1101',
    courseTitle: 'English Language Foundations',
    teacherName: 'Debabrata',
    teacherCode: 'DDB',
    roomCode: '204',
    floor: 'Level-3',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#D4E157',
  },
  {
    id: 'rtn_s26_63',
    deptCode: 'ENG',
    department: 'English',
    batch: '62 A',
    section: 'A',
    courseCode: 'ENG 4102',
    courseTitle: 'Psycholinguistics',
    teacherName: 'D. N. U.',
    teacherCode: 'DNU',
    roomCode: '204',
    floor: 'Level-3',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#D4E157',
  },
  {
    id: 'rtn_s26_64',
    deptCode: 'ENG',
    department: 'English',
    batch: '68 A',
    section: 'A',
    courseCode: 'ENG 2101',
    courseTitle: 'World Literature in Translation',
    teacherName: 'Tanvir A.',
    teacherCode: 'TA',
    roomCode: '204',
    floor: 'Level-3',
    dayOfWeek: 'Sunday',
    startTime: '1:20 pm',
    endTime: '2:40 pm',
    slotId: 'slot_5',
    colorTag: '#D4E157',
  },
  {
    id: 'rtn_s26_65',
    deptCode: 'ENG',
    department: 'English',
    batch: '64',
    section: 'A',
    courseCode: 'ENG 3204',
    courseTitle: 'Literary Criticism',
    teacherName: 'Tareq J.',
    teacherCode: 'TJ',
    roomCode: '204',
    floor: 'Level-3',
    dayOfWeek: 'Sunday',
    startTime: '2:40 pm',
    endTime: '4:00 pm',
    slotId: 'slot_6',
    colorTag: '#D4E157',
  },

  // Level-3: Row 30: 206 (Sciences - Orange)
  {
    id: 'rtn_s26_66',
    deptCode: 'SCIENCE',
    department: 'Basic Sciences',
    batch: '59B',
    section: 'B',
    courseCode: '0421-2106',
    courseTitle: 'Computational Mathematics',
    teacherName: 'Nurul A.',
    teacherCode: 'NAA',
    roomCode: '206',
    floor: 'Level-3',
    dayOfWeek: 'Sunday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#FF7043',
  },
  {
    id: 'rtn_s26_67',
    deptCode: 'SCIENCE',
    department: 'Basic Sciences',
    batch: '59A',
    section: 'A',
    courseCode: '0421-2102',
    courseTitle: 'Applied Mathematics II',
    teacherName: 'Kamrul S.',
    teacherCode: 'KST',
    roomCode: '206',
    floor: 'Level-3',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#FF7043',
  },
  {
    id: 'rtn_s26_68',
    deptCode: 'SCIENCE',
    department: 'Basic Sciences',
    batch: '60B',
    section: 'B',
    courseCode: '0421-1202',
    courseTitle: 'Linear Algebra',
    teacherName: 'Aminul Y.',
    teacherCode: 'A.Y',
    roomCode: '206',
    floor: 'Level-3',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#FF7043',
  },
  {
    id: 'rtn_s26_69',
    deptCode: 'SCIENCE',
    department: 'Basic Sciences',
    batch: '60A',
    section: 'A',
    courseCode: '0421-1204',
    courseTitle: 'Differential Equations',
    teacherName: 'Kazi T.',
    teacherCode: 'KTB',
    roomCode: '206',
    floor: 'Level-3',
    dayOfWeek: 'Sunday',
    startTime: '12:00 pm',
    endTime: '1:20 pm',
    slotId: 'slot_4',
    colorTag: '#FF7043',
  },
  {
    id: 'rtn_s26_70',
    deptCode: 'SCIENCE',
    department: 'Basic Sciences',
    batch: '57A',
    section: 'A',
    courseCode: '0421-3103',
    courseTitle: 'Engineering Physics II',
    teacherName: 'M. R. Dewan',
    teacherCode: 'MRD',
    roomCode: '206',
    floor: 'Level-3',
    dayOfWeek: 'Sunday',
    startTime: '1:20 pm',
    endTime: '2:40 pm',
    slotId: 'slot_5',
    colorTag: '#FF7043',
  },
  {
    id: 'rtn_s26_71',
    deptCode: 'ENG',
    department: 'English',
    batch: '70 B',
    section: 'B',
    courseCode: 'ENG 1202',
    courseTitle: 'Introduction to English Poetry',
    teacherName: 'Sharmin B.',
    teacherCode: 'SB',
    roomCode: '206',
    floor: 'Level-3',
    dayOfWeek: 'Sunday',
    startTime: '2:40 pm',
    endTime: '4:00 pm',
    slotId: 'slot_6',
    colorTag: '#D4E157',
  },

  // --- CSE Batch 45 (Section A) Schedule Matching Reference Routine ---
  {
    id: 'rtn_b45_sun_1',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '45',
    section: 'A',
    courseCode: 'CSE-4101',
    courseTitle: 'Software Engineering',
    teacherName: 'Prof. Anisul Wahed',
    teacherCode: 'AW',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_b45_sun_2',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '45',
    section: 'A',
    courseCode: 'CSE-4103',
    courseTitle: 'Compiler Design',
    teacherName: 'Dr. Mahmudul Hasan',
    teacherCode: 'MH',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_b45_sun_3',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '45',
    section: 'A',
    courseCode: 'CSE-4105',
    courseTitle: 'Computer Networks',
    teacherName: 'Dr. Ashikur Rahman',
    teacherCode: 'ARK',
    roomCode: '1002 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Sunday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_b45_mon_1',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '45',
    section: 'A',
    courseCode: 'CSE-4102',
    courseTitle: 'Software Engineering Lab',
    teacherName: 'Prof. Anisul Wahed',
    teacherCode: 'AW',
    roomCode: 'Lab-302',
    floor: 'Level-3',
    dayOfWeek: 'Monday',
    startTime: '9:20 am',
    endTime: '10:40 am',
    slotId: 'slot_2',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_b45_mon_2',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '45',
    section: 'A',
    courseCode: 'CSE-4104',
    courseTitle: 'Compiler Design Lab',
    teacherName: 'Dr. Mahmudul Hasan',
    teacherCode: 'MH',
    roomCode: 'Lab-302',
    floor: 'Level-3',
    dayOfWeek: 'Monday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_b45_mon_3',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '45',
    section: 'A',
    courseCode: 'CSE-4107',
    courseTitle: 'Distributed Systems',
    teacherName: 'Imtiaz Hasan S.',
    teacherCode: 'IHS',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Monday',
    startTime: '1:20 pm',
    endTime: '2:40 pm',
    slotId: 'slot_5',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_b45_tue_1',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '45',
    section: 'A',
    courseCode: 'CSE-4109',
    courseTitle: 'Artificial Intelligence',
    teacherName: 'Dr. Ashiqur S.',
    teacherCode: 'AS',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Tuesday',
    startTime: '8:00 am',
    endTime: '9:20 am',
    slotId: 'slot_1',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_b45_wed_1',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '45',
    section: 'A',
    courseCode: 'CSE-4111',
    courseTitle: 'Cryptography & Network Security',
    teacherName: 'Dr. Ashikur Rahman',
    teacherCode: 'ARK',
    roomCode: '1002 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Wednesday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#00E676',
  },
  {
    id: 'rtn_b45_thu_1',
    deptCode: 'CSE',
    department: 'Computer Science & Engineering',
    batch: '45',
    section: 'A',
    courseCode: 'CSE-4199',
    courseTitle: 'Final Year Capstone Project',
    teacherName: 'Prof. Anisul Wahed',
    teacherCode: 'AW',
    roomCode: '1001 CSE',
    floor: 'Level-1',
    dayOfWeek: 'Thursday',
    startTime: '10:40 am',
    endTime: '12:00 pm',
    slotId: 'slot_3',
    colorTag: '#00E676',
  },
];

export const getAdminClassRoutines = (): ClassRoutineItem[] => {
  if (typeof window === 'undefined') return INITIAL_CLASS_ROUTINES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CLASS_ROUTINE);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_CLASS_ROUTINE, JSON.stringify(INITIAL_CLASS_ROUTINES));
      return INITIAL_CLASS_ROUTINES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length < 10) {
      localStorage.setItem(STORAGE_KEY_CLASS_ROUTINE, JSON.stringify(INITIAL_CLASS_ROUTINES));
      return INITIAL_CLASS_ROUTINES;
    }
    // Auto-merge any new seed items (e.g. Batch 45 routines)
    const existingIds = new Set(parsed.map((r: ClassRoutineItem) => r.id));
    let hasNew = false;
    INITIAL_CLASS_ROUTINES.forEach(seed => {
      if (!existingIds.has(seed.id)) {
        parsed.push(seed);
        hasNew = true;
      }
    });
    if (hasNew) {
      localStorage.setItem(STORAGE_KEY_CLASS_ROUTINE, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return INITIAL_CLASS_ROUTINES;
  }
};

export const resetAdminClassRoutinesToDefault = (): ClassRoutineItem[] => {
  localStorage.setItem(STORAGE_KEY_CLASS_ROUTINE, JSON.stringify(INITIAL_CLASS_ROUTINES));
  notifyStoreUpdate();
  return INITIAL_CLASS_ROUTINES;
};

export const saveAdminClassRoutine = (routine: Omit<ClassRoutineItem, 'id'> & { id?: string }): ClassRoutineItem => {
  const list = getAdminClassRoutines();
  let savedItem: ClassRoutineItem;

  if (routine.id) {
    savedItem = routine as ClassRoutineItem;
    const idx = list.findIndex(r => r.id === routine.id);
    if (idx !== -1) {
      list[idx] = savedItem;
    } else {
      list.unshift(savedItem);
    }
  } else {
    savedItem = {
      ...routine,
      id: `rtn_${Date.now()}`,
    };
    list.unshift(savedItem);
  }

  localStorage.setItem(STORAGE_KEY_CLASS_ROUTINE, JSON.stringify(list));
  notifyStoreUpdate();
  return savedItem;
};

export const deleteAdminClassRoutine = (id: string): boolean => {
  const list = getAdminClassRoutines();
  const filtered = list.filter(r => r.id !== id);
  if (filtered.length !== list.length) {
    localStorage.setItem(STORAGE_KEY_CLASS_ROUTINE, JSON.stringify(filtered));
    notifyStoreUpdate();
    return true;
  }
  return false;
};

// ----------------- TIME SLOTS STORE (University Timetable Periods) -----------------
export interface TimeSlotConfig {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
}

const STORAGE_KEY_TIME_SLOTS = 'dailycampus_admin_routine_time_slots_v1';

export const DEFAULT_TIME_SLOTS: TimeSlotConfig[] = [
  { id: 'slot_1', label: '8:00 am - 9:20 am', startTime: '8:00 am', endTime: '9:20 am', period: 'Morning' },
  { id: 'slot_2', label: '9:20 am - 10:40 am', startTime: '9:20 am', endTime: '10:40 am', period: 'Morning' },
  { id: 'slot_3', label: '10:40 am - 12:00 pm', startTime: '10:40 am', endTime: '12:00 pm', period: 'Morning' },
  { id: 'slot_4', label: '12:00 pm - 1:20 pm', startTime: '12:00 pm', endTime: '1:20 pm', period: 'Morning' },
  { id: 'slot_5', label: '1:20 pm - 2:40 pm', startTime: '1:20 pm', endTime: '2:40 pm', period: 'Afternoon' },
  { id: 'slot_6', label: '2:40 pm - 4:00 pm', startTime: '2:40 pm', endTime: '4:00 pm', period: 'Afternoon' },
  { id: 'slot_7', label: '6:00 pm - 7:30 pm', startTime: '6:00 pm', endTime: '7:30 pm', period: 'Evening' },
  { id: 'slot_8', label: '7:30 pm - 9:00 pm', startTime: '7:30 pm', endTime: '9:00 pm', period: 'Evening' },
];

export const getAdminTimeSlots = (): TimeSlotConfig[] => {
  if (typeof window === 'undefined') return DEFAULT_TIME_SLOTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TIME_SLOTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_TIME_SLOTS, JSON.stringify(DEFAULT_TIME_SLOTS));
      return DEFAULT_TIME_SLOTS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_TIME_SLOTS;
  }
};

export const updateAdminTimeSlot = (slotId: string, updated: Partial<TimeSlotConfig>): TimeSlotConfig[] => {
  const slots = getAdminTimeSlots();
  const idx = slots.findIndex(s => s.id === slotId);
  if (idx !== -1) {
    slots[idx] = { ...slots[idx], ...updated };
    localStorage.setItem(STORAGE_KEY_TIME_SLOTS, JSON.stringify(slots));

    // Propagate updated times to any class routine items assigned to this slot
    const routines = getAdminClassRoutines();
    let changed = false;
    routines.forEach(r => {
      if (r.slotId === slotId) {
        if (updated.startTime) r.startTime = updated.startTime;
        if (updated.endTime) r.endTime = updated.endTime;
        changed = true;
      }
    });
    if (changed) {
      localStorage.setItem(STORAGE_KEY_CLASS_ROUTINE, JSON.stringify(routines));
    }

    notifyStoreUpdate();
  }
  return slots;
};

// ----------------- EXAM ROUTINES STORE (Examination Model) -----------------
export interface ExamRoutineItem {
  id: string;
  courseCode: string;
  courseTitle: string;
  deptCode: string;
  institution?: string; // e.g. 'BU' (Bangladesh University)
  term?: string; // e.g. 'Fall 2026', 'Summer 2026'
  academicSystem?: 'Trimester' | 'Semester'; // Trimester vs Semester
  semesterOrTrimester?: string; // e.g. '1st Trimester', '4th Semester'
  batch: string; // e.g. '70', '71'
  section?: string;
  dayNumber?: string; // e.g. 'Day 05', 'Day 06', 'Day 07', 'Day 08', 'Day 09'
  examDate: string; // e.g. '2026-11-01' or '01.11.2026'
  dayOfWeek?: string; // Sunday, Monday, Tuesday, etc.
  programType?: string; // 'Day Program' | 'Evening Program'
  timeSlot: string; // e.g. '10:00 AM - 11:30 AM' or '02:30 PM - 04:00 PM'
  roomCode: string; // e.g. '1004, 1009, 1010' or 'B Hall Room-1'
  invigilator: string; // Chief / Primary Invigilator
  invigilatorCode?: string; // e.g. 'MN', 'AKP'
  coInvigilators?: string; // Assistant / Secondary Invigilators (highlighted in red)
  studentCount?: number; // Number of students sitting for this exam
  sessionType?: 'Midterm' | 'Final' | 'Special';
  status: 'Scheduled' | 'Completed';
}

const STORAGE_KEY_EXAM_ROUTINE = 'dailycampus_admin_exam_routine_v2';

export const INITIAL_EXAM_ROUTINES: ExamRoutineItem[] = [
  // =========================================================================
  // --- CSE, BU: MID TERM EXAM ROUTINE, FALL 2026 (Day 05 to Day 09) ---
  // =========================================================================

  // ----- DAY 05: 01.11.2026, Sunday -----
  // Morning Slot (10:00 AM - 11:30 AM)
  {
    id: 'exm_mid_d05_01',
    dayNumber: 'Day 05',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-3106',
    courseTitle: 'Software Engineering Lab',
    batch: '70',
    academicSystem: 'Trimester',
    semesterOrTrimester: '7th Trimester',
    section: 'A',
    examDate: '2026-11-01',
    dayOfWeek: 'Sunday',
    programType: 'Day Program',
    timeSlot: '10:00 AM - 11:30 AM',
    roomCode: '1004, 1009, 1010',
    invigilator: 'Mahmud Naeem',
    invigilatorCode: 'MN',
    studentCount: 30,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d05_02',
    dayNumber: 'Day 05',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-3203',
    courseTitle: 'Microprocessors & Microcontrollers',
    batch: '69',
    academicSystem: 'Trimester',
    semesterOrTrimester: '8th Trimester',
    section: 'A',
    examDate: '2026-11-01',
    dayOfWeek: 'Sunday',
    programType: 'Day Program',
    timeSlot: '10:00 AM - 11:30 AM',
    roomCode: '1004, 1009, 1010',
    invigilator: 'Akash Kumar Pal',
    invigilatorCode: 'AKP',
    studentCount: 30,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d05_03',
    dayNumber: 'Day 05',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-3301',
    courseTitle: 'Artificial Intelligence',
    batch: '68',
    academicSystem: 'Trimester',
    semesterOrTrimester: '9th Trimester',
    section: 'A',
    examDate: '2026-11-01',
    dayOfWeek: 'Sunday',
    programType: 'Day Program',
    timeSlot: '10:00 AM - 11:30 AM',
    roomCode: '1004, 1009, 1010',
    invigilator: 'Md. Mamun',
    invigilatorCode: 'MM',
    studentCount: 30,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },

  // Afternoon Slot (02:30 PM - 04:00 PM)
  {
    id: 'exm_mid_d05_04',
    dayNumber: 'Day 05',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-2301',
    courseTitle: 'Data Structures & Algorithms',
    batch: '71',
    academicSystem: 'Trimester',
    semesterOrTrimester: '6th Trimester',
    section: 'A',
    examDate: '2026-11-01',
    dayOfWeek: 'Sunday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Umme Salma',
    invigilatorCode: 'US',
    coInvigilators: 'Khandaker Tanha Tasnia',
    studentCount: 45,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d05_05',
    dayNumber: 'Day 05',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-2106',
    courseTitle: 'Object Oriented Programming Lab',
    batch: '73',
    academicSystem: 'Trimester',
    semesterOrTrimester: '4th Trimester',
    section: 'A',
    examDate: '2026-11-01',
    dayOfWeek: 'Sunday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Dr. Md. Zakaria Hossain',
    invigilatorCode: 'ZMH',
    coInvigilators: 'Rokeya Khatun',
    studentCount: 55,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d05_06',
    dayNumber: 'Day 05',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-1303',
    courseTitle: 'Discrete Mathematics',
    batch: '74',
    academicSystem: 'Trimester',
    semesterOrTrimester: '3rd Trimester',
    section: 'A',
    examDate: '2026-11-01',
    dayOfWeek: 'Sunday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Siam Sadiq Nayem',
    invigilatorCode: 'SSN',
    studentCount: 45,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d05_07',
    dayNumber: 'Day 05',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-1204',
    courseTitle: 'Structured Programming Lab',
    batch: '75',
    academicSystem: 'Trimester',
    semesterOrTrimester: '2nd Trimester',
    section: 'A',
    examDate: '2026-11-01',
    dayOfWeek: 'Sunday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-2',
    invigilator: 'Anisa Walida',
    invigilatorCode: 'AW',
    coInvigilators: 'Akash Kumar Pal',
    studentCount: 50,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d05_08',
    dayNumber: 'Day 05',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-1105',
    courseTitle: 'Introduction to Computer Systems',
    batch: '76',
    academicSystem: 'Trimester',
    semesterOrTrimester: '1st Trimester',
    section: 'A',
    examDate: '2026-11-01',
    dayOfWeek: 'Sunday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-2',
    invigilator: 'Sabina Mam',
    invigilatorCode: 'SM',
    coInvigilators: 'Misbahuddin Hasib',
    studentCount: 40,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },

  // ----- DAY 06: 02.11.2026, Monday -----
  // Afternoon Slot (02:30 PM - 04:00 PM)
  {
    id: 'exm_mid_d06_01',
    dayNumber: 'Day 06',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-2201',
    courseTitle: 'Design and Analysis of Algorithms',
    batch: '72',
    academicSystem: 'Trimester',
    semesterOrTrimester: '5th Trimester',
    section: 'A',
    examDate: '2026-11-02',
    dayOfWeek: 'Monday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Pabon shaha',
    invigilatorCode: 'PS',
    coInvigilators: 'Rokeya Khatun',
    studentCount: 50,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d06_02',
    dayNumber: 'Day 06',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-4303',
    courseTitle: 'Computer Graphics',
    batch: '66',
    academicSystem: 'Trimester',
    semesterOrTrimester: '11th Trimester',
    section: 'A',
    examDate: '2026-11-02',
    dayOfWeek: 'Monday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Antar Sarker',
    invigilatorCode: 'AS',
    studentCount: 30,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d06_03',
    dayNumber: 'Day 06',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-4304',
    courseTitle: 'Distributed Systems',
    batch: '65',
    academicSystem: 'Trimester',
    semesterOrTrimester: '12th Trimester',
    section: 'A',
    examDate: '2026-11-02',
    dayOfWeek: 'Monday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Md. Mamun',
    invigilatorCode: 'MM',
    coInvigilators: 'Anisa Walida',
    studentCount: 45,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d06_04',
    dayNumber: 'Day 06',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-4102',
    courseTitle: 'System Analysis & Design',
    batch: '67',
    academicSystem: 'Trimester',
    semesterOrTrimester: '10th Trimester',
    section: 'A',
    examDate: '2026-11-02',
    dayOfWeek: 'Monday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-2',
    invigilator: 'Md. Mesbauddin Hasib',
    invigilatorCode: 'MMH',
    coInvigilators: 'Umme Salma, Ibrahim Hosen Sojib',
    studentCount: 60,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },

  // ----- DAY 07: 03.11.2026, Tuesday -----
  // Morning Slot (10:00 AM - 11:30 AM)
  {
    id: 'exm_mid_d07_01',
    dayNumber: 'Day 07',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-3103',
    courseTitle: 'Database Management Systems',
    batch: '70',
    academicSystem: 'Trimester',
    semesterOrTrimester: '7th Trimester',
    section: 'A',
    examDate: '2026-11-03',
    dayOfWeek: 'Tuesday',
    programType: 'Day Program',
    timeSlot: '10:00 AM - 11:30 AM',
    roomCode: '1004, 1009, 1010',
    invigilator: 'Tanvir Ahmed',
    invigilatorCode: 'TA',
    studentCount: 30,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d07_02',
    dayNumber: 'Day 07',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-1305',
    courseTitle: 'Digital Logic Design',
    batch: '74',
    academicSystem: 'Trimester',
    semesterOrTrimester: '3rd Trimester',
    section: 'A',
    examDate: '2026-11-03',
    dayOfWeek: 'Tuesday',
    programType: 'Day Program',
    timeSlot: '10:00 AM - 11:30 AM',
    roomCode: '1004, 1009, 1010',
    invigilator: 'Pabon Shaha',
    invigilatorCode: 'PS',
    studentCount: 45,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d07_03',
    dayNumber: 'Day 07',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-3303',
    courseTitle: 'Computer Networks',
    batch: '68',
    academicSystem: 'Trimester',
    semesterOrTrimester: '9th Trimester',
    section: 'A',
    examDate: '2026-11-03',
    dayOfWeek: 'Tuesday',
    programType: 'Day Program',
    timeSlot: '10:00 AM - 11:30 AM',
    roomCode: '1004, 1009, 1010',
    invigilator: 'Mohammad Arifin Rahman Khan',
    invigilatorCode: 'MARK',
    studentCount: 30,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },

  // Afternoon Slot (02:30 PM - 04:00 PM)
  {
    id: 'exm_mid_d07_04',
    dayNumber: 'Day 07',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-2305',
    courseTitle: 'Theory of Computation',
    batch: '71',
    academicSystem: 'Trimester',
    semesterOrTrimester: '6th Trimester',
    section: 'A',
    examDate: '2026-11-03',
    dayOfWeek: 'Tuesday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Tanveer Hasan',
    invigilatorCode: 'TH',
    coInvigilators: 'Khandaker Tanha Tasnia',
    studentCount: 45,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d07_05',
    dayNumber: 'Day 07',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-2105',
    courseTitle: 'Numerical Methods',
    batch: '73',
    academicSystem: 'Trimester',
    semesterOrTrimester: '4th Trimester',
    section: 'A',
    examDate: '2026-11-03',
    dayOfWeek: 'Tuesday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Akash Kumar Pal',
    invigilatorCode: 'AKP',
    coInvigilators: 'Md. Mamun',
    studentCount: 55,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d07_06',
    dayNumber: 'Day 07',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-3206',
    courseTitle: 'Operating Systems Lab',
    batch: '69',
    academicSystem: 'Trimester',
    semesterOrTrimester: '8th Trimester',
    section: 'A',
    examDate: '2026-11-03',
    dayOfWeek: 'Tuesday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Md. Rifat Uz Zaman',
    invigilatorCode: 'MRZ',
    coInvigilators: 'Anisa Walida',
    studentCount: 30,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d07_07',
    dayNumber: 'Day 07',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-1206',
    courseTitle: 'Data Structures Lab',
    batch: '75',
    academicSystem: 'Trimester',
    semesterOrTrimester: '2nd Trimester',
    section: 'A',
    examDate: '2026-11-03',
    dayOfWeek: 'Tuesday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-2',
    invigilator: 'Devdas Sir',
    invigilatorCode: 'DS',
    coInvigilators: 'Ibrahim Hosen Sojib',
    studentCount: 50,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d07_08',
    dayNumber: 'Day 07',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-1102',
    courseTitle: 'Physics for Computer Science',
    batch: '76',
    academicSystem: 'Trimester',
    semesterOrTrimester: '1st Trimester',
    section: 'A',
    examDate: '2026-11-03',
    dayOfWeek: 'Tuesday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-2',
    invigilator: 'Antar Sarker',
    invigilatorCode: 'AS',
    coInvigilators: 'Misbahuddin Hasib',
    studentCount: 40,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },

  // ----- DAY 08: 04.11.2026, Wednesday -----
  // Afternoon Slot (02:30 PM - 04:00 PM)
  {
    id: 'exm_mid_d08_01',
    dayNumber: 'Day 08',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-2203',
    courseTitle: 'Object Oriented Programming',
    batch: '72',
    academicSystem: 'Trimester',
    semesterOrTrimester: '5th Trimester',
    section: 'A',
    examDate: '2026-11-04',
    dayOfWeek: 'Wednesday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Ibrahim Hosen Sojib',
    invigilatorCode: 'IHS',
    coInvigilators: 'Rokeya Khatun',
    studentCount: 50,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d08_02',
    dayNumber: 'Day 08',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-4302',
    courseTitle: 'Compiler Design',
    batch: '66',
    academicSystem: 'Trimester',
    semesterOrTrimester: '11th Trimester',
    section: 'A',
    examDate: '2026-11-04',
    dayOfWeek: 'Wednesday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Tanvir Ahmed Fahim',
    invigilatorCode: 'TAF',
    studentCount: 30,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d08_03',
    dayNumber: 'Day 08',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-4105',
    courseTitle: 'Network Security & Cryptography',
    batch: '67',
    academicSystem: 'Trimester',
    semesterOrTrimester: '10th Trimester',
    section: 'A',
    examDate: '2026-11-04',
    dayOfWeek: 'Wednesday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Mohammad Arifin Rahman Khan',
    invigilatorCode: 'MARK',
    coInvigilators: 'Md. Mamun',
    studentCount: 45,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },

  // ----- DAY 09: 05.11.2026, Thursday -----
  // Morning Slot (10:00 AM - 11:30 AM)
  {
    id: 'exm_mid_d09_01',
    dayNumber: 'Day 09',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-3105',
    courseTitle: 'Operating Systems',
    batch: '70',
    academicSystem: 'Trimester',
    semesterOrTrimester: '7th Trimester',
    section: 'A',
    examDate: '2026-11-05',
    dayOfWeek: 'Thursday',
    programType: 'Day Program',
    timeSlot: '10:00 AM - 11:30 AM',
    roomCode: '1004, 1009, 1010',
    invigilator: 'Shaikh Imran Akand',
    invigilatorCode: 'SIA',
    studentCount: 30,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d09_02',
    dayNumber: 'Day 09',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-3201',
    courseTitle: 'Computer Architecture',
    batch: '69',
    academicSystem: 'Trimester',
    semesterOrTrimester: '8th Trimester',
    section: 'A',
    examDate: '2026-11-05',
    dayOfWeek: 'Thursday',
    programType: 'Day Program',
    timeSlot: '10:00 AM - 11:30 AM',
    roomCode: '1004, 1009, 1010',
    invigilator: 'Tanvir Ahmed Fahim',
    invigilatorCode: 'TAF',
    studentCount: 30,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d09_03',
    dayNumber: 'Day 09',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-3305',
    courseTitle: 'Machine Learning',
    batch: '68',
    academicSystem: 'Trimester',
    semesterOrTrimester: '9th Trimester',
    section: 'A',
    examDate: '2026-11-05',
    dayOfWeek: 'Thursday',
    programType: 'Day Program',
    timeSlot: '10:00 AM - 11:30 AM',
    roomCode: '1004, 1009, 1010',
    invigilator: 'Antar Sarker',
    invigilatorCode: 'AS',
    studentCount: 30,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },

  // Afternoon Slot (02:30 PM - 04:00 PM)
  {
    id: 'exm_mid_d09_04',
    dayNumber: 'Day 09',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-2302',
    courseTitle: 'Database Systems Lab',
    batch: '71',
    academicSystem: 'Trimester',
    semesterOrTrimester: '6th Trimester',
    section: 'A',
    examDate: '2026-11-05',
    dayOfWeek: 'Thursday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Mohammad Arifin Rahman Khan',
    invigilatorCode: 'MARK',
    coInvigilators: 'Khandaker Tanha Tasnia',
    studentCount: 45,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d09_05',
    dayNumber: 'Day 09',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-2103',
    courseTitle: 'Data Communication',
    batch: '73',
    academicSystem: 'Trimester',
    semesterOrTrimester: '4th Trimester',
    section: 'A',
    examDate: '2026-11-05',
    dayOfWeek: 'Thursday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Misbahuddin Hasib',
    invigilatorCode: 'MH',
    coInvigilators: 'Pabon shaha',
    studentCount: 55,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d09_06',
    dayNumber: 'Day 09',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-1301',
    courseTitle: 'Electrical Circuits & Devices',
    batch: '74',
    academicSystem: 'Trimester',
    semesterOrTrimester: '3rd Trimester',
    section: 'A',
    examDate: '2026-11-05',
    dayOfWeek: 'Thursday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Mahmud Naeem',
    invigilatorCode: 'MN',
    coInvigilators: 'Anisa Walida',
    studentCount: 45,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d09_07',
    dayNumber: 'Day 09',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-1203',
    courseTitle: 'Structured Programming Language',
    batch: '75',
    academicSystem: 'Trimester',
    semesterOrTrimester: '2nd Trimester',
    section: 'A',
    examDate: '2026-11-05',
    dayOfWeek: 'Thursday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-2',
    invigilator: 'Md. Nazrul Islam',
    invigilatorCode: 'MNI',
    coInvigilators: 'Ibrahim Hosen Sojib',
    studentCount: 50,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_mid_d09_08',
    dayNumber: 'Day 09',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-1101',
    courseTitle: 'Computer Fundamentals',
    batch: '76',
    academicSystem: 'Trimester',
    semesterOrTrimester: '1st Trimester',
    section: 'A',
    examDate: '2026-11-05',
    dayOfWeek: 'Thursday',
    programType: 'Day Program',
    timeSlot: '02:30 PM - 04:00 PM',
    roomCode: 'B Hall Room-2',
    invigilator: 'Akash Kumar Pal',
    invigilatorCode: 'AKP',
    coInvigilators: 'Md. Mamun',
    studentCount: 40,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },

  // =========================================================================
  // --- CSE, BU: SEMESTER FINAL EXAM ROUTINE, FALL 2026 ---
  // =========================================================================
  {
    id: 'exm_fin_d01_01',
    dayNumber: 'Day 01',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-4101',
    courseTitle: 'Software Engineering & Lifecycle',
    batch: '70',
    academicSystem: 'Semester',
    semesterOrTrimester: '7th Semester',
    section: 'A',
    examDate: '2026-12-06',
    dayOfWeek: 'Sunday',
    programType: 'Day Program',
    timeSlot: '10:00 AM - 01:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Mahmud Naeem',
    invigilatorCode: 'MN',
    coInvigilators: 'Umme Salma',
    studentCount: 45,
    sessionType: 'Final',
    status: 'Scheduled',
  },
  {
    id: 'exm_fin_d01_02',
    dayNumber: 'Day 01',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-3201',
    courseTitle: 'Computer Architecture & Organization',
    batch: '69',
    academicSystem: 'Semester',
    semesterOrTrimester: '6th Semester',
    section: 'A',
    examDate: '2026-12-06',
    dayOfWeek: 'Sunday',
    programType: 'Day Program',
    timeSlot: '10:00 AM - 01:00 PM',
    roomCode: 'B Hall Room-2',
    invigilator: 'Tanvir Ahmed Fahim',
    invigilatorCode: 'TAF',
    coInvigilators: 'Akash Kumar Pal',
    studentCount: 40,
    sessionType: 'Final',
    status: 'Scheduled',
  },
  {
    id: 'exm_fin_d02_01',
    dayNumber: 'Day 02',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-2201',
    courseTitle: 'Algorithms Analysis & Complexity',
    batch: '72',
    academicSystem: 'Semester',
    semesterOrTrimester: '4th Semester',
    section: 'A',
    examDate: '2026-12-08',
    dayOfWeek: 'Tuesday',
    programType: 'Day Program',
    timeSlot: '02:00 PM - 05:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Pabon shaha',
    invigilatorCode: 'PS',
    coInvigilators: 'Dr. Md. Zakaria Hossain',
    studentCount: 50,
    sessionType: 'Final',
    status: 'Scheduled',
  },
  {
    id: 'exm_fin_d02_02',
    dayNumber: 'Day 02',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-1101',
    courseTitle: 'Structured Programming Language',
    batch: '76',
    academicSystem: 'Semester',
    semesterOrTrimester: '1st Semester',
    section: 'A',
    examDate: '2026-12-08',
    dayOfWeek: 'Tuesday',
    programType: 'Day Program',
    timeSlot: '02:00 PM - 05:00 PM',
    roomCode: 'B Hall Room-2',
    invigilator: 'Anisa Walida',
    invigilatorCode: 'AW',
    coInvigilators: 'Ibrahim Hosen Sojib',
    studentCount: 60,
    sessionType: 'Final',
    status: 'Scheduled',
  },
  {
    id: 'exm_fin_d03_01',
    dayNumber: 'Day 03',
    institution: 'BU',
    term: 'Fall 2026',
    deptCode: 'CSE',
    courseCode: 'CSE-3103',
    courseTitle: 'Database Management Systems',
    batch: '71',
    academicSystem: 'Semester',
    semesterOrTrimester: '5th Semester',
    section: 'A',
    examDate: '2026-12-10',
    dayOfWeek: 'Thursday',
    programType: 'Day Program',
    timeSlot: '10:00 AM - 01:00 PM',
    roomCode: 'B Hall Room-1',
    invigilator: 'Mohammad Arifin Rahman Khan',
    invigilatorCode: 'MARK',
    coInvigilators: 'Khandaker Tanha Tasnia',
    studentCount: 55,
    sessionType: 'Final',
    status: 'Scheduled',
  },

  // --- Other Departments Demo Items ---
  {
    id: 'exm_eee_01',
    dayNumber: 'Day 01',
    courseCode: 'EEE-211',
    courseTitle: 'Analog Electronics & Circuits',
    deptCode: 'EEE',
    batch: '52',
    section: 'A',
    examDate: '2026-11-20',
    dayOfWeek: 'Friday',
    timeSlot: '02:00 PM - 05:00 PM',
    roomCode: '204',
    invigilator: 'Dr. Ashikur Rahman',
    invigilatorCode: 'ARK',
    studentCount: 40,
    sessionType: 'Midterm',
    status: 'Scheduled',
  },
  {
    id: 'exm_bba_01',
    dayNumber: 'Day 02',
    courseCode: 'BUS-101',
    courseTitle: 'Principles of Management',
    deptCode: 'BBA',
    batch: '48',
    section: 'A',
    examDate: '2026-11-22',
    dayOfWeek: 'Sunday',
    timeSlot: '10:00 AM - 01:00 PM',
    roomCode: '101-BUS',
    invigilator: 'Dr. Farhana Sultana',
    invigilatorCode: 'FS',
    studentCount: 65,
    sessionType: 'Final',
    status: 'Scheduled',
  },
  {
    id: 'exm_pha_01',
    dayNumber: 'Day 03',
    courseCode: 'PHA-4113',
    courseTitle: 'Medicinal Chemistry II',
    deptCode: 'PHARMACY',
    batch: '42',
    section: 'A',
    examDate: '2026-11-23',
    dayOfWeek: 'Monday',
    timeSlot: '10:00 AM - 01:00 PM',
    roomCode: '1006',
    invigilator: 'Farhana Ahmed',
    invigilatorCode: 'FA',
    studentCount: 35,
    sessionType: 'Final',
    status: 'Scheduled',
  },
  {
    id: 'exm_law_01',
    dayNumber: 'Day 04',
    courseCode: 'LAW-2201',
    courseTitle: 'Constitutional Law of Bangladesh',
    deptCode: 'LAW',
    batch: '55',
    section: 'A',
    examDate: '2026-11-24',
    dayOfWeek: 'Tuesday',
    timeSlot: '10:00 AM - 01:00 PM',
    roomCode: '201',
    invigilator: 'Dr. Ashiqur S.',
    invigilatorCode: 'AS',
    studentCount: 42,
    sessionType: 'Final',
    status: 'Scheduled',
  },
];

export const getAdminExamRoutines = (): ExamRoutineItem[] => {
  if (typeof window === 'undefined') return INITIAL_EXAM_ROUTINES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EXAM_ROUTINE);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_EXAM_ROUTINE, JSON.stringify(INITIAL_EXAM_ROUTINES));
      return INITIAL_EXAM_ROUTINES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length < 5) {
      localStorage.setItem(STORAGE_KEY_EXAM_ROUTINE, JSON.stringify(INITIAL_EXAM_ROUTINES));
      return INITIAL_EXAM_ROUTINES;
    }
    // Auto-merge new seed items into localStorage
    const existingIds = new Set(parsed.map((e: ExamRoutineItem) => e.id));
    let hasNew = false;
    INITIAL_EXAM_ROUTINES.forEach(seed => {
      if (!existingIds.has(seed.id)) {
        parsed.push(seed);
        hasNew = true;
      }
    });
    if (hasNew) {
      localStorage.setItem(STORAGE_KEY_EXAM_ROUTINE, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return INITIAL_EXAM_ROUTINES;
  }
};

export const resetAdminExamRoutinesToDefault = (): ExamRoutineItem[] => {
  localStorage.setItem(STORAGE_KEY_EXAM_ROUTINE, JSON.stringify(INITIAL_EXAM_ROUTINES));
  notifyStoreUpdate();
  return INITIAL_EXAM_ROUTINES;
};

export const saveAdminExamRoutine = (exam: Omit<ExamRoutineItem, 'id'> & { id?: string }): ExamRoutineItem => {
  const list = getAdminExamRoutines();
  let savedItem: ExamRoutineItem;

  if (exam.id) {
    savedItem = exam as ExamRoutineItem;
    const idx = list.findIndex(e => e.id === exam.id);
    if (idx !== -1) {
      list[idx] = savedItem;
    } else {
      list.unshift(savedItem);
    }
  } else {
    savedItem = {
      ...exam,
      id: `exm_${Date.now()}`,
    };
    list.unshift(savedItem);
  }

  localStorage.setItem(STORAGE_KEY_EXAM_ROUTINE, JSON.stringify(list));
  notifyStoreUpdate();
  return savedItem;
};

export const deleteAdminExamRoutine = (id: string): boolean => {
  const list = getAdminExamRoutines();
  const filtered = list.filter(e => e.id !== id);
  if (filtered.length !== list.length) {
    localStorage.setItem(STORAGE_KEY_EXAM_ROUTINE, JSON.stringify(filtered));
    notifyStoreUpdate();
    return true;
  }
  return false;
};

// ----------------- DEPARTMENT BATCHES STORE (Dept Model) -----------------
export interface BatchItem {
  id: string;
  deptCode: string;
  batchNumber: string;
  admissionSession: string;
  currentSemester: string;
  sections: string[];
  studentCount: number;
  status: 'Active' | 'Graduated';
}

const STORAGE_KEY_BATCHES = 'dailycampus_dept_batches_v1';

export const INITIAL_BATCHES: BatchItem[] = [
  {
    id: 'btc_56',
    deptCode: 'CSE',
    batchNumber: '56',
    admissionSession: 'Fall 2023',
    currentSemester: '6th Semester',
    sections: ['A', 'B'],
    studentCount: 85,
    status: 'Active',
  },
  {
    id: 'btc_57',
    deptCode: 'CSE',
    batchNumber: '57',
    admissionSession: 'Spring 2024',
    currentSemester: '5th Semester',
    sections: ['A', 'B'],
    studentCount: 92,
    status: 'Active',
  },
  {
    id: 'btc_58',
    deptCode: 'CSE',
    batchNumber: '58',
    admissionSession: 'Fall 2024',
    currentSemester: '4th Semester',
    sections: ['A'],
    studentCount: 65,
    status: 'Active',
  },
  {
    id: 'btc_52_eee',
    deptCode: 'EEE',
    batchNumber: '52',
    admissionSession: 'Spring 2023',
    currentSemester: '7th Semester',
    sections: ['A'],
    studentCount: 60,
    status: 'Active',
  },
  {
    id: 'btc_48_bba',
    deptCode: 'BBA',
    batchNumber: '48',
    admissionSession: 'Fall 2022',
    currentSemester: '8th Semester',
    sections: ['A'],
    studentCount: 75,
    status: 'Active',
  },
];

export const getDepartmentBatches = (deptCode?: string): BatchItem[] => {
  let list = INITIAL_BATCHES;
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_BATCHES);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY_BATCHES, JSON.stringify(INITIAL_BATCHES));
      } else {
        list = JSON.parse(raw);
      }
    } catch {
      list = INITIAL_BATCHES;
    }
  }
  if (deptCode && deptCode !== 'ALL') {
    return list.filter(b => b.deptCode.toLowerCase() === deptCode.toLowerCase());
  }
  return list;
};

export const saveDepartmentBatch = (batch: Omit<BatchItem, 'id'> & { id?: string }): BatchItem => {
  const list = getDepartmentBatches();
  let savedItem: BatchItem;

  if (batch.id) {
    savedItem = batch as BatchItem;
    const idx = list.findIndex(b => b.id === batch.id);
    if (idx !== -1) {
      list[idx] = savedItem;
    } else {
      list.unshift(savedItem);
    }
  } else {
    savedItem = {
      ...batch,
      id: `btc_${Date.now()}`,
    };
    list.unshift(savedItem);
  }

  localStorage.setItem(STORAGE_KEY_BATCHES, JSON.stringify(list));
  notifyStoreUpdate();
  return savedItem;
};

export const deleteDepartmentBatch = (id: string): boolean => {
  const list = getDepartmentBatches();
  const filtered = list.filter(b => b.id !== id);
  if (filtered.length !== list.length) {
    localStorage.setItem(STORAGE_KEY_BATCHES, JSON.stringify(filtered));
    notifyStoreUpdate();
    return true;
  }
  return false;
};

// ----------------- COURSE REGISTRATIONS STORE (Dept Model) -----------------
export interface CourseRegistrationItem {
  id: string;
  deptCode: string;
  studentId: string;
  studentName: string;
  batch: string;
  section: string;
  courseCode: string;
  courseTitle: string;
  registrationType: 'Regular' | 'Retake' | 'Recourse' | 'Improvement';
  status: 'Approved' | 'Pending';
}

const STORAGE_KEY_COURSE_REG = 'dailycampus_dept_course_reg_v1';

export const INITIAL_COURSE_REGISTRATIONS: CourseRegistrationItem[] = [];

export const getDepartmentCourseRegistrations = (deptCode?: string): CourseRegistrationItem[] => {
  let list: CourseRegistrationItem[] = [];
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_COURSE_REG);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // Filter out legacy dummy entries
          list = parsed.filter(
            (r) => !['reg_01', 'reg_02', 'reg_03', 'reg_04'].includes(r.id)
          );
          if (list.length !== parsed.length) {
            localStorage.setItem(STORAGE_KEY_COURSE_REG, JSON.stringify(list));
          }
        }
      }
    } catch {
      list = [];
    }
  }
  if (deptCode && deptCode !== 'ALL') {
    return list.filter(r => r.deptCode.toLowerCase() === deptCode.toLowerCase());
  }
  return list;
};

export const saveDepartmentCourseRegistration = (reg: Omit<CourseRegistrationItem, 'id'> & { id?: string }): CourseRegistrationItem => {
  const list = getDepartmentCourseRegistrations();
  let savedItem: CourseRegistrationItem;

  if (reg.id) {
    savedItem = reg as CourseRegistrationItem;
    const idx = list.findIndex(r => r.id === reg.id);
    if (idx !== -1) {
      list[idx] = savedItem;
    } else {
      list.unshift(savedItem);
    }
  } else {
    savedItem = {
      ...reg,
      id: `reg_${Date.now()}`,
    };
    list.unshift(savedItem);
  }

  localStorage.setItem(STORAGE_KEY_COURSE_REG, JSON.stringify(list));
  notifyStoreUpdate();
  return savedItem;
};

export const deleteDepartmentCourseRegistration = (id: string): boolean => {
  const list = getDepartmentCourseRegistrations();
  const filtered = list.filter(r => r.id !== id);
  if (filtered.length !== list.length) {
    localStorage.setItem(STORAGE_KEY_COURSE_REG, JSON.stringify(filtered));
    notifyStoreUpdate();
    return true;
  }
  return false;
};

// ----------------- DEPARTMENT COURSE ASSIGNMENT STORE (Offering & Faculty Mapping) -----------------
export interface DepartmentCourseAssignment {
  id: string;
  deptCode: string;
  batchNumber: string;
  section: string;
  semesterNumber: number; // 1 to 8
  academicYear: string;
  courseCode: string;
  courseTitle: string;
  credits: number;
  type: 'Theory' | 'Lab' | 'Project';
  teacherId?: string;
  teacherName?: string;
  teacherCode?: string;
  teacherDesignation?: string;
  teacherDept?: string;
  status: 'Offered' | 'Draft' | 'Approved';
  enrolledCount: number;
  assignedAt?: string;
}

const STORAGE_KEY_COURSE_ASSIGNMENTS = 'dailycampus_dept_course_assignments_v1';

export const INITIAL_COURSE_ASSIGNMENTS: DepartmentCourseAssignment[] = [];

export const getDepartmentCourseAssignments = (deptCode?: string): DepartmentCourseAssignment[] => {
  let list: DepartmentCourseAssignment[] = [];
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_COURSE_ASSIGNMENTS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // Filter out legacy dummy entries (asg_cse_56_*, asg_cse_57_*)
          list = parsed.filter(
            (a) => !a.id?.startsWith('asg_cse_56_') && !a.id?.startsWith('asg_cse_57_')
          );
          if (list.length !== parsed.length) {
            localStorage.setItem(STORAGE_KEY_COURSE_ASSIGNMENTS, JSON.stringify(list));
          }
        }
      }
    } catch {
      list = [];
    }
  }
  if (deptCode && deptCode !== 'ALL') {
    return list.filter(a => a.deptCode.toLowerCase() === deptCode.toLowerCase());
  }
  return list;
};

export const autoEnrollStudentsForBatchCourse = (
  deptCode: string,
  batchNumber: string,
  section: string,
  courseCode: string,
  courseTitle: string
): number => {
  const allStudents = getAdminStudents();
  const matchingStudents = allStudents.filter(
    s =>
      s.deptCode.toLowerCase() === deptCode.toLowerCase() &&
      s.batch === batchNumber &&
      (!s.section || s.section.toUpperCase() === section.toUpperCase())
  );

  const existingRegistrations = getDepartmentCourseRegistrations();
  let enrolledCount = 0;

  if (matchingStudents.length > 0) {
    matchingStudents.forEach(st => {
      const alreadyRegistered = existingRegistrations.some(
        r =>
          r.studentId === st.studentId &&
          r.courseCode.toUpperCase() === courseCode.toUpperCase()
      );
      if (!alreadyRegistered) {
        existingRegistrations.push({
          id: `reg_${st.studentId}_${courseCode}_${Date.now()}`,
          deptCode: deptCode.toUpperCase(),
          studentId: st.studentId,
          studentName: st.name,
          batch: batchNumber,
          section: section.toUpperCase(),
          courseCode: courseCode.toUpperCase(),
          courseTitle: courseTitle,
          registrationType: 'Regular',
          status: 'Approved',
        });
        enrolledCount++;
      }
    });
  } else {
    // If no individual student records in roster yet, auto-create a sample enrollment for this batch
    const demoId = `2024${deptCode.toLowerCase() === 'cse' ? '01' : '02'}${batchNumber}001`;
    const alreadyRegistered = existingRegistrations.some(
      r => r.studentId === demoId && r.courseCode.toUpperCase() === courseCode.toUpperCase()
    );
    if (!alreadyRegistered) {
      existingRegistrations.push({
        id: `reg_${demoId}_${courseCode}_${Date.now()}`,
        deptCode: deptCode.toUpperCase(),
        studentId: demoId,
        studentName: `Batch ${batchNumber} Enrolled Student`,
        batch: batchNumber,
        section: section.toUpperCase(),
        courseCode: courseCode.toUpperCase(),
        courseTitle: courseTitle,
        registrationType: 'Regular',
        status: 'Approved',
      });
      enrolledCount++;
    }
  }

  if (enrolledCount > 0 && typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_COURSE_REG, JSON.stringify(existingRegistrations));
  }

  return enrolledCount;
};

export const saveDepartmentCourseAssignment = (
  assignment: Omit<DepartmentCourseAssignment, 'id'> & { id?: string }
): DepartmentCourseAssignment => {
  const list = getDepartmentCourseAssignments();
  let savedItem: DepartmentCourseAssignment;

  if (assignment.id) {
    savedItem = assignment as DepartmentCourseAssignment;
    const idx = list.findIndex(a => a.id === assignment.id);
    if (idx !== -1) {
      list[idx] = savedItem;
    } else {
      list.unshift(savedItem);
    }
  } else {
    // Check if duplicate course for same batch and section already exists, update if so
    const existingIdx = list.findIndex(
      a =>
        a.deptCode.toUpperCase() === assignment.deptCode.toUpperCase() &&
        a.batchNumber === assignment.batchNumber &&
        a.section.toUpperCase() === assignment.section.toUpperCase() &&
        a.courseCode.toUpperCase() === assignment.courseCode.toUpperCase()
    );

    if (existingIdx !== -1) {
      savedItem = {
        ...list[existingIdx],
        ...assignment,
        id: list[existingIdx].id,
      };
      list[existingIdx] = savedItem;
    } else {
      savedItem = {
        ...assignment,
        id: `asg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
      list.unshift(savedItem);
    }
  }

  // Auto-enroll students for this course
  autoEnrollStudentsForBatchCourse(
    savedItem.deptCode,
    savedItem.batchNumber,
    savedItem.section,
    savedItem.courseCode,
    savedItem.courseTitle
  );

  localStorage.setItem(STORAGE_KEY_COURSE_ASSIGNMENTS, JSON.stringify(list));
  notifyStoreUpdate();
  return savedItem;
};

export const saveBulkDepartmentCourseAssignments = (
  assignments: Array<Omit<DepartmentCourseAssignment, 'id'> & { id?: string }>
): DepartmentCourseAssignment[] => {
  const list = getDepartmentCourseAssignments();
  const savedItems: DepartmentCourseAssignment[] = [];

  assignments.forEach(asg => {
    let savedItem: DepartmentCourseAssignment;
    const existingIdx = list.findIndex(
      a =>
        a.deptCode.toUpperCase() === asg.deptCode.toUpperCase() &&
        a.batchNumber === asg.batchNumber &&
        a.section.toUpperCase() === asg.section.toUpperCase() &&
        a.courseCode.toUpperCase() === asg.courseCode.toUpperCase()
    );

    if (existingIdx !== -1) {
      savedItem = {
        ...list[existingIdx],
        ...asg,
        id: list[existingIdx].id,
      };
      list[existingIdx] = savedItem;
    } else {
      savedItem = {
        ...asg,
        id: asg.id || `asg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
      list.unshift(savedItem);
    }
    savedItems.push(savedItem);

    // Auto-enroll
    autoEnrollStudentsForBatchCourse(
      savedItem.deptCode,
      savedItem.batchNumber,
      savedItem.section,
      savedItem.courseCode,
      savedItem.courseTitle
    );
  });

  localStorage.setItem(STORAGE_KEY_COURSE_ASSIGNMENTS, JSON.stringify(list));
  notifyStoreUpdate();
  return savedItems;
};

export const deleteDepartmentCourseAssignment = (id: string): boolean => {
  const list = getDepartmentCourseAssignments();
  const filtered = list.filter(a => a.id !== id);
  if (filtered.length !== list.length) {
    localStorage.setItem(STORAGE_KEY_COURSE_ASSIGNMENTS, JSON.stringify(filtered));
    notifyStoreUpdate();
    return true;
  }
  return false;
};

export const deleteCourseAssignmentByCode = (
  deptCode: string,
  batchNumber: string,
  section: string,
  courseCode: string
): boolean => {
  const list = getDepartmentCourseAssignments();
  const filtered = list.filter(
    a =>
      !(
        a.deptCode.toUpperCase() === deptCode.toUpperCase() &&
        a.batchNumber === batchNumber &&
        a.section.toUpperCase() === section.toUpperCase() &&
        a.courseCode.toUpperCase() === courseCode.toUpperCase()
      )
  );
  if (filtered.length !== list.length) {
    localStorage.setItem(STORAGE_KEY_COURSE_ASSIGNMENTS, JSON.stringify(filtered));
    try {
      const regs = getDepartmentCourseRegistrations();
      const filteredRegs = regs.filter(
        r =>
          !(
            r.deptCode.toUpperCase() === deptCode.toUpperCase() &&
            r.batch === batchNumber &&
            (!r.section || r.section.toUpperCase() === section.toUpperCase()) &&
            r.courseCode.toUpperCase() === courseCode.toUpperCase()
          )
      );
      if (filteredRegs.length !== regs.length) {
        localStorage.setItem(STORAGE_KEY_COURSE_REG, JSON.stringify(filteredRegs));
      }
    } catch {
      // ignore
    }

    // Purge related attendance and assessment records from localStorage
    if (typeof window !== 'undefined') {
      try {
        const cleanCode = courseCode.replace(/[\s-]+/g, '').toUpperCase();
        const cleanBatch = batchNumber.replace(/\D/g, '');
        const cleanSec = section.trim().toUpperCase();
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (k && (k.startsWith('dailycampus_real_records_') || k.startsWith('dailycampus_real_dates_'))) {
            const kUpper = k.replace(/[\s-]+/g, '').toUpperCase();
            if (kUpper.includes(cleanCode) && kUpper.includes(`B${cleanBatch}`) && kUpper.includes(`SEC${cleanSec}`)) {
              localStorage.removeItem(k);
            }
          }
        }
      } catch {}
    }

    notifyStoreUpdate();
    return true;
  }
  return false;
};

export const deleteAllDepartmentCourseAssignments = (deptCode?: string): void => {
  if (typeof window !== 'undefined') {
    try {
      if (!deptCode || deptCode === 'ALL') {
        localStorage.setItem(STORAGE_KEY_COURSE_ASSIGNMENTS, JSON.stringify([]));
        localStorage.setItem(STORAGE_KEY_COURSE_REG, JSON.stringify([]));
        // Purge all attendance and marks records across all courses
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (
            k &&
            (k.startsWith('dailycampus_real_records_') ||
              k.startsWith('dailycampus_real_dates_') ||
              k.startsWith('dailycampus_teacher_attendance_'))
          ) {
            localStorage.removeItem(k);
          }
        }
      } else {
        const assignments = getDepartmentCourseAssignments().filter(
          a => a.deptCode.toUpperCase() !== deptCode.toUpperCase()
        );
        const regs = getDepartmentCourseRegistrations().filter(
          r => r.deptCode.toUpperCase() !== deptCode.toUpperCase()
        );
        localStorage.setItem(STORAGE_KEY_COURSE_ASSIGNMENTS, JSON.stringify(assignments));
        localStorage.setItem(STORAGE_KEY_COURSE_REG, JSON.stringify(regs));
        // Purge department attendance and marks records
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (
            k &&
            (k.startsWith('dailycampus_real_records_') ||
              k.startsWith('dailycampus_real_dates_'))
          ) {
            if (k.toUpperCase().includes(`_${deptCode.toUpperCase()}_`)) {
              localStorage.removeItem(k);
            }
          }
        }
      }
    } catch {}
  }
  notifyStoreUpdate();
};

// ----------------- DEPARTMENT CURRICULUM STORE (Dept Model) -----------------
export type CurriculumYear =
  | '1st Year'
  | '2nd Year'
  | '3rd Year'
  | '4th Year'
  | '5th Year'
  | '6th Year';

export interface DepartmentCurriculumCourse {
  id: string;
  deptCode: string;
  year?: CurriculumYear;
  termCode?: string; // '1.1' | '1.2' | '1.3' | '2.1' | '2.2' | '2.3' | ...
  semesterNumber: number; // 1 to 18
  semesterName: string;
  courseCode: string;
  courseTitle: string;
  credits: number;
  type: 'Theory' | 'Lab' | 'Project';
  prerequisites?: string[];
  syllabusOverview?: string;
}

const STORAGE_KEY_CURRICULUM = 'dailycampus_dept_curriculum_v3';

export const INITIAL_CURRICULUM_COURSES: DepartmentCurriculumCourse[] = [
  // ==================== COMPUTER SCIENCE & ENGINEERING (CSE) ====================
  // Year 1 • Term 1.1
  {
    id: 'cur_cse_101',
    deptCode: 'CSE',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'CSE-101',
    courseTitle: 'Structured Programming Language',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Variables, loops, functions, pointers, arrays, memory allocation in C.',
  },
  {
    id: 'cur_cse_102',
    deptCode: 'CSE',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'CSE-102',
    courseTitle: 'Structured Programming Lab',
    credits: 1.5,
    type: 'Lab',
    syllabusOverview: 'Hands-on programming assignments, debugging, and terminal based projects.',
  },
  {
    id: 'cur_cse_103',
    deptCode: 'CSE',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'CSE-103',
    courseTitle: 'Discrete Mathematics',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Set theory, logic, proofs, graph theory, combinatorics, recurrence relations.',
  },
  {
    id: 'cur_cse_104',
    deptCode: 'CSE',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'CSE-104',
    courseTitle: 'Introduction to Computer Systems & IT',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Computer architecture basics, software systems, number representations, networking concepts.',
  },

  // Year 1 • Term 1.2
  {
    id: 'cur_cse_121',
    deptCode: 'CSE',
    year: '1st Year',
    termCode: '1.2',
    semesterNumber: 2,
    semesterName: '1st Year • Term 1.2',
    courseCode: 'CSE-121',
    courseTitle: 'Object Oriented Programming',
    credits: 3.0,
    type: 'Theory',
    prerequisites: ['CSE-101'],
    syllabusOverview: 'Classes, inheritance, polymorphism, encapsulation, exception handling in Java/C++.',
  },
  {
    id: 'cur_cse_122',
    deptCode: 'CSE',
    year: '1st Year',
    termCode: '1.2',
    semesterNumber: 2,
    semesterName: '1st Year • Term 1.2',
    courseCode: 'CSE-122',
    courseTitle: 'Object Oriented Programming Lab',
    credits: 1.5,
    type: 'Lab',
    syllabusOverview: 'Developing desktop GUI and software applications utilizing OOP principles.',
  },
  {
    id: 'cur_cse_123',
    deptCode: 'CSE',
    year: '1st Year',
    termCode: '1.2',
    semesterNumber: 2,
    semesterName: '1st Year • Term 1.2',
    courseCode: 'CSE-123',
    courseTitle: 'Digital Logic & Circuit Design',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Boolean algebra, combinational logic, flip-flops, counters, registers, state machines.',
  },
  {
    id: 'cur_cse_124',
    deptCode: 'CSE',
    year: '1st Year',
    termCode: '1.2',
    semesterNumber: 2,
    semesterName: '1st Year • Term 1.2',
    courseCode: 'CSE-124',
    courseTitle: 'Digital Logic Lab',
    credits: 1.5,
    type: 'Lab',
    syllabusOverview: 'Hardware breadboard simulation and IC circuit experiments.',
  },

  // Year 1 • Term 1.3
  {
    id: 'cur_cse_131',
    deptCode: 'CSE',
    year: '1st Year',
    termCode: '1.3',
    semesterNumber: 3,
    semesterName: '1st Year • Term 1.3',
    courseCode: 'CSE-131',
    courseTitle: 'Introduction to Web Technologies',
    credits: 3.0,
    type: 'Theory',
    prerequisites: ['CSE-101'],
    syllabusOverview: 'HTML5, CSS3, JavaScript ES6+, DOM manipulation, responsive web interfaces.',
  },

  // Year 2 • Term 2.1
  {
    id: 'cur_cse_201',
    deptCode: 'CSE',
    year: '2nd Year',
    termCode: '2.1',
    semesterNumber: 4,
    semesterName: '2nd Year • Term 2.1',
    courseCode: 'CSE-201',
    courseTitle: 'Data Structures',
    credits: 3.0,
    type: 'Theory',
    prerequisites: ['CSE-101'],
    syllabusOverview: 'Linked lists, stacks, queues, binary search trees, heaps, hash tables.',
  },
  {
    id: 'cur_cse_202',
    deptCode: 'CSE',
    year: '2nd Year',
    termCode: '2.1',
    semesterNumber: 4,
    semesterName: '2nd Year • Term 2.1',
    courseCode: 'CSE-202',
    courseTitle: 'Data Structures Lab',
    credits: 1.5,
    type: 'Lab',
    syllabusOverview: 'Implementation and complexity benchmarks of standard data structures.',
  },
  {
    id: 'cur_cse_203',
    deptCode: 'CSE',
    year: '2nd Year',
    termCode: '2.1',
    semesterNumber: 4,
    semesterName: '2nd Year • Term 2.1',
    courseCode: 'CSE-203',
    courseTitle: 'Computational Mathematics for Computing',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Numerical methods, linear algebraic models for computing, and error analysis.',
  },

  // Year 2 • Term 2.2
  {
    id: 'cur_cse_221',
    deptCode: 'CSE',
    year: '2nd Year',
    termCode: '2.2',
    semesterNumber: 5,
    semesterName: '2nd Year • Term 2.2',
    courseCode: 'CSE-205',
    courseTitle: 'Design and Analysis of Algorithms',
    credits: 3.0,
    type: 'Theory',
    prerequisites: ['CSE-201'],
    syllabusOverview: 'Divide and conquer, dynamic programming, greedy algorithms, shortest paths.',
  },
  {
    id: 'cur_cse_222',
    deptCode: 'CSE',
    year: '2nd Year',
    termCode: '2.2',
    semesterNumber: 5,
    semesterName: '2nd Year • Term 2.2',
    courseCode: 'CSE-206',
    courseTitle: 'Algorithms Laboratory',
    credits: 1.5,
    type: 'Lab',
    syllabusOverview: 'Competitive programming challenges and algorithm implementation.',
  },
  {
    id: 'cur_cse_223',
    deptCode: 'CSE',
    year: '2nd Year',
    termCode: '2.2',
    semesterNumber: 5,
    semesterName: '2nd Year • Term 2.2',
    courseCode: 'CSE-207',
    courseTitle: 'Computer Organization and Architecture',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'CPU datapath, pipelining, caching hierarchy, memory management units.',
  },

  // Year 2 • Term 2.3
  {
    id: 'cur_cse_231',
    deptCode: 'CSE',
    year: '2nd Year',
    termCode: '2.3',
    semesterNumber: 6,
    semesterName: '2nd Year • Term 2.3',
    courseCode: 'CSE-231',
    courseTitle: 'Computer Networks & Protocols',
    credits: 3.0,
    type: 'Theory',
    prerequisites: ['CSE-201'],
    syllabusOverview: 'OSI model, TCP/IP, routing algorithms, subnets, socket programming in C/Python.',
  },

  // Year 3 • Term 3.1
  {
    id: 'cur_cse_301',
    deptCode: 'CSE',
    year: '3rd Year',
    termCode: '3.1',
    semesterNumber: 7,
    semesterName: '3rd Year • Term 3.1',
    courseCode: 'CSE-301',
    courseTitle: 'Operating Systems',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Processes, threads, CPU scheduling, synchronization, deadlock, virtual memory.',
  },
  {
    id: 'cur_cse_302',
    deptCode: 'CSE',
    year: '3rd Year',
    termCode: '3.1',
    semesterNumber: 7,
    semesterName: '3rd Year • Term 3.1',
    courseCode: 'CSE-302',
    courseTitle: 'Operating Systems Lab',
    credits: 1.5,
    type: 'Lab',
    syllabusOverview: 'Linux shell scripting, POSIX threads, IPC mechanisms, scheduling simulator.',
  },

  // Year 3 • Term 3.2
  {
    id: 'cur_cse_311',
    deptCode: 'CSE',
    year: '3rd Year',
    termCode: '3.2',
    semesterNumber: 8,
    semesterName: '3rd Year • Term 3.2',
    courseCode: 'CSE-311',
    courseTitle: 'Database Management Systems',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Relational algebra, SQL, normalization (1NF-BCNF), indexing, transactions (ACID).',
  },
  {
    id: 'cur_cse_312',
    deptCode: 'CSE',
    year: '3rd Year',
    termCode: '3.2',
    semesterNumber: 8,
    semesterName: '3rd Year • Term 3.2',
    courseCode: 'CSE-312',
    courseTitle: 'Database Systems Laboratory',
    credits: 1.5,
    type: 'Lab',
    syllabusOverview: 'PostgreSQL/MySQL database schema design, triggers, stored procedures, backend API.',
  },
  {
    id: 'cur_cse_315',
    deptCode: 'CSE',
    year: '3rd Year',
    termCode: '3.2',
    semesterNumber: 8,
    semesterName: '3rd Year • Term 3.2',
    courseCode: 'CSE-315',
    courseTitle: 'Software Engineering',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Agile methodologies, requirements modeling, architectural patterns, CI/CD.',
  },

  // Year 4 • Term 4.1
  {
    id: 'cur_cse_401',
    deptCode: 'CSE',
    year: '4th Year',
    termCode: '4.1',
    semesterNumber: 10,
    semesterName: '4th Year • Term 4.1',
    courseCode: 'CSE-401',
    courseTitle: 'Computer Networks',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'OSI & TCP/IP stack, routing protocols, TCP flow control, socket programming.',
  },
  {
    id: 'cur_cse_400a',
    deptCode: 'CSE',
    year: '4th Year',
    termCode: '4.1',
    semesterNumber: 10,
    semesterName: '4th Year • Term 4.1',
    courseCode: 'CSE-400A',
    courseTitle: 'Capstone Senior Project Part I',
    credits: 2.0,
    type: 'Project',
    syllabusOverview: 'System requirement specification, UI/UX prototyping, preliminary defense.',
  },

  // Year 4 • Term 4.2
  {
    id: 'cur_cse_415',
    deptCode: 'CSE',
    year: '4th Year',
    termCode: '4.2',
    semesterNumber: 11,
    semesterName: '4th Year • Term 4.2',
    courseCode: 'CSE-415',
    courseTitle: 'Artificial Intelligence & Machine Learning',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Heuristic search, supervised & unsupervised learning, neural networks, computer vision.',
  },
  {
    id: 'cur_cse_400b',
    deptCode: 'CSE',
    year: '4th Year',
    termCode: '4.2',
    semesterNumber: 11,
    semesterName: '4th Year • Term 4.2',
    courseCode: 'CSE-400B',
    courseTitle: 'Capstone Senior Project Part II',
    credits: 4.0,
    type: 'Project',
    syllabusOverview: 'Production deployment, rigorous security testing, thesis publication & defense.',
  },

  // Year 5 • Term 5.1
  {
    id: 'cur_cse_511',
    deptCode: 'CSE',
    year: '5th Year',
    termCode: '5.1',
    semesterNumber: 13,
    semesterName: '5th Year • Term 5.1',
    courseCode: 'CSE-511',
    courseTitle: 'Advanced Distributed Systems & Cloud',
    credits: 3.0,
    type: 'Theory',
    prerequisites: ['CSE-301'],
    syllabusOverview: 'Consensus protocols, Raft, Paxos, Kubernetes orchestration, serverless microservices.',
  },

  // Year 6 • Term 6.1
  {
    id: 'cur_cse_611',
    deptCode: 'CSE',
    year: '6th Year',
    termCode: '6.1',
    semesterNumber: 16,
    semesterName: '6th Year • Term 6.1',
    courseCode: 'CSE-611',
    courseTitle: 'Post-Graduate Research & Thesis I',
    credits: 6.0,
    type: 'Project',
    prerequisites: ['CSE-511'],
    syllabusOverview: 'Supervised foundational research, peer-reviewed paper writing, technical defense.',
  },

  // ==================== ARCHITECTURE (ARCH) ====================
  {
    id: 'cur_arch_101',
    deptCode: 'ARCH',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'ARCH-101',
    courseTitle: 'Basic Architectural Design Studio I',
    credits: 6.0,
    type: 'Project',
    syllabusOverview: 'Fundamentals of spatial design, form, volume, and architectural composition.',
  },
  {
    id: 'cur_arch_102',
    deptCode: 'ARCH',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'ARCH-102',
    courseTitle: 'Architectural Graphic Communication',
    credits: 3.0,
    type: 'Lab',
    syllabusOverview: 'Orthographic projections, axonometric and perspective drafting conventions.',
  },
  {
    id: 'cur_arch_201',
    deptCode: 'ARCH',
    year: '2nd Year',
    termCode: '2.1',
    semesterNumber: 4,
    semesterName: '2nd Year • Term 2.1',
    courseCode: 'ARCH-201',
    courseTitle: 'Architectural Design Studio III',
    credits: 6.0,
    type: 'Project',
    syllabusOverview: 'Residential and community-scale spatial program design and context analysis.',
  },
  {
    id: 'cur_arch_511',
    deptCode: 'ARCH',
    year: '5th Year',
    termCode: '5.1',
    semesterNumber: 13,
    semesterName: '5th Year • Term 5.1',
    courseCode: 'ARCH-511',
    courseTitle: 'Comprehensive Design Studio IX',
    credits: 6.0,
    type: 'Project',
    prerequisites: ['ARCH-201'],
    syllabusOverview: 'Terminal urban-scale architectural synthesis, structural framing, working drawings.',
  },

  // ==================== ELECTRICAL & ELECTRONIC ENGINEERING (EEE) ====================
  {
    id: 'cur_eee_101',
    deptCode: 'EEE',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'EEE-101',
    courseTitle: 'Electrical Circuits I',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Circuit fundamentals, mesh/nodal analysis, network theorems.',
  },
  {
    id: 'cur_eee_102',
    deptCode: 'EEE',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'EEE-102',
    courseTitle: 'Electrical Circuits I Lab',
    credits: 1.5,
    type: 'Lab',
    syllabusOverview: 'Practical circuit breadboard testing, oscilloscope operations.',
  },
  {
    id: 'cur_eee_201',
    deptCode: 'EEE',
    year: '2nd Year',
    termCode: '2.1',
    semesterNumber: 4,
    semesterName: '2nd Year • Term 2.1',
    courseCode: 'EEE-201',
    courseTitle: 'Electrical Circuits and Devices',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'AC/DC circuit theorems, diodes, transistors, operational amplifiers.',
  },

  // ==================== BUSINESS ADMINISTRATION (BBA) ====================
  {
    id: 'cur_bba_101',
    deptCode: 'BBA',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'BBA-101',
    courseTitle: 'Principles of Management',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Organizational structures, leadership, strategic planning.',
  },
  {
    id: 'cur_bba_102',
    deptCode: 'BBA',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'BBA-102',
    courseTitle: 'Financial Accounting Principles',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Journal entries, ledgers, balance sheet, cash flows, financial ratios.',
  },
  {
    id: 'cur_bba_201',
    deptCode: 'BBA',
    year: '2nd Year',
    termCode: '2.1',
    semesterNumber: 4,
    semesterName: '2nd Year • Term 2.1',
    courseCode: 'BBA-201',
    courseTitle: 'Business Statistics & Analytics',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Probability distributions, hypothesis testing, regression analysis.',
  },

  // ==================== MATHEMATICS (MATH) ====================
  {
    id: 'cur_math_101',
    deptCode: 'MATH',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'MATH-101',
    courseTitle: 'Differential and Integral Calculus',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Functions, limits, continuous functions, derivatives, integrals, series.',
  },
  {
    id: 'cur_math_103',
    deptCode: 'MATH',
    year: '1st Year',
    termCode: '1.2',
    semesterNumber: 2,
    semesterName: '1st Year • Term 1.2',
    courseCode: 'MATH-103',
    courseTitle: 'Linear Algebra and Complex Variables',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Matrices, vectors, eigenvalues, complex analysis, Laplace transforms.',
  },

  // ==================== ENGLISH (ENG) ====================
  {
    id: 'cur_eng_101',
    deptCode: 'ENG',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'ENG-101',
    courseTitle: 'English Communication Skills',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Grammar, technical writing, professional presentations, group discussions.',
  },

  // ==================== LAW (LAW) ====================
  {
    id: 'cur_law_101',
    deptCode: 'LAW',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'LAW-101',
    courseTitle: 'Jurisprudence & Legal Theory',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Philosophical foundations of law, rights, duties, justice concepts.',
  },

  // ==================== PHARMACY (PHARM) ====================
  {
    id: 'cur_pharm_101',
    deptCode: 'PHARM',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'PHARM-101',
    courseTitle: 'Inorganic Pharmacy',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Inorganic pharmaceutical compounds, medicinal gases, radiopharmaceuticals.',
  },

  // ==================== ECONOMICS (ECO) ====================
  {
    id: 'cur_eco_101',
    deptCode: 'ECO',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'ECO-101',
    courseTitle: 'Principles of Microeconomics',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Consumer behavior, demand and supply equilibrium, market elasticity.',
  },

  // ==================== SOCIOLOGY (SOC) ====================
  {
    id: 'cur_soc_101',
    deptCode: 'SOC',
    year: '1st Year',
    termCode: '1.1',
    semesterNumber: 1,
    semesterName: '1st Year • Term 1.1',
    courseCode: 'SOC-101',
    courseTitle: 'Introductory Sociology',
    credits: 3.0,
    type: 'Theory',
    syllabusOverview: 'Social institutions, culture, socialization, inequality, social transformation.',
  },
];

export const normalizeCurriculumCourse = (c: any): DepartmentCurriculumCourse => {
  let year: CurriculumYear = c.year || '1st Year';
  let termCode: string = c.termCode || '1.1';

  if (!c.termCode && c.semesterNumber) {
    if (c.semesterNumber === 1) { year = '1st Year'; termCode = '1.1'; }
    else if (c.semesterNumber === 2) { year = '1st Year'; termCode = '1.2'; }
    else if (c.semesterNumber === 3) { year = '1st Year'; termCode = '1.3'; }
    else if (c.semesterNumber === 4) { year = '2nd Year'; termCode = '2.1'; }
    else if (c.semesterNumber === 5) { year = '2nd Year'; termCode = '2.2'; }
    else if (c.semesterNumber === 6) { year = '2nd Year'; termCode = '2.3'; }
    else if (c.semesterNumber === 7) { year = '3rd Year'; termCode = '3.1'; }
    else if (c.semesterNumber === 8) { year = '3rd Year'; termCode = '3.2'; }
    else if (c.semesterNumber === 9) { year = '3rd Year'; termCode = '3.3'; }
    else if (c.semesterNumber === 10) { year = '4th Year'; termCode = '4.1'; }
    else if (c.semesterNumber === 11) { year = '4th Year'; termCode = '4.2'; }
    else if (c.semesterNumber === 12) { year = '4th Year'; termCode = '4.3'; }
    else if (c.semesterNumber === 13) { year = '5th Year'; termCode = '5.1'; }
    else if (c.semesterNumber === 14) { year = '5th Year'; termCode = '5.2'; }
    else if (c.semesterNumber === 15) { year = '5th Year'; termCode = '5.3'; }
    else if (c.semesterNumber === 16) { year = '6th Year'; termCode = '6.1'; }
    else if (c.semesterNumber === 17) { year = '6th Year'; termCode = '6.2'; }
    else if (c.semesterNumber === 18) { year = '6th Year'; termCode = '6.3'; }
  }

  const [yNum, tNum] = termCode.split('.').map(Number);
  const semNum = c.semesterNumber || (yNum && tNum ? (yNum - 1) * 3 + tNum : 1);

  return {
    ...c,
    year,
    termCode,
    semesterNumber: semNum,
    semesterName: `${year} • Term ${termCode}`,
  };
};

export const getDepartmentCurriculumCourses = (deptCode?: string): DepartmentCurriculumCourse[] => {
  let list = INITIAL_CURRICULUM_COURSES;
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CURRICULUM);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY_CURRICULUM, JSON.stringify(INITIAL_CURRICULUM_COURSES));
      } else {
        list = JSON.parse(raw);
      }
    } catch {
      list = INITIAL_CURRICULUM_COURSES;
    }
  }

  const normalized = list.map(normalizeCurriculumCourse);

  if (deptCode && deptCode !== 'ALL') {
    const target = deptCode.trim().toUpperCase();
    return normalized.filter(c => {
      const cDept = (c.deptCode || '').trim().toUpperCase();
      const cPrefix = (c.courseCode || '').split('-')[0].trim().toUpperCase();
      // Strict department matching: course dept must match target and prefix must match target (never mix)
      return cDept === target && (cPrefix === target || !cPrefix);
    });
  }
  return normalized;
};

export const saveDepartmentCurriculumCourse = (
  course: Omit<DepartmentCurriculumCourse, 'id'> & { id?: string }
): DepartmentCurriculumCourse => {
  const list = getDepartmentCurriculumCourses();
  let savedItem: DepartmentCurriculumCourse;

  const normalizedInput = normalizeCurriculumCourse(course);

  if (course.id) {
    savedItem = { ...normalizedInput, id: course.id };
    const idx = list.findIndex(c => c.id === course.id);
    if (idx !== -1) {
      list[idx] = savedItem;
    } else {
      list.unshift(savedItem);
    }
  } else {
    savedItem = {
      ...normalizedInput,
      id: `cur_${Date.now()}`,
    };
    list.unshift(savedItem);
  }

  localStorage.setItem(STORAGE_KEY_CURRICULUM, JSON.stringify(list));
  notifyStoreUpdate();
  return savedItem;
};

export const deleteDepartmentCurriculumCourse = (id: string): boolean => {
  const list = getDepartmentCurriculumCourses();
  const filtered = list.filter(c => c.id !== id);
  if (filtered.length !== list.length) {
    localStorage.setItem(STORAGE_KEY_CURRICULUM, JSON.stringify(filtered));
    notifyStoreUpdate();
    return true;
  }
  return false;
};

// ----------------- DEPARTMENT CLEARANCE & PROMOTION STORE -----------------
export interface DepartmentClearanceRecord {
  id: string;
  deptCode: string;
  batchNumber: string;
  currentSemester: string;
  promotedSemester: string;
  enrolledStudents: number;
  clearedStudents: number;
  status: 'Ready' | 'Promoted' | 'Pending Clearance';
  clearedAt?: string;
}

const STORAGE_KEY_CLEARANCE = 'dailycampus_dept_clearance_v1';

export const INITIAL_CLEARANCE_RECORDS: DepartmentClearanceRecord[] = [
  {
    id: 'clr_56',
    deptCode: 'CSE',
    batchNumber: '56',
    currentSemester: '6th Semester',
    promotedSemester: '7th Semester',
    enrolledStudents: 85,
    clearedStudents: 83,
    status: 'Ready',
  },
  {
    id: 'clr_57',
    deptCode: 'CSE',
    batchNumber: '57',
    currentSemester: '5th Semester',
    promotedSemester: '6th Semester',
    enrolledStudents: 92,
    clearedStudents: 92,
    status: 'Ready',
  },
  {
    id: 'clr_58',
    deptCode: 'CSE',
    batchNumber: '58',
    currentSemester: '4th Semester',
    promotedSemester: '5th Semester',
    enrolledStudents: 65,
    clearedStudents: 61,
    status: 'Pending Clearance',
  },
  {
    id: 'clr_52_eee',
    deptCode: 'EEE',
    batchNumber: '52',
    currentSemester: '7th Semester',
    promotedSemester: '8th Semester',
    enrolledStudents: 60,
    clearedStudents: 60,
    status: 'Ready',
  },
  {
    id: 'clr_48_bba',
    deptCode: 'BBA',
    batchNumber: '48',
    currentSemester: '8th Semester',
    promotedSemester: 'Graduated / Degree Conferred',
    enrolledStudents: 75,
    clearedStudents: 75,
    status: 'Ready',
  },
];

export const getDepartmentClearanceRecords = (deptCode?: string): DepartmentClearanceRecord[] => {
  let list = INITIAL_CLEARANCE_RECORDS;
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CLEARANCE);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY_CLEARANCE, JSON.stringify(INITIAL_CLEARANCE_RECORDS));
      } else {
        list = JSON.parse(raw);
      }
    } catch {
      list = INITIAL_CLEARANCE_RECORDS;
    }
  }
  if (deptCode && deptCode !== 'ALL') {
    return list.filter(c => c.deptCode.toLowerCase() === deptCode.toLowerCase());
  }
  return list;
};

export const updateDepartmentClearanceRecord = (
  record: DepartmentClearanceRecord
): DepartmentClearanceRecord => {
  const list = getDepartmentClearanceRecords();
  const idx = list.findIndex(r => r.id === record.id);
  if (idx !== -1) {
    list[idx] = record;
  } else {
    list.unshift(record);
  }
  localStorage.setItem(STORAGE_KEY_CLEARANCE, JSON.stringify(list));
  notifyStoreUpdate();
  return record;
};

export const promoteBatchInDepartment = (recordId: string): DepartmentClearanceRecord | null => {
  const list = getDepartmentClearanceRecords();
  const target = list.find(r => r.id === recordId);
  if (!target) return null;

  target.status = 'Promoted';
  target.clearedAt = new Date().toISOString();
  target.currentSemester = target.promotedSemester;

  localStorage.setItem(STORAGE_KEY_CLEARANCE, JSON.stringify(list));

  // Also update the batch in the batches store!
  const batches = getDepartmentBatches();
  const bIdx = batches.findIndex(
    b => b.deptCode.toLowerCase() === target.deptCode.toLowerCase() && b.batchNumber === target.batchNumber
  );
  if (bIdx !== -1) {
    batches[bIdx].currentSemester = target.promotedSemester;
    if (target.promotedSemester.includes('Graduated')) {
      batches[bIdx].status = 'Graduated';
    }
    localStorage.setItem(STORAGE_KEY_BATCHES, JSON.stringify(batches));
  }

  notifyStoreUpdate();
  return target;
};



