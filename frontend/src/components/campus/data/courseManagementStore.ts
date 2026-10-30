export interface StudentItem {
  id: string;
  roll: string;
  name: string;
  batch: string;
  section: string;
  attendanceStatus: 'Present' | 'Late' | 'Absent';
  attendanceByDate: Record<string, 'Present' | 'Late' | 'Absent'>; // date string (YYYY-MM-DD) -> status
  assignmentMarks: Record<string, number>; // assignmentId -> obtained marks
  submissionStatus: Record<string, 'Submitted' | 'Pending' | 'Late'>;
}

export interface CourseAssignmentDef {
  id: string;
  title: string;
  maxMarks: number;
  dueDate: string;
}

export interface BatchSectionAllocation {
  batch: string;
  batchNumber: number;
  section: string;
  totalStudents: number;
  room: string;
  schedule: string;
  avgAttendance: number;
  assignments: CourseAssignmentDef[];
}

export interface TeacherCourseItem {
  id: string;
  courseCode: string;
  courseTitle: string;
  credits: number;
  type: 'Theory' | 'Lab';
  department: string;
  deptCode: string;
  teacherId: string;
  teacherName: string;
  assignedBatches: BatchSectionAllocation[];
}

export interface StudentAttendanceSession {
  date: string;
  formattedDate: string;
  topic: string;
  status: 'Present' | 'Late' | 'Absent';
}

export interface StudentCourseViewItem {
  courseCode: string;
  courseTitle: string;
  credits: number;
  type: 'Theory' | 'Lab';
  teacherName: string;
  teacherRoom: string;
  batch: string;
  section: string;
  attendancePercentage: number;
  totalLectures: number;
  attendedLectures: number;
  attendanceSessions: StudentAttendanceSession[];
  assignments: {
    id: string;
    title: string;
    maxMarks: number;
    obtainedMarks: number;
    status: 'Graded' | 'Pending' | 'Submitted';
  }[];
}

export const STANDARD_CLASS_DATES = [
  '2026-10-21', // Today
  '2026-10-18',
  '2026-10-14',
  '2026-10-11',
  '2026-10-07',
  '2026-10-04',
];

export const DATE_TOPICS_MAP: Record<string, string> = {
  '2026-10-21': 'Balanced Search Trees & AVL Rotations',
  '2026-10-18': 'Binary Search Tree Traversals & Deletion',
  '2026-10-14': 'Introduction to Trees & Binary Trees',
  '2026-10-11': 'Priority Queues & Binary Heap Implementation',
  '2026-10-07': 'Queues & Circular Queue Applications',
  '2026-10-04': 'Stacks, Infix-to-Postfix & Recursion',
};

export interface AssessmentItemDef {
  id: string;
  name: string;
  shortName: string;
  category: 'CT' | 'Presentation' | 'Assignment' | 'Quiz' | 'Viva' | 'Surprise Test' | 'Class Performance' | 'Custom';
  maxMarks: number;
  dueDate: string;
}

