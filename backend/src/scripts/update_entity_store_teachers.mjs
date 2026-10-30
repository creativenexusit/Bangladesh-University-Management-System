import fs from 'fs';
import path from 'path';

const filePath = 'd:/CreativeNexusIt/Production Level/DailyCampus/frontend/src/features/admin/adminEntityStore.ts';
let content = fs.readFileSync(filePath, 'utf-8');

import { CSE_REAL_FACULTY } from './sync_cse_real_faculty.js';

const cseTeachersJs = CSE_REAL_FACULTY.map((f, idx) => {
  const idStr = `fac_cse_${f.facultyCode.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
  const mappedStatus = f.status === 'ACTIVE' ? 'Active' : f.status === 'ON_LEAVE' ? 'On Leave' : 'Sabbatical';
  return `  {
    id: '${idStr}',
    facultyCode: '${f.facultyCode}',
    name: '${f.name.replace(/'/g, "\\'")}',
    designation: '${f.designation}',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    email: '${f.email}',
    phone: '${f.phone}',
    officeRoom: '${f.officeRoom || 'Room-401, Block A'}',
    assignedCoursesCount: 2,
    assignedSectionsCount: 3,
    status: '${mappedStatus}',
    departmentRole: '${f.departmentRole}',
    category: '${f.category}',
  },`;
}).join('\n');

const teachersDeclaration = `export const INITIAL_TEACHERS: TeacherFacultyItem[] = [
  // ─── Computer Science & Engineering (33 Official Faculty Members) ──────────
${cseTeachersJs}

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
];`;

const startMarker = 'export const INITIAL_TEACHERS: TeacherFacultyItem[] = [';
const endMarker = 'export const INITIAL_DEPARTMENTS: DepartmentEntityItem[] = [';

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
  console.error('Could not find markers for INITIAL_TEACHERS in adminEntityStore.ts', { startIndex, endIndex });
  process.exit(1);
}

// Update STORAGE_KEY_TEACHERS
content = content.replace(
  "const STORAGE_KEY_TEACHERS = 'dailycampus_admin_teachers_v1';",
  "const STORAGE_KEY_TEACHERS = 'dailycampus_admin_teachers_v2';"
);

// Update TeacherFacultyItem interface to include category
content = content.replace(
  "  role?: 'TEACHER' | 'DEPT_ADMIN';\n}",
  "  role?: 'TEACHER' | 'DEPT_ADMIN';\n  category?: string;\n}"
);

// Update CSE Head in INITIAL_DEPARTMENTS
content = content.replace(
  `  {
    id: 'dept_cse',
    code: 'CSE',
    name: 'Department of Computer Science & Engineering',
    headName: 'Dr. Mahmudul Hasan',
    headEmail: 'cse.head@bu.edu.bd',
    studentsCount: 650,
    batchesCount: 10,
    facultyCount: 32,`,
  `  {
    id: 'dept_cse',
    code: 'CSE',
    name: 'Department of Computer Science & Engineering',
    headName: 'Md. Sadiq Iqbal',
    headEmail: 'sadiq.iqbal@bu.edu.bd',
    studentsCount: 650,
    batchesCount: 10,
    facultyCount: 33,`
);

// Update getAdminTeachers migration check
const getAdminTeachersOld = `export const getAdminTeachers = (): TeacherFacultyItem[] => {
  if (typeof window === 'undefined') return INITIAL_TEACHERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TEACHERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_TEACHERS, JSON.stringify(INITIAL_TEACHERS));
      return INITIAL_TEACHERS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_TEACHERS;
  }
};`;

const getAdminTeachersNew = `export const getAdminTeachers = (): TeacherFacultyItem[] => {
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
};`;

if (content.includes(getAdminTeachersOld)) {
  content = content.replace(getAdminTeachersOld, getAdminTeachersNew);
}

content = content.slice(0, startIndex) + teachersDeclaration + '\n\n// Default Academic Departments (Bangladesh University)\n' + content.slice(endIndex);

fs.writeFileSync(filePath, content, 'utf-8');
console.log('Successfully updated INITIAL_TEACHERS and getAdminTeachers in adminEntityStore.ts with 33 real CSE faculty members!');
