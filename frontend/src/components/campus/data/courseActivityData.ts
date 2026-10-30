export interface AttendanceSession {
  date: string;
  day: string;
  topic: string;
  status: 'Present' | 'Absent' | 'Excused';
  timeSlot: string;
}

export interface ClassTestItem {
  id: string;
  name: string;
  date: string;
  syllabus: string;
  totalMarks: number;
  obtainedMarks: number;
  highestMarks: number;
  averageMarks: number;
  isCounted: boolean;
}

export interface QuizItem {
  id: string;
  title: string;
  date: string;
  topic: string;
  totalMarks: number;
  obtainedMarks: number;
}

export interface PresentationItem {
  topic: string;
  date: string;
  groupName: string;
  totalMarks: number;
  obtainedMarks: number;
  evaluator: string;
  feedback: string;
}

export interface AssignmentItem {
  id: string;
  title: string;
  assignedDate: string;
  dueDate: string;
  totalMarks: number;
  obtainedMarks: number;
  submissionStatus: 'Submitted on Time' | 'Late Submission' | 'Pending';
}

export interface CourseMarksBreakdown {
  // Pre-Midterm (মিডটার্মের আগে)
  attendance: { total: number; obtained: number; weight: number };
  classTest: { total: number; obtained: number; weight: number; note: string };
  presentation: { total: number; obtained: number; weight: number };
  quizzes: { total: number; obtained: number; weight: number };
  assignment: { total: number; obtained: number; weight: number };
  midtermExam: { total: number; obtained: number; weight: number; examDate: string; highestInClass: number };
  totalPreMidterm: { total: number; obtained: number };

  // Post-Midterm (মিডটার্মের পরে)
  finalExam: { total: number; obtained: number; weight: number; status: 'Upcoming' | 'Completed' | 'Admit Ready' };
  labViva?: { total: number; obtained: number; weight: number };
  totalPostMidterm: { total: number; obtained: number };

  // Grand Total (সর্বমোট)
  grandTotal: { total: number; obtained: number };
  projectedGrade: string;
  gradePoint: number;
}

export interface RegisteredCourseActivity {
  id: string;
  code: string;
  title: string;
  bengaliTitle?: string;
  credits: number;
  type: 'Theory' | 'Lab';
  semester: string;
  academicYear: string;
  teacher: string;
  teacherDesignation: string;
  teacherEmail: string;
  room: string;
  schedule: string;
  totalClassesHeld: number;
  presentCount: number;
  absentCount: number;
  attendancePercentage: number;
  attendanceHistory: AttendanceSession[];
  classTests: ClassTestItem[];
  quizzes: QuizItem[];
  presentation: PresentationItem;
  assignments: AssignmentItem[];
  marks: CourseMarksBreakdown;
}