export const STANDARD_ASSESSMENTS: AssessmentItemDef[] = [
  { id: 'ct1', name: 'CT 1 (Class Test 1)', shortName: 'CT 1', category: 'CT', maxMarks: 20, dueDate: '15 Oct 2026' },
  { id: 'ct2', name: 'CT 2 (Class Test 2)', shortName: 'CT 2', category: 'CT', maxMarks: 20, dueDate: '05 Nov 2026' },
  { id: 'presentation1', name: 'Presentation 1', shortName: 'Pres 1', category: 'Presentation', maxMarks: 10, dueDate: '20 Oct 2026' },
  { id: 'presentation2', name: 'Presentation 2', shortName: 'Pres 2', category: 'Presentation', maxMarks: 10, dueDate: '12 Nov 2026' },
  { id: 'assignment1', name: 'Assignment 1', shortName: 'Asg 1', category: 'Assignment', maxMarks: 20, dueDate: '25 Oct 2026' },
  { id: 'assignment2', name: 'Assignment 2', shortName: 'Asg 2', category: 'Assignment', maxMarks: 20, dueDate: '08 Nov 2026' },
  { id: 'quiz1', name: 'Quiz 1', shortName: 'Quiz 1', category: 'Quiz', maxMarks: 15, dueDate: '18 Oct 2026' },
  { id: 'quiz2', name: 'Quiz 2', shortName: 'Quiz 2', category: 'Quiz', maxMarks: 15, dueDate: '02 Nov 2026' },
  { id: 'viva1', name: 'Viva 1', shortName: 'Viva 1', category: 'Viva', maxMarks: 10, dueDate: '22 Oct 2026' },
  { id: 'viva2', name: 'Viva 2', shortName: 'Viva 2', category: 'Viva', maxMarks: 10, dueDate: '15 Nov 2026' },
  { id: 'surprise-test', name: 'Surprise Test', shortName: 'Surprise', category: 'Surprise Test', maxMarks: 10, dueDate: '14 Oct 2026' },
  { id: 'class-performance', name: 'Class Performance', shortName: 'Class Perf', category: 'Class Performance', maxMarks: 10, dueDate: 'Ongoing' },
];

export const DEFAULT_ASSIGNMENTS: CourseAssignmentDef[] = STANDARD_ASSESSMENTS.map((asg) => ({
  id: asg.id,
  title: `${asg.name}`,
  maxMarks: asg.maxMarks,
  dueDate: asg.dueDate,
}));

