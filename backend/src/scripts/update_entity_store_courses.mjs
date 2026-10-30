import fs from 'fs';
import path from 'path';

const filePath = 'd:/CreativeNexusIt/Production Level/DailyCampus/frontend/src/features/admin/adminEntityStore.ts';
let content = fs.readFileSync(filePath, 'utf-8');

import { CSE_REAL_COURSES } from './sync_cse_real_courses.js';

const cseCoursesJs = CSE_REAL_COURSES.map((c, idx) => {
  const idStr = `crs_cse_${c.code.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
  return `  {
    id: '${idStr}',
    courseCode: '${c.code}',
    title: '${c.title.replace(/'/g, "\\'")}',
    credits: ${c.credits.toFixed(1)},
    type: '${c.type}',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    semester: '${c.semesterName}',
    status: 'Active',
  },`;
}).join('\n');

const coursesDeclaration = `export const INITIAL_COURSES: CourseAdminItem[] = [
  // ─── Computer Science & Engineering (67 Real Institutional Curriculum Courses) ─────
${cseCoursesJs}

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
];`;

const startMarker = 'export const INITIAL_COURSES: CourseAdminItem[] = [';
const endMarker = 'export const getAdminCourses = (): CourseAdminItem[] => {';

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
  console.error('Could not find markers in adminEntityStore.ts');
  process.exit(1);
}

// Also update STORAGE_KEY_COURSES and getAdminCourses migration check
content = content.replace(
  "const STORAGE_KEY_COURSES = 'dailycampus_admin_courses_v1';",
  "const STORAGE_KEY_COURSES = 'dailycampus_admin_courses_v2';"
);

const newGetAdminCourses = `export const getAdminCourses = (): CourseAdminItem[] => {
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
};`;

const endOfGetAdminCourses = content.indexOf('export const saveAdminCourse = (course:');
if (endOfGetAdminCourses === -1) {
  console.error('Could not find saveAdminCourse marker');
  process.exit(1);
}

content =
  content.slice(0, startIndex) +
  coursesDeclaration +
  '\n\n' +
  newGetAdminCourses +
  '\n\n' +
  content.slice(endOfGetAdminCourses);

fs.writeFileSync(filePath, content, 'utf-8');
console.log('Successfully updated INITIAL_COURSES and getAdminCourses in adminEntityStore.ts with 67 real CSE courses!');