export const REGISTERED_COURSES_DATA: RegisteredCourseActivity[] = [
  {
    id: 'cse-3101',
    code: 'CSE 3101',
    title: 'Database Management Systems',
    bengaliTitle: 'ডাটাবেজ ম্যানেজমেন্ট সিস্টেমস',
    credits: 3.0,
    type: 'Theory',
    semester: 'Summer 2026 (Semester 6)',
    academicYear: '2025-2026',
    teacher: 'Dr. Kamrul Hasan',
    teacherDesignation: 'Associate Professor, Dept. of CSE',
    teacherEmail: 'kamrul.hasan@bu.edu.bd',
    room: 'Room 502, Building A',
    schedule: 'Sun 09:30 AM & Tue 11:00 AM',
    totalClassesHeld: 25,
    presentCount: 22,
    absentCount: 3,
    attendancePercentage: 88,
    attendanceHistory: [
      { date: '18 Oct 2026', day: 'Sunday', topic: 'ACID Properties & Transaction Concurrency', status: 'Present', timeSlot: '09:30 AM' },
      { date: '13 Oct 2026', day: 'Tuesday', topic: 'Crash Recovery & Write-Ahead Logging (WAL)', status: 'Present', timeSlot: '11:00 AM' },
      { date: '11 Oct 2026', day: 'Sunday', topic: 'Indexing & B+ Trees Splitting Techniques', status: 'Present', timeSlot: '09:30 AM' },
      { date: '06 Oct 2026', day: 'Tuesday', topic: 'Physical Database Design & Query Execution', status: 'Absent', timeSlot: '11:00 AM' },
      { date: '04 Oct 2026', day: 'Sunday', topic: 'Query Optimization Algorithms & Cost Estimation', status: 'Present', timeSlot: '09:30 AM' },
      { date: '29 Sep 2026', day: 'Tuesday', topic: 'Normalization: Boyce-Codd Normal Form (BCNF)', status: 'Present', timeSlot: '11:00 AM' },
      { date: '27 Sep 2026', day: 'Sunday', topic: '3rd Normal Form & Multivalued Dependencies', status: 'Present', timeSlot: '09:30 AM' },
      { date: '22 Sep 2026', day: 'Tuesday', topic: 'Functional Dependencies & Armstrong Axioms', status: 'Present', timeSlot: '11:00 AM' },
      { date: '20 Sep 2026', day: 'Sunday', topic: 'Relational Calculus: Tuple & Domain Calculus', status: 'Absent', timeSlot: '09:30 AM' },
      { date: '15 Sep 2026', day: 'Tuesday', topic: 'Relational Algebra: Select, Project, Join, Division', status: 'Present', timeSlot: '11:00 AM' },
      { date: '13 Sep 2026', day: 'Sunday', topic: 'Advanced SQL: Nested Subqueries & Views', status: 'Present', timeSlot: '09:30 AM' },
      { date: '08 Sep 2026', day: 'Tuesday', topic: 'Basic SQL: DDL, DML, and Aggregate Functions', status: 'Present', timeSlot: '11:00 AM' },
      { date: '06 Sep 2026', day: 'Sunday', topic: 'Extended Entity-Relationship (EER) Modeling', status: 'Present', timeSlot: '09:30 AM' },
      { date: '01 Sep 2026', day: 'Tuesday', topic: 'ER Modeling: Entities, Attributes, Relationships', status: 'Present', timeSlot: '11:00 AM' },
      { date: '25 Aug 2026', day: 'Tuesday', topic: 'Database System Architecture & Three-Tier Schema', status: 'Absent', timeSlot: '11:00 AM' },
      { date: '23 Aug 2026', day: 'Sunday', topic: 'Introduction to DBMS, File Systems vs Database', status: 'Present', timeSlot: '09:30 AM' },
    ],
    classTests: [
      {
        id: 'ct-1',
        name: 'Class Test 1',
        date: '10 Sep 2026',
        syllabus: 'Introduction to DBMS, ER Diagram, Relational Algebra',
        totalMarks: 20,
        obtainedMarks: 18.5,
        highestMarks: 20,
        averageMarks: 14.2,
        isCounted: true,
      },
      {
        id: 'ct-2',
        name: 'Class Test 2',
        date: '28 Sep 2026',
        syllabus: 'SQL Queries, Joins, Functional Dependencies & Normalization',
        totalMarks: 20,
        obtainedMarks: 19.0,
        highestMarks: 20,
        averageMarks: 15.6,
        isCounted: true,
      },
      {
        id: 'ct-3',
        name: 'Class Test 3',
        date: '14 Oct 2026',
        syllabus: 'Transaction Management, Concurrency Control, B+ Trees',
        totalMarks: 20,
        obtainedMarks: 17.0,
        highestMarks: 19,
        averageMarks: 13.8,
        isCounted: false,
      },
    ],
    quizzes: [
      { id: 'q-1', title: 'Quiz 1: SQL Commands', date: '05 Sep 2026', topic: 'DDL, DML & Integrity Constraints', totalMarks: 10, obtainedMarks: 9.5 },
      { id: 'q-2', title: 'Quiz 2: Transactions', date: '12 Oct 2026', topic: 'Serializability & Two-Phase Locking', totalMarks: 10, obtainedMarks: 9.0 },
    ],
    presentation: {
      topic: 'Distributed Database Systems, Sharding & CAP Theorem',
      date: '15 Oct 2026',
      groupName: 'Group Alpha (Lead: Nazmul Hasan)',
      totalMarks: 10,
      obtainedMarks: 9.5,
      evaluator: 'Dr. Kamrul Hasan',
      feedback: 'Excellent presentation slides, sound conceptual understanding of ACID vs BASE and confident question handling.',
    },
    assignments: [
      {
        id: 'ass-1',
        title: 'Assignment 1: Comprehensive University Database Schema',
        assignedDate: '02 Sep 2026',
        dueDate: '16 Sep 2026',
        totalMarks: 10,
        obtainedMarks: 9.5,
        submissionStatus: 'Submitted on Time',
      },
      {
        id: 'ass-2',
        title: 'Assignment 2: Complex SQL Queries & Index Optimization Report',
        assignedDate: '25 Sep 2026',
        dueDate: '08 Oct 2026',
        totalMarks: 10,
        obtainedMarks: 10.0,
        submissionStatus: 'Submitted on Time',
      },
    ],
    marks: {
      attendance: { total: 10, obtained: 8.8, weight: 10 },
      classTest: { total: 15, obtained: 14.1, weight: 15, note: 'Best 2 out of 3 CTs counted (37.5/40 scaled to 15)' },
      presentation: { total: 10, obtained: 9.5, weight: 10 },
      quizzes: { total: 5, obtained: 4.75, weight: 5 },
      assignment: { total: 5, obtained: 4.9, weight: 5 },
      midtermExam: { total: 25, obtained: 22.5, weight: 25, examDate: '02 Oct 2026', highestInClass: 24.5 },
      totalPreMidterm: { total: 60, obtained: 54.7 },

      finalExam: { total: 40, obtained: 36.5, weight: 40, status: 'Admit Ready' },
      totalPostMidterm: { total: 40, obtained: 36.5 },

      grandTotal: { total: 100, obtained: 91.2 },
      projectedGrade: 'A+',
      gradePoint: 4.00,
    },
  },
  {
    id: 'cse-3102',
    code: 'CSE 3102',
    title: 'Database Management Systems Lab',
    bengaliTitle: 'ডাটাবেজ ম্যানেজমেন্ট সিস্টেমস ল্যাব',
    credits: 1.5,
    type: 'Lab',
    semester: 'Summer 2026 (Semester 6)',
    academicYear: '2025-2026',
    teacher: 'Engr. Tasmia Zaman',
    teacherDesignation: 'Lecturer, Dept. of CSE',
    teacherEmail: 'tasmia.zaman@bu.edu.bd',
    room: 'Computer Lab 3, 3rd Floor',
    schedule: 'Mon 01:30 PM - 04:30 PM',
    totalClassesHeld: 14,
    presentCount: 14,
    absentCount: 0,
    attendancePercentage: 100,
    attendanceHistory: [
      { date: '19 Oct 2026', day: 'Monday', topic: 'MongoDB Aggregation Pipeline & Atlas Cloud', status: 'Present', timeSlot: '01:30 PM' },
      { date: '12 Oct 2026', day: 'Monday', topic: 'NoSQL Document Store & MongoDB CRUD', status: 'Present', timeSlot: '01:30 PM' },
      { date: '05 Oct 2026', day: 'Monday', topic: 'Triggers, Cursors & Stored Procedures in PostgreSQL', status: 'Present', timeSlot: '01:30 PM' },
      { date: '28 Sep 2026', day: 'Monday', topic: 'PL/SQL Functions & Transaction Locking Execution', status: 'Present', timeSlot: '01:30 PM' },
      { date: '21 Sep 2026', day: 'Monday', topic: 'Midterm Lab Exam: Complex Joins & Schema Design', status: 'Present', timeSlot: '01:30 PM' },
      { date: '14 Sep 2026', day: 'Monday', topic: 'Advanced SQL: Nested Queries & Aggregations', status: 'Present', timeSlot: '01:30 PM' },
      { date: '07 Sep 2026', day: 'Monday', topic: 'Table Constraints, Foreign Keys & Cascading Deletes', status: 'Present', timeSlot: '01:30 PM' },
    ],
    classTests: [
      {
        id: 'ct-1',
        name: 'Lab Test 1',
        date: '14 Sep 2026',
        syllabus: 'PostgreSQL Table Creation & DML Queries',
        totalMarks: 20,
        obtainedMarks: 19.5,
        highestMarks: 20,
        averageMarks: 16.2,
        isCounted: true,
      },
      {
        id: 'ct-2',
        name: 'Lab Test 2',
        date: '05 Oct 2026',
        syllabus: 'PL/pgSQL Functions, Triggers & Views',
        totalMarks: 20,
        obtainedMarks: 18.0,
        highestMarks: 20,
        averageMarks: 15.0,
        isCounted: true,
      },
    ],
    quizzes: [
      { id: 'q-1', title: 'Lab Viva 1', date: '07 Sep 2026', topic: 'SQL Query Optimization', totalMarks: 10, obtainedMarks: 9.0 },
    ],
    presentation: {
      topic: 'Full-Stack Database Project Demonstration: Campus ERP System',
      date: '19 Oct 2026',
      groupName: 'Group Alpha',
      totalMarks: 15,
      obtainedMarks: 14.5,
      evaluator: 'Engr. Tasmia Zaman',
      feedback: 'Working implementation with connection pooling and clean ORM integration.',
    },
    assignments: [
      {
        id: 'ass-1',
        title: 'Lab Report 1 to 5 Compilation',
        assignedDate: '01 Sep 2026',
        dueDate: '20 Sep 2026',
        totalMarks: 10,
        obtainedMarks: 10.0,
        submissionStatus: 'Submitted on Time',
      },
    ],
    marks: {
      attendance: { total: 10, obtained: 10.0, weight: 10 },
      classTest: { total: 20, obtained: 18.8, weight: 20, note: 'Lab evaluation practical' },
      presentation: { total: 15, obtained: 14.5, weight: 15 },
      quizzes: { total: 5, obtained: 4.5, weight: 5 },
      assignment: { total: 10, obtained: 10.0, weight: 10 },
      midtermExam: { total: 20, obtained: 18.5, weight: 20, examDate: '21 Sep 2026', highestInClass: 19.5 },
      totalPreMidterm: { total: 60, obtained: 57.3 },

      finalExam: { total: 40, obtained: 37.0, weight: 40, status: 'Admit Ready' },
      labViva: { total: 20, obtained: 19.0, weight: 20 },
      totalPostMidterm: { total: 40, obtained: 37.0 },

      grandTotal: { total: 100, obtained: 94.3 },
      projectedGrade: 'A+',
      gradePoint: 4.00,
    },
  },
  {
    id: 'cse-3103',
    code: 'CSE 3103',
    title: 'Operating Systems & System Architecture',
    bengaliTitle: 'অপারেটিং সিস্টেমস ও সিস্টেম আর্কিটেকচার',
    credits: 3.0,
    type: 'Theory',
    semester: 'Summer 2026 (Semester 6)',
    academicYear: '2025-2026',
    teacher: 'Prof. Rafiqul Islam',
    teacherDesignation: 'Professor & Head, Dept. of CSE',
    teacherEmail: 'rafiqul.islam@bu.edu.bd',
    room: 'Room 404, Building A',
    schedule: 'Mon 10:00 AM & Wed 01:30 PM',
    totalClassesHeld: 24,
    presentCount: 22,
    absentCount: 2,
    attendancePercentage: 92,
    attendanceHistory: [
      { date: '19 Oct 2026', day: 'Monday', topic: 'Virtual Memory & Page Replacement Algorithms (LRU)', status: 'Present', timeSlot: '10:00 AM' },
      { date: '14 Oct 2026', day: 'Wednesday', topic: 'Paging, Segmentation & Memory Management Units', status: 'Present', timeSlot: '01:30 PM' },
      { date: '12 Oct 2026', day: 'Monday', topic: 'Deadlock Avoidance: Banker’s Algorithm', status: 'Present', timeSlot: '10:00 AM' },
      { date: '07 Oct 2026', day: 'Wednesday', topic: 'Deadlock Characterization & Prevention Conditions', status: 'Absent', timeSlot: '01:30 PM' },
      { date: '05 Oct 2026', day: 'Monday', topic: 'Process Synchronization: Semaphores & Mutexes', status: 'Present', timeSlot: '10:00 AM' },
      { date: '30 Sep 2026', day: 'Wednesday', topic: 'Classic Synchronization: Dining Philosophers Problem', status: 'Present', timeSlot: '01:30 PM' },
    ],
    classTests: [
      {
        id: 'ct-1',
        name: 'Class Test 1',
        date: '15 Sep 2026',
        syllabus: 'CPU Scheduling Algorithms: FCFS, SJF, Round Robin',
        totalMarks: 20,
        obtainedMarks: 18.0,
        highestMarks: 20,
        averageMarks: 14.5,
        isCounted: true,
      },
      {
        id: 'ct-2',
        name: 'Class Test 2',
        date: '08 Oct 2026',
        syllabus: 'Deadlock Detection, Prevention & Banker Algorithm',
        totalMarks: 20,
        obtainedMarks: 17.5,
        highestMarks: 19,
        averageMarks: 13.9,
        isCounted: true,
      },
    ],
    quizzes: [
      { id: 'q-1', title: 'Quiz 1: CPU Scheduling', date: '08 Sep 2026', topic: 'Gantt Chart & Turnaround Time', totalMarks: 10, obtainedMarks: 9.0 },
    ],
    presentation: {
      topic: 'Comparative Analysis: Linux Monolithic Kernel vs Mach Microkernel',
      date: '10 Oct 2026',
      groupName: 'Kernel Team 2',
      totalMarks: 10,
      obtainedMarks: 9.0,
      evaluator: 'Prof. Rafiqul Islam',
      feedback: 'In-depth architectural comparison with good diagrammatic explanation.',
    },
    assignments: [
      {
        id: 'ass-1',
        title: 'Assignment 1: Multithreaded Matrix Multiplication in C',
        assignedDate: '05 Sep 2026',
        dueDate: '19 Sep 2026',
        totalMarks: 10,
        obtainedMarks: 9.5,
        submissionStatus: 'Submitted on Time',
      },
    ],
    marks: {
      attendance: { total: 10, obtained: 9.2, weight: 10 },
      classTest: { total: 15, obtained: 13.5, weight: 15, note: 'Average of CT 1 & 2' },
      presentation: { total: 10, obtained: 9.0, weight: 10 },
      quizzes: { total: 5, obtained: 4.5, weight: 5 },
      assignment: { total: 5, obtained: 4.8, weight: 5 },
      midtermExam: { total: 25, obtained: 21.0, weight: 25, examDate: '28 Sep 2026', highestInClass: 23.5 },
      totalPreMidterm: { total: 60, obtained: 53.0 },

      finalExam: { total: 40, obtained: 35.0, weight: 40, status: 'Admit Ready' },
      totalPostMidterm: { total: 40, obtained: 35.0 },

      grandTotal: { total: 100, obtained: 88.0 },
      projectedGrade: 'A',
      gradePoint: 3.75,
    },
  },
  {
    id: 'cse-3105',
    code: 'CSE 3105',
    title: 'Web Engineering & Full-Stack Application Design',
    bengaliTitle: 'ওয়েব ইঞ্জিনিয়ারিং ও ফুলস্ট্যাক ডেভেলপমেন্ট',
    credits: 3.0,
    type: 'Theory',
    semester: 'Summer 2026 (Semester 6)',
    academicYear: '2025-2026',
    teacher: 'Dr. Shahinur Rahman',
    teacherDesignation: 'Assistant Professor, Dept. of CSE',
    teacherEmail: 'shahinur.rahman@bu.edu.bd',
    room: 'Room 302, Building B',
    schedule: 'Sun 11:30 AM & Thu 09:30 AM',
    totalClassesHeld: 22,
    presentCount: 20,
    absentCount: 2,
    attendancePercentage: 91,
    attendanceHistory: [
      { date: '18 Oct 2026', day: 'Sunday', topic: 'State Management & JWT Authentication Architecture', status: 'Present', timeSlot: '11:30 AM' },
      { date: '15 Oct 2026', day: 'Thursday', topic: 'RESTful API Standards & Middleware Chains', status: 'Present', timeSlot: '09:30 AM' },
      { date: '11 Oct 2026', day: 'Sunday', topic: 'Server-Side Rendering vs Client-Side Hydration', status: 'Present', timeSlot: '11:30 AM' },
      { date: '08 Oct 2026', day: 'Thursday', topic: 'Component Lifecycle & React Hooks Deep Dive', status: 'Absent', timeSlot: '09:30 AM' },
    ],
    classTests: [
      {
        id: 'ct-1',
        name: 'Class Test 1',
        date: '12 Sep 2026',
        syllabus: 'Modern JavaScript (ES6+), DOM Manipulation, Event Loop',
        totalMarks: 20,
        obtainedMarks: 19.5,
        highestMarks: 20,
        averageMarks: 16.0,
        isCounted: true,
      },
      {
        id: 'ct-2',
        name: 'Class Test 2',
        date: '06 Oct 2026',
        syllabus: 'React Core, Props, Hooks & Tailwind Design Systems',
        totalMarks: 20,
        obtainedMarks: 19.0,
        highestMarks: 20,
        averageMarks: 15.5,
        isCounted: true,
      },
    ],
    quizzes: [
      { id: 'q-1', title: 'Quiz 1: HTTP Protocols', date: '04 Sep 2026', topic: 'HTTP Headers, Methods & Status Codes', totalMarks: 10, obtainedMarks: 10.0 },
    ],
    presentation: {
      topic: 'Microservices vs Monolith Architecture: Scaling University Portals',
      date: '11 Oct 2026',
      groupName: 'WebDev Group 1',
      totalMarks: 10,
      obtainedMarks: 9.8,
      evaluator: 'Dr. Shahinur Rahman',
      feedback: 'Outstanding presentation with live interactive demo.',
    },
    assignments: [
      {
        id: 'ass-1',
        title: 'Assignment 1: Responsive Single Page Application with Tailwind',
        assignedDate: '06 Sep 2026',
        dueDate: '20 Sep 2026',
        totalMarks: 10,
        obtainedMarks: 10.0,
        submissionStatus: 'Submitted on Time',
      },
    ],
    marks: {
      attendance: { total: 10, obtained: 9.1, weight: 10 },
      classTest: { total: 15, obtained: 14.5, weight: 15, note: 'Scaled from best performances' },
      presentation: { total: 10, obtained: 9.8, weight: 10 },
      quizzes: { total: 5, obtained: 5.0, weight: 5 },
      assignment: { total: 5, obtained: 5.0, weight: 5 },
      midtermExam: { total: 25, obtained: 23.5, weight: 25, examDate: '01 Oct 2026', highestInClass: 24.5 },
      totalPreMidterm: { total: 60, obtained: 57.9 },

      finalExam: { total: 40, obtained: 37.5, weight: 40, status: 'Admit Ready' },
      totalPostMidterm: { total: 40, obtained: 37.5 },

      grandTotal: { total: 100, obtained: 95.4 },
      projectedGrade: 'A+',
      gradePoint: 4.00,
    },
  },
  {
    id: 'math-3107',
    code: 'MATH 3107',
    title: 'Numerical Methods & Computational Statistics',
    bengaliTitle: 'নিউমেরিক্যাল মেথডস ও স্ট্যাটিস্টিকস',
    credits: 3.0,
    type: 'Theory',
    semester: 'Summer 2026 (Semester 6)',
    academicYear: '2025-2026',
    teacher: 'Dr. Anwarul Haque',
    teacherDesignation: 'Professor, Dept. of Mathematics',
    teacherEmail: 'anwarul.haque@bu.edu.bd',
    room: 'Room 205, Science Complex',
    schedule: 'Sat 08:30 AM & Wed 11:30 AM',
    totalClassesHeld: 24,
    presentCount: 21,
    absentCount: 3,
    attendancePercentage: 87.5,
    attendanceHistory: [
      { date: '17 Oct 2026', day: 'Saturday', topic: 'Runge-Kutta 4th Order for Ordinary Differential Equations', status: 'Present', timeSlot: '08:30 AM' },
      { date: '14 Oct 2026', day: 'Wednesday', topic: 'Euler & Modified Euler Methods for ODEs', status: 'Present', timeSlot: '11:30 AM' },
      { date: '10 Oct 2026', day: 'Saturday', topic: 'Numerical Integration: Simpson’s 1/3 and 3/8 Rule', status: 'Absent', timeSlot: '08:30 AM' },
      { date: '07 Oct 2026', day: 'Wednesday', topic: 'Trapezoidal Rule & Romberg Integration', status: 'Present', timeSlot: '11:30 AM' },
    ],
    classTests: [
      {
        id: 'ct-1',
        name: 'Class Test 1',
        date: '16 Sep 2026',
        syllabus: 'Root Finding: Bisection, Newton-Raphson, Regula Falsi',
        totalMarks: 20,
        obtainedMarks: 18.0,
        highestMarks: 20,
        averageMarks: 14.8,
        isCounted: true,
      },
      {
        id: 'ct-2',
        name: 'Class Test 2',
        date: '07 Oct 2026',
        syllabus: 'Linear Systems: Gauss Elimination & LU Decomposition',
        totalMarks: 20,
        obtainedMarks: 17.5,
        highestMarks: 20,
        averageMarks: 13.5,
        isCounted: true,
      },
    ],
    quizzes: [
      { id: 'q-1', title: 'Quiz 1: Error Analysis', date: '09 Sep 2026', topic: 'Absolute, Relative & Round-off Errors', totalMarks: 10, obtainedMarks: 8.5 },
    ],
    presentation: {
      topic: 'Monte Carlo Simulations in Probability & Risk Assessment',
      date: '12 Oct 2026',
      groupName: 'Math Group 3',
      totalMarks: 10,
      obtainedMarks: 9.0,
      evaluator: 'Dr. Anwarul Haque',
      feedback: 'Well-structured statistical model with practical simulation runs.',
    },
    assignments: [
      {
        id: 'ass-1',
        title: 'Assignment 1: Implementation of Interpolation Polynomials in Python',
        assignedDate: '08 Sep 2026',
        dueDate: '22 Sep 2026',
        totalMarks: 10,
        obtainedMarks: 9.0,
        submissionStatus: 'Submitted on Time',
      },
    ],
    marks: {
      attendance: { total: 10, obtained: 8.75, weight: 10 },
      classTest: { total: 15, obtained: 13.5, weight: 15, note: 'Class test performance' },
      presentation: { total: 10, obtained: 9.0, weight: 10 },
      quizzes: { total: 5, obtained: 4.25, weight: 5 },
      assignment: { total: 5, obtained: 4.5, weight: 5 },
      midtermExam: { total: 25, obtained: 21.5, weight: 25, examDate: '30 Sep 2026', highestInClass: 24.0 },
      totalPreMidterm: { total: 60, obtained: 52.5 },

      finalExam: { total: 40, obtained: 34.5, weight: 40, status: 'Admit Ready' },
      totalPostMidterm: { total: 40, obtained: 34.5 },

      grandTotal: { total: 100, obtained: 87.0 },
      projectedGrade: 'A',
      gradePoint: 3.75,
    },
  },
];