export const INITIAL_TEACHER_COURSES: TeacherCourseItem[] = [
  {
    id: 'tc-cse-2101',
    courseCode: 'CSE 2101',
    courseTitle: 'Data Structures & Algorithms',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    teacherId: 't-ri',
    teacherName: 'Prof. Rafiqul Islam',
    assignedBatches: [
      {
        batch: 'Batch 56',
        batchNumber: 56,
        section: 'A',
        totalStudents: 12,
        room: 'Room 1002 CSE',
        schedule: 'Sun 08:00 AM • Tue 08:00 AM',
        avgAttendance: 92,
        assignments: [...DEFAULT_ASSIGNMENTS],
      },
      {
        batch: 'Batch 56',
        batchNumber: 56,
        section: 'B',
        totalStudents: 12,
        room: 'Room 1004 CSE',
        schedule: 'Mon 09:20 AM • Wed 10:40 AM',
        avgAttendance: 88,
        assignments: [...DEFAULT_ASSIGNMENTS],
      },
      {
        batch: 'Batch 57',
        batchNumber: 57,
        section: 'A',
        totalStudents: 12,
        room: 'Room 1003 CSE',
        schedule: 'Sun 10:40 AM • Wed 11:30 AM',
        avgAttendance: 94,
        assignments: [...DEFAULT_ASSIGNMENTS],
      },
      {
        batch: 'Batch 57',
        batchNumber: 57,
        section: 'B',
        totalStudents: 12,
        room: 'Room 1005 CSE',
        schedule: 'Mon 08:00 AM • Thu 09:20 AM',
        avgAttendance: 90,
        assignments: [...DEFAULT_ASSIGNMENTS],
      },
    ],
  },
  {
    id: 'tc-cse-2102',
    courseCode: 'CSE 2102',
    courseTitle: 'Data Structures Lab Practice',
    credits: 1.5,
    type: 'Lab',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    teacherId: 't-ri',
    teacherName: 'Prof. Rafiqul Islam',
    assignedBatches: [
      {
        batch: 'Batch 56',
        batchNumber: 56,
        section: 'A',
        totalStudents: 12,
        room: 'Software Lab 301',
        schedule: 'Tue 09:20 AM - 10:40 AM',
        avgAttendance: 96,
        assignments: [
          { id: 'lab-1', title: 'Lab Assessment 1: Stack & Queue in C++', maxMarks: 25, dueDate: '20 Oct 2026' },
          { id: 'lab-2', title: 'Lab Assessment 2: Binary Search Trees', maxMarks: 25, dueDate: '05 Nov 2026' },
        ],
      },
      {
        batch: 'Batch 56',
        batchNumber: 56,
        section: 'B',
        totalStudents: 12,
        room: 'Software Lab 302',
        schedule: 'Thu 08:00 AM - 10:00 AM',
        avgAttendance: 90,
        assignments: [
          { id: 'lab-1', title: 'Lab Assessment 1: Stack & Queue in C++', maxMarks: 25, dueDate: '20 Oct 2026' },
        ],
      },
    ],
  },
  {
    id: 'tc-cse-3201',
    courseCode: 'CSE 3201',
    courseTitle: 'Compiler Construction',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    teacherId: 't-ri',
    teacherName: 'Prof. Rafiqul Islam',
    assignedBatches: [
      {
        batch: 'Batch 52',
        batchNumber: 52,
        section: 'A',
        totalStudents: 12,
        room: 'Room 1006 CSE',
        schedule: 'Sun 10:40 AM • Tue 01:30 PM',
        avgAttendance: 85,
        assignments: [
          { id: 'cmp-1', title: 'Assignment 1: Lexical Analyzer & Flex/Lex Spec', maxMarks: 20, dueDate: '28 Oct 2026' },
          { id: 'cmp-2', title: 'Assignment 2: LL(1) Parser Construction', maxMarks: 20, dueDate: '10 Nov 2026' },
        ],
      },
      {
        batch: 'Batch 52',
        batchNumber: 52,
        section: 'B',
        totalStudents: 12,
        room: 'Room 1008 CSE',
        schedule: 'Mon 11:30 AM • Wed 09:20 AM',
        avgAttendance: 89,
        assignments: [
          { id: 'cmp-1', title: 'Assignment 1: Lexical Analyzer & Flex/Lex Spec', maxMarks: 20, dueDate: '28 Oct 2026' },
        ],
      },
    ],
  },
  {
    id: 'tc-cse-3101',
    courseCode: 'CSE 3101',
    courseTitle: 'Database Management Systems',
    credits: 3.0,
    type: 'Theory',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    teacherId: 't-kh',
    teacherName: 'Dr. Kamrul Hasan',
    assignedBatches: [
      {
        batch: 'Batch 54',
        batchNumber: 54,
        section: 'A',
        totalStudents: 12,
        room: 'Room 502, Building A',
        schedule: 'Sun 09:30 AM • Tue 11:00 AM',
        avgAttendance: 88,
        assignments: [
          { id: 'db-1', title: 'Assignment 1: ER Modeling & Relational Schema', maxMarks: 20, dueDate: '22 Oct 2026' },
          { id: 'db-2', title: 'Assignment 2: Complex SQL Queries & Triggers', maxMarks: 20, dueDate: '08 Nov 2026' },
        ],
      },
    ],
  },
];

const SEED_STUDENTS_LIST: StudentItem[] = [
  {
    id: 's-1',
    roll: '20230104001',
    name: 'Abrar Fahim',
    batch: '56',
    section: 'A',
    attendanceStatus: 'Present',
    attendanceByDate: {
      '2026-10-21': 'Present',
      '2026-10-18': 'Present',
      '2026-10-14': 'Present',
      '2026-10-11': 'Present',
      '2026-10-07': 'Present',
      '2026-10-04': 'Present',
    },
    assignmentMarks: { 'asg-1': 19, 'asg-2': 18, 'asg-3': 28, 'lab-1': 24, 'lab-2': 23 },
    submissionStatus: { 'asg-1': 'Submitted', 'asg-2': 'Submitted', 'asg-3': 'Submitted', 'lab-1': 'Submitted', 'lab-2': 'Submitted' },
  },
  {
    id: 's-2',
    roll: '20230104002',
    name: 'Afia Ibnat',
    batch: '56',
    section: 'A',
    attendanceStatus: 'Present',
    attendanceByDate: {
      '2026-10-21': 'Present',
      '2026-10-18': 'Present',
      '2026-10-14': 'Present',
      '2026-10-11': 'Present',
      '2026-10-07': 'Present',
      '2026-10-04': 'Present',
    },
    assignmentMarks: { 'asg-1': 20, 'asg-2': 19, 'asg-3': 29, 'lab-1': 25, 'lab-2': 24 },
    submissionStatus: { 'asg-1': 'Submitted', 'asg-2': 'Submitted', 'asg-3': 'Submitted', 'lab-1': 'Submitted', 'lab-2': 'Submitted' },
  },
  {
    id: 's-3',
    roll: '20230104003',
    name: 'Ahmed Zawad',
    batch: '56',
    section: 'A',
    attendanceStatus: 'Present',
    attendanceByDate: {
      '2026-10-21': 'Present',
      '2026-10-18': 'Present',
      '2026-10-14': 'Present',
      '2026-10-11': 'Present',
      '2026-10-07': 'Late',
      '2026-10-04': 'Present',
    },
    assignmentMarks: { 'asg-1': 17, 'asg-2': 16, 'asg-3': 26, 'lab-1': 22, 'lab-2': 21 },
    submissionStatus: { 'asg-1': 'Submitted', 'asg-2': 'Submitted', 'asg-3': 'Submitted', 'lab-1': 'Submitted', 'lab-2': 'Submitted' },
  },
  {
    id: 's-4',
    roll: '20230104004',
    name: 'Anika Tabassum',
    batch: '56',
    section: 'A',
    attendanceStatus: 'Present',
    attendanceByDate: {
      '2026-10-21': 'Present',
      '2026-10-18': 'Present',
      '2026-10-14': 'Present',
      '2026-10-11': 'Present',
      '2026-10-07': 'Present',
      '2026-10-04': 'Present',
    },
    assignmentMarks: { 'asg-1': 18, 'asg-2': 18, 'asg-3': 27, 'lab-1': 23, 'lab-2': 22 },
    submissionStatus: { 'asg-1': 'Submitted', 'asg-2': 'Submitted', 'asg-3': 'Submitted', 'lab-1': 'Submitted', 'lab-2': 'Submitted' },
  },
  {
    id: 's-5',
    roll: '20230104005',
    name: 'Ariful Haque',
    batch: '56',
    section: 'A',
    attendanceStatus: 'Absent',
    attendanceByDate: {
      '2026-10-21': 'Absent',
      '2026-10-18': 'Present',
      '2026-10-14': 'Absent',
      '2026-10-11': 'Present',
      '2026-10-07': 'Present',
      '2026-10-04': 'Absent',
    },
    assignmentMarks: { 'asg-1': 14, 'asg-2': 15, 'asg-3': 22, 'lab-1': 20, 'lab-2': 19 },
    submissionStatus: { 'asg-1': 'Submitted', 'asg-2': 'Submitted', 'asg-3': 'Pending', 'lab-1': 'Submitted', 'lab-2': 'Pending' },
  },
  {
    id: 's-6',
    roll: '20230104006',
    name: 'Farhan Kabir',
    batch: '56',
    section: 'A',
    attendanceStatus: 'Present',
    attendanceByDate: {
      '2026-10-21': 'Present',
      '2026-10-18': 'Present',
      '2026-10-14': 'Present',
      '2026-10-11': 'Late',
      '2026-10-07': 'Present',
      '2026-10-04': 'Present',
    },
    assignmentMarks: { 'asg-1': 18, 'asg-2': 17, 'asg-3': 25, 'lab-1': 22, 'lab-2': 21 },
    submissionStatus: { 'asg-1': 'Submitted', 'asg-2': 'Submitted', 'asg-3': 'Submitted', 'lab-1': 'Submitted', 'lab-2': 'Submitted' },
  },
  {
    id: 's-7',
    roll: '20230104007',
    name: 'Ishrat Jahan',
    batch: '56',
    section: 'A',
    attendanceStatus: 'Present',
    attendanceByDate: {
      '2026-10-21': 'Present',
      '2026-10-18': 'Present',
      '2026-10-14': 'Present',
      '2026-10-11': 'Present',
      '2026-10-07': 'Present',
      '2026-10-04': 'Present',
    },
    assignmentMarks: { 'asg-1': 19, 'asg-2': 20, 'asg-3': 28, 'lab-1': 25, 'lab-2': 25 },
    submissionStatus: { 'asg-1': 'Submitted', 'asg-2': 'Submitted', 'asg-3': 'Submitted', 'lab-1': 'Submitted', 'lab-2': 'Submitted' },
  },
  {
    id: 's-8',
    roll: '20230104008',
    name: 'Mahmudul Hasan',
    batch: '56',
    section: 'A',
    attendanceStatus: 'Late',
    attendanceByDate: {
      '2026-10-21': 'Late',
      '2026-10-18': 'Present',
      '2026-10-14': 'Present',
      '2026-10-11': 'Present',
      '2026-10-07': 'Late',
      '2026-10-04': 'Present',
    },
    assignmentMarks: { 'asg-1': 16, 'asg-2': 17, 'asg-3': 24, 'lab-1': 21, 'lab-2': 20 },
    submissionStatus: { 'asg-1': 'Submitted', 'asg-2': 'Submitted', 'asg-3': 'Submitted', 'lab-1': 'Submitted', 'lab-2': 'Submitted' },
  },
  {
    id: 's-9',
    roll: '20230104009',
    name: 'Nusrat Imrose',
    batch: '56',
    section: 'A',
    attendanceStatus: 'Present',
    attendanceByDate: {
      '2026-10-21': 'Present',
      '2026-10-18': 'Present',
      '2026-10-14': 'Present',
      '2026-10-11': 'Present',
      '2026-10-07': 'Present',
      '2026-10-04': 'Present',
    },
    assignmentMarks: { 'asg-1': 19, 'asg-2': 19, 'asg-3': 29, 'lab-1': 24, 'lab-2': 24 },
    submissionStatus: { 'asg-1': 'Submitted', 'asg-2': 'Submitted', 'asg-3': 'Submitted', 'lab-1': 'Submitted', 'lab-2': 'Submitted' },
  },
  {
    id: 's-10',
    roll: '20230104010',
    name: 'Tanvir Hossain (CR)',
    batch: '56',
    section: 'A',
    attendanceStatus: 'Present',
    attendanceByDate: {
      '2026-10-21': 'Present',
      '2026-10-18': 'Present',
      '2026-10-14': 'Present',
      '2026-10-11': 'Present',
      '2026-10-07': 'Present',
      '2026-10-04': 'Present',
    },
    assignmentMarks: { 'asg-1': 20, 'asg-2': 19, 'asg-3': 30, 'lab-1': 25, 'lab-2': 25 },
    submissionStatus: { 'asg-1': 'Submitted', 'asg-2': 'Submitted', 'asg-3': 'Submitted', 'lab-1': 'Submitted', 'lab-2': 'Submitted' },
  },
  {
    id: 's-11',
    roll: '20230104011',
    name: 'Sadia Afrin',
    batch: '56',
    section: 'A',
    attendanceStatus: 'Present',
    attendanceByDate: {
      '2026-10-21': 'Present',
      '2026-10-18': 'Present',
      '2026-10-14': 'Present',
      '2026-10-11': 'Present',
      '2026-10-07': 'Present',
      '2026-10-04': 'Late',
    },
    assignmentMarks: { 'asg-1': 18, 'asg-2': 17, 'asg-3': 27, 'lab-1': 23, 'lab-2': 22 },
    submissionStatus: { 'asg-1': 'Submitted', 'asg-2': 'Submitted', 'asg-3': 'Submitted', 'lab-1': 'Submitted', 'lab-2': 'Submitted' },
  },
  {
    id: 's-12',
    roll: '20230104012',
    name: 'Shakil Ahmed',
    batch: '56',
    section: 'A',
    attendanceStatus: 'Absent',
    attendanceByDate: {
      '2026-10-21': 'Absent',
      '2026-10-18': 'Absent',
      '2026-10-14': 'Present',
      '2026-10-11': 'Absent',
      '2026-10-07': 'Present',
      '2026-10-04': 'Absent',
    },
    assignmentMarks: { 'asg-1': 15, 'asg-2': 14, 'asg-3': 20, 'lab-1': 18, 'lab-2': 18 },
    submissionStatus: { 'asg-1': 'Submitted', 'asg-2': 'Submitted', 'asg-3': 'Pending', 'lab-1': 'Submitted', 'lab-2': 'Pending' },
  },
];

const LOCAL_STORAGE_KEY_STUDENTS = 'dailycampus_course_students_store';
const LOCAL_STORAGE_KEY_COURSES = 'dailycampus_teacher_courses_store';

export const generateDefaultMarks = (rollIndex: number): Record<string, number> => ({
  'ct1': Math.min(20, Math.max(12, 19 - (rollIndex % 6))),
  'ct2': Math.min(20, Math.max(13, 18 - ((rollIndex + 1) % 5))),
  'presentation1': Math.min(10, Math.max(7, 10 - (rollIndex % 3))),
  'presentation2': Math.min(10, Math.max(7, 9 - ((rollIndex + 2) % 3))),
  'assignment1': Math.min(20, Math.max(14, 20 - (rollIndex % 4))),
  'assignment2': Math.min(20, Math.max(14, 19 - ((rollIndex + 1) % 4))),
  'quiz1': Math.min(15, Math.max(10, 15 - (rollIndex % 4))),
  'quiz2': Math.min(15, Math.max(9, 14 - ((rollIndex + 2) % 4))),
  'viva1': Math.min(10, Math.max(7, 10 - (rollIndex % 3))),
  'viva2': Math.min(10, Math.max(6, 9 - ((rollIndex + 1) % 3))),
  'surprise-test': Math.min(10, Math.max(7, 10 - (rollIndex % 4))),
  'class-performance': Math.min(10, Math.max(8, 10 - (rollIndex % 3))),
});

// Helper to get students for a batch & section
export const getStudentsForBatchSection = (batchNum: number | string, section: string): StudentItem[] => {
  const cleanBatch = String(batchNum).replace(/^Batch\s*/i, '');
  const cleanSec = String(section).replace(/^Section\s*/i, '').toUpperCase();
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_STUDENTS);
    if (saved) {
      const list: StudentItem[] = JSON.parse(saved);
      const matched = list.filter((s) => s.batch === cleanBatch && s.section.toUpperCase() === cleanSec);
      if (matched.length > 0) {
        // Ensure attendanceByDate and all 12 assessmentMarks exist
        return matched.map((s, idx) => ({
          ...s,
          attendanceByDate: s.attendanceByDate || {
            '2026-10-21': s.attendanceStatus || 'Present',
            '2026-10-18': 'Present',
            '2026-10-14': 'Present',
            '2026-10-11': 'Present',
            '2026-10-07': 'Present',
            '2026-10-04': 'Present',
          },
          assignmentMarks: {
            ...generateDefaultMarks(idx),
            ...(s.assignmentMarks || {}),
          },
        }));
      }
    }
  } catch {}

  // Generate for other batches if not seeded
  return SEED_STUDENTS_LIST.map((s, idx) => ({
    ...s,
    id: `s-${cleanBatch}-${cleanSec}-${idx + 1}`,
    roll: `2023010${cleanBatch.padStart(2, '0')}${String(idx + 1).padStart(3, '0')}`,
    batch: cleanBatch,
    section: cleanSec,
    attendanceByDate: s.attendanceByDate || {
      '2026-10-21': s.attendanceStatus || 'Present',
      '2026-10-18': 'Present',
      '2026-10-14': 'Present',
      '2026-10-11': 'Present',
      '2026-10-07': 'Present',
      '2026-10-04': 'Present',
    },
    assignmentMarks: {
      ...generateDefaultMarks(idx),
      ...(s.assignmentMarks || {}),
    },
  }));
};

// Save student roster updates
export const saveStudentRoster = (students: StudentItem[]): void => {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_STUDENTS);
    let allStudents: StudentItem[] = saved ? JSON.parse(saved) : [...SEED_STUDENTS_LIST];

    students.forEach((updated) => {
      const idx = allStudents.findIndex((s) => s.id === updated.id);
      if (idx >= 0) {
        allStudents[idx] = updated;
      } else {
        allStudents.push(updated);
      }
    });

    localStorage.setItem(LOCAL_STORAGE_KEY_STUDENTS, JSON.stringify(allStudents));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('dailycampus_data_update'));
    }
  } catch {}
};

// Get Teacher Assigned Courses
export const getTeacherAssignedCourses = (teacherNameOrId?: string): TeacherCourseItem[] => {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_COURSES);
    if (saved) {
      const parsed: TeacherCourseItem[] = JSON.parse(saved);
      // Ensure Batch 57 is included
      const hasBatch57 = parsed.some((c) =>
        c.assignedBatches?.some((b) => b.batchNumber === 57)
      );
      if (hasBatch57) return parsed;
    }
  } catch {}
  return INITIAL_TEACHER_COURSES;
};

// Format Date string: '2026-10-21' -> '21 Oct 2026'
export const formatDateLabel = (isoDateStr: string): string => {
  try {
    const parts = isoDateStr.split('-');
    if (parts.length === 3) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const mIdx = parseInt(parts[1], 10) - 1;
      return `${parts[2]} ${months[mIdx]} ${parts[0]}`;
    }
  } catch {}
  return isoDateStr;
};

// Format Date string with day: '2026-10-21' -> 'Wednesday, 21 Oct 2026'
export const formatDateWithDay = (isoDateStr: string): string => {
  try {
    const d = new Date(isoDateStr + 'T12:00:00');
    if (!isNaN(d.getTime())) {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    }
  } catch {}
  return formatDateLabel(isoDateStr);
};

// Format short date: '2026-10-21' -> '21/10'
export const formatShortDate = (isoDateStr: string): string => {
  try {
    const parts = isoDateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}`;
    }
  } catch {}
  return isoDateStr;
};

// Get Student Enrolled Courses (for Batch 56 Section A)
export const getStudentEnrolledCourses = (batchStr = '56', sectionStr = 'A'): StudentCourseViewItem[] => {
  const cleanBatch = String(batchStr).replace(/^Batch\s*/i, '');
  const cleanSec = String(sectionStr).replace(/^Section\s*/i, '').toUpperCase();

  // Find representative student (Abrar Fahim) to display real synced attendance & marks
  const students = getStudentsForBatchSection(cleanBatch, cleanSec);
  const me = students[0] || SEED_STUDENTS_LIST[0];

  // Build dynamic attendance sessions from me.attendanceByDate
  const dateKeys = Object.keys(me.attendanceByDate || {}).sort().reverse();
  const attendanceSessions: StudentAttendanceSession[] = (dateKeys.length > 0 ? dateKeys : STANDARD_CLASS_DATES).map((d) => ({
    date: d,
    formattedDate: formatDateLabel(d),
    topic: DATE_TOPICS_MAP[d] || 'Lecture Topic & Problem Solving',
    status: (me.attendanceByDate && me.attendanceByDate[d]) || 'Present',
  }));

  const attendedCount = attendanceSessions.filter((s) => s.status === 'Present').length;
  const lateCount = attendanceSessions.filter((s) => s.status === 'Late').length;
  const calculatedPercent = attendanceSessions.length > 0
    ? Math.round(((attendedCount + lateCount * 0.5) / attendanceSessions.length) * 100)
    : 92;

  return [
    {
      courseCode: 'CSE 2101',
      courseTitle: 'Data Structures & Algorithms',
      credits: 3.0,
      type: 'Theory',
      teacherName: 'Prof. Rafiqul Islam',
      teacherRoom: 'Room 502, Academic Building',
      batch: `Batch ${cleanBatch}`,
      section: cleanSec,
      attendancePercentage: calculatedPercent,
      totalLectures: attendanceSessions.length,
      attendedLectures: attendedCount,
      attendanceSessions,
      assignments: [
        {
          id: 'asg-1',
          title: 'Assignment 1: Data Structures Analysis',
          maxMarks: 20,
          obtainedMarks: me.assignmentMarks['asg-1'] || 19,
          status: 'Graded',
        },
        {
          id: 'asg-2',
          title: 'Assignment 2: Tree Traversal & Recursion',
          maxMarks: 20,
          obtainedMarks: me.assignmentMarks['asg-2'] || 18,
          status: 'Graded',
        },
        {
          id: 'asg-3',
          title: 'Midterm Lab Project Implementation',
          maxMarks: 30,
          obtainedMarks: me.assignmentMarks['asg-3'] || 28,
          status: 'Graded',
        },
      ],
    },
    {
      courseCode: 'CSE 2102',
      courseTitle: 'Data Structures Lab Practice',
      credits: 1.5,
      type: 'Lab',
      teacherName: 'Prof. Rafiqul Islam / Tasmia Zaman',
      teacherRoom: 'Software Lab 301',
      batch: `Batch ${cleanBatch}`,
      section: cleanSec,
      attendancePercentage: 96,
      totalLectures: 14,
      attendedLectures: 14,
      attendanceSessions: attendanceSessions.slice(0, 4),
      assignments: [
        {
          id: 'lab-1',
          title: 'Lab Assessment 1: Stack & Queue in C++',
          maxMarks: 25,
          obtainedMarks: me.assignmentMarks['lab-1'] || 24,
          status: 'Graded',
        },
        {
          id: 'lab-2',
          title: 'Lab Assessment 2: Binary Search Trees',
          maxMarks: 25,
          obtainedMarks: me.assignmentMarks['lab-2'] || 23,
          status: 'Graded',
        },
      ],
    },
    {
      courseCode: 'MATH 2103',
      courseTitle: 'Differential Equations & Transforms',
      credits: 3.0,
      type: 'Theory',
      teacherName: 'Dr. Shahinur Rahman',
      teacherRoom: 'Room 507, Academic Building',
      batch: `Batch ${cleanBatch}`,
      section: cleanSec,
      attendancePercentage: 85,
      totalLectures: 24,
      attendedLectures: 20,
      attendanceSessions: attendanceSessions.slice(0, 5),
      assignments: [
        {
          id: 'math-1',
          title: 'Assignment 1: Ordinary Differential Equations',
          maxMarks: 20,
          obtainedMarks: 17,
          status: 'Graded',
        },
        {
          id: 'math-2',
          title: 'Assignment 2: Laplace & Fourier Transforms',
          maxMarks: 20,
          obtainedMarks: 18,
          status: 'Graded',
        },
      ],
    },
    {
      courseCode: 'EEE 2105',
      courseTitle: 'Electrical Circuits Analysis',
      credits: 3.0,
      type: 'Theory',
      teacherName: 'Engr. Mahbubul Alam',
      teacherRoom: 'Room 401, Engineering Complex',
      batch: `Batch ${cleanBatch}`,
      section: cleanSec,
      attendancePercentage: 88,
      totalLectures: 22,
      attendedLectures: 19,
      attendanceSessions: attendanceSessions.slice(0, 5),
      assignments: [
        {
          id: 'eee-1',
          title: 'Assignment 1: AC Circuit Mesh & Nodal Analysis',
          maxMarks: 20,
          obtainedMarks: 18,
          status: 'Graded',
        },
      ],
    },
  ];
};
