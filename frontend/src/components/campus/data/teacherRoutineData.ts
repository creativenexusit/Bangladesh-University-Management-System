export interface TeacherProfile {
  id: string;
  name: string;
  designation: string;
  department: string;
  deptCode: string;
  initials: string;
  email: string;
  phone: string;
  room: string;
  building: string;
  totalCreditHours: number;
  totalLecturesPerWeek: number;
  consultationHours: string;
  avatarBg: string;
}

export interface TeacherClassSlot {
  id: string;
  day: string;
  time: string;
  startTime: string;
  endTime: string;
  duration: string;
  courseCode: string;
  courseTitle: string;
  type: 'Theory' | 'Lab' | 'Tutorial';
  credits: number;
  deptCode: string;
  batch: string;
  batchNumber: number;
  section: string;
  room: string;
  building: string;
  studentsCount: number;
  status: 'Completed' | 'Live Now' | 'Upcoming';
  crName: string;
  crPhone: string;
  topic: string;
  isProxy?: boolean;
  proxyNotes?: string;
}

export interface FreeBreakPeriod {
  startTime: string;
  endTime: string;
  duration: string;
  label: string;
  location: string;
}

// Full directory of Teachers across BU Departments
export const FACULTY_DIRECTORY: TeacherProfile[] = [
  {
    id: 't-ri',
    name: 'Prof. Rafiqul Islam',
    designation: 'Professor & Head of Department',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    initials: 'RI',
    email: 'rafiqul.islam@dailycampus.edu',
    phone: '+880 1715-667788',
    room: 'Room 502',
    building: 'Academic Building (Main)',
    totalCreditHours: 15,
    totalLecturesPerWeek: 8,
    consultationHours: 'Sun & Tue: 10:40 AM - 01:00 PM',
    avatarBg: '#7c3aed',
  },
  {
    id: 't-kh',
    name: 'Dr. Kamrul Hasan',
    designation: 'Associate Professor & Batch Coordinator',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    initials: 'KH',
    email: 'kamrul.hasan@dailycampus.edu',
    phone: '+880 1912-345678',
    room: 'Room 506',
    building: 'Academic Building (Main)',
    totalCreditHours: 18,
    totalLecturesPerWeek: 9,
    consultationHours: 'Mon & Wed: 11:30 AM - 01:30 PM',
    avatarBg: '#0284c7',
  },
  {
    id: 't-ti',
    name: 'Dr. Tariqul Islam',
    designation: 'Professor & Dean of Engineering',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    initials: 'TI',
    email: 'tariqul.cse@dailycampus.edu',
    phone: '+880 1711-223344',
    room: 'Room 501',
    building: 'Faculty Tower',
    totalCreditHours: 12,
    totalLecturesPerWeek: 6,
    consultationHours: 'Sun & Thu: 01:30 PM - 03:30 PM',
    avatarBg: '#059669',
  },
  {
    id: 't-sr',
    name: 'Dr. Shahinur Rahman',
    designation: 'Associate Professor',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    initials: 'SR',
    email: 'shahinur.cse@dailycampus.edu',
    phone: '+880 1713-445566',
    room: 'Room 507',
    building: 'Academic Building (Main)',
    totalCreditHours: 16.5,
    totalLecturesPerWeek: 8,
    consultationHours: 'Tue & Thu: 10:00 AM - 12:00 PM',
    avatarBg: '#d97706',
  },
  {
    id: 't-tz',
    name: 'Tasmia Zaman',
    designation: 'Senior Lecturer',
    department: 'Computer Science & Engineering',
    deptCode: 'CSE',
    initials: 'TZ',
    email: 'tasmia.zaman@dailycampus.edu',
    phone: '+880 1623-112233',
    room: 'Room 508',
    building: 'Academic Building (Main)',
    totalCreditHours: 18,
    totalLecturesPerWeek: 10,
    consultationHours: 'Everyday: 02:00 PM - 03:30 PM',
    avatarBg: '#db2777',
  },
  {
    id: 't-az',
    name: 'Dr. Asaduzzaman',
    designation: 'Professor & Head',
    department: 'Electrical & Electronic Engineering',
    deptCode: 'EEE',
    initials: 'AZ',
    email: 'asaduzzaman@dailycampus.edu',
    phone: '+880 1718-990011',
    room: 'Room 401',
    building: 'Engineering Complex',
    totalCreditHours: 15,
    totalLecturesPerWeek: 7,
    consultationHours: 'Sun & Wed: 11:30 AM - 01:00 PM',
    avatarBg: '#4f46e5',
  },
  {
    id: 't-mr',
    name: 'Prof. Mizanur Rahman',
    designation: 'Professor & Dean',
    department: 'Business Administration (BBA)',
    deptCode: 'BBA',
    initials: 'MR',
    email: 'mizanur.bba@dailycampus.edu',
    phone: '+880 1714-556677',
    room: 'Room 301',
    building: 'Business Faculty Building',
    totalCreditHours: 12,
    totalLecturesPerWeek: 6,
    consultationHours: 'Mon & Thu: 12:00 PM - 02:00 PM',
    avatarBg: '#0d9488',
  },
  {
    id: 't-fy',
    name: 'Ar. Farhana Yeasmin',
    designation: 'Associate Professor & Head',
    department: 'Architecture',
    deptCode: 'Arch',
    initials: 'FY',
    email: 'farhana.arch@dailycampus.edu',
    phone: '+880 1716-778899',
    room: 'Studio 601',
    building: 'Architecture Studio Wing',
    totalCreditHours: 18,
    totalLecturesPerWeek: 6,
    consultationHours: 'Tue & Thu: 02:00 PM - 04:30 PM',
    avatarBg: '#e11d48',
  },
  {
    id: 't-ns',
    name: 'Dr. Nazneen Sultana',
    designation: 'Professor & Head',
    department: 'Pharmacy',
    deptCode: 'Pharm',
    initials: 'NS',
    email: 'nazneen.pharm@dailycampus.edu',
    phone: '+880 1719-223388',
    room: 'Lab 204',
    building: 'Health & Science Building',
    totalCreditHours: 16.5,
    totalLecturesPerWeek: 8,
    consultationHours: 'Sun & Tue: 01:00 PM - 03:00 PM',
    avatarBg: '#16a34a',
  },
  {
    id: 't-ah',
    name: 'Barrister Aminul Huq',
    designation: 'Associate Professor & Head',
    department: 'Law & Human Rights',
    deptCode: 'Law',
    initials: 'AH',
    email: 'aminul.law@dailycampus.edu',
    phone: '+880 1711-889900',
    room: 'Room 702',
    building: 'Arts & Law Complex',
    totalCreditHours: 15,
    totalLecturesPerWeek: 7,
    consultationHours: 'Mon & Wed: 10:30 AM - 12:30 PM',
    avatarBg: '#9333ea',
  },
];

// Helper to generate a realistic weekly schedule for a teacher
export const getTeacherWeeklySchedule = (teacherId: string): Record<string, TeacherClassSlot[]> => {
  const teacher = FACULTY_DIRECTORY.find((t) => t.id === teacherId) || FACULTY_DIRECTORY[0];
  const dept = teacher.deptCode;

  // Customized slot templates based on department & teacher
  if (teacher.id === 't-ri' || teacher.initials === 'RI') {
    return {
      Saturday: [
        {
          id: 'ri-sat-1',
          day: 'Saturday',
          time: '10:00 AM - 11:30 AM',
          startTime: '10:00 AM',
          endTime: '11:30 AM',
          duration: '90 mins',
          courseCode: 'CSE 4900',
          courseTitle: 'Senior Capstone & Research Advisory',
          type: 'Tutorial',
          credits: 3.0,
          deptCode: 'CSE',
          batch: 'Batch 50',
          batchNumber: 50,
          section: 'Section A',
          room: 'Room 502',
          building: 'Academic Building',
          studentsCount: 28,
          status: 'Completed',
          crName: 'Tanvir Hossain (CR)',
          crPhone: '+880 1711-224455',
          topic: 'Capstone Project Proposal Evaluation & Thesis Review',
        },
      ],
      Sunday: [
        {
          id: 'ri-sun-1',
          day: 'Sunday',
          time: '08:00 AM - 09:20 AM',
          startTime: '08:00 AM',
          endTime: '09:20 AM',
          duration: '80 mins',
          courseCode: 'CSE 2101',
          courseTitle: 'Data Structures & Algorithms',
          type: 'Theory',
          credits: 3.0,
          deptCode: 'CSE',
          batch: 'Batch 56',
          batchNumber: 56,
          section: 'Section A',
          room: 'Room 1002 CSE',
          building: 'Academic Building',
          studentsCount: 48,
          status: 'Completed',
          crName: 'Tanvir Hasan (CR)',
          crPhone: '+880 1712-345678',
          topic: 'Lecture 11: Priority Queues & Binary Heap Implementation',
        },
        {
          id: 'ri-sun-2',
          day: 'Sunday',
          time: '10:40 AM - 12:00 PM',
          startTime: '10:40 AM',
          endTime: '12:00 PM',
          duration: '80 mins',
          courseCode: 'CSE 3201',
          courseTitle: 'Compiler Construction',
          type: 'Theory',
          credits: 3.0,
          deptCode: 'CSE',
          batch: 'Batch 52',
          batchNumber: 52,
          section: 'Section A',
          room: 'Room 1006 CSE',
          building: 'Academic Building',
          studentsCount: 42,
          status: 'Upcoming',
          crName: 'Sadia Rahman (CR)',
          crPhone: '+880 1714-778899',
          topic: 'Lecture 18: Top-Down LL(1) Parsing Table Construction',
        },
      ],
      Monday: [
        {
          id: 'ri-mon-1',
          day: 'Monday',
          time: '09:20 AM - 10:40 AM',
          startTime: '09:20 AM',
          endTime: '10:40 AM',
          duration: '80 mins',
          courseCode: 'CSE 2101',
          courseTitle: 'Data Structures & Algorithms',
          type: 'Theory',
          credits: 3.0,
          deptCode: 'CSE',
          batch: 'Batch 56',
          batchNumber: 56,
          section: 'Section B',
          room: 'Room 1004 CSE',
          building: 'Academic Building',
          studentsCount: 46,
          status: 'Completed',
          crName: 'Mahir Faisal (CR)',
          crPhone: '+880 1715-998877',
          topic: 'Lecture 11: Priority Queues & Heapsort Analysis',
        },
        {
          id: 'ri-mon-2',
          day: 'Monday',
          time: '11:30 AM - 01:00 PM',
          startTime: '11:30 AM',
          endTime: '01:00 PM',
          duration: '90 mins',
          courseCode: 'CSE 3201',
          courseTitle: 'Compiler Construction',
          type: 'Theory',
          credits: 3.0,
          deptCode: 'CSE',
          batch: 'Batch 52',
          batchNumber: 52,
          section: 'Section B',
          room: 'Room 1008 CSE',
          building: 'Campus Tower',
          studentsCount: 39,
          status: 'Upcoming',
          crName: 'Nafis Ahmed (CR)',
          crPhone: '+880 1718-445566',
          topic: 'Lecture 18: Syntax Directed Translation Schemes',
        },
      ],
      Tuesday: [
        {
          id: 'ri-tue-1',
          day: 'Tuesday',
          time: '08:00 AM - 09:20 AM',
          startTime: '08:00 AM',
          endTime: '09:20 AM',
          duration: '80 mins',
          courseCode: 'CSE 2101',
          courseTitle: 'Data Structures & Algorithms',
          type: 'Theory',
          credits: 3.0,
          deptCode: 'CSE',
          batch: 'Batch 56',
          batchNumber: 56,
          section: 'Section A',
          room: 'Room 1002 CSE',
          building: 'Academic Building',
          studentsCount: 48,
          status: 'Live Now',
          crName: 'Tanvir Hasan (CR)',
          crPhone: '+880 1712-345678',
          topic: 'Lecture 12: Balanced Search Trees & AVL Rotations',
        },
        {
          id: 'ri-tue-2',
          day: 'Tuesday',
          time: '09:20 AM - 10:40 AM',
          startTime: '09:20 AM',
          endTime: '10:40 AM',
          duration: '80 mins',
          courseCode: 'CSE 2102',
          courseTitle: 'Data Structures Lab Practice',
          type: 'Lab',
          credits: 1.5,
          deptCode: 'CSE',
          batch: 'Batch 56',
          batchNumber: 56,
          section: 'Section A',
          room: 'Software Lab 301',
          building: 'Campus Tower (3rd Floor)',
          studentsCount: 48,
          status: 'Upcoming',
          crName: 'Tanvir Hasan (CR)',
          crPhone: '+880 1712-345678',
          topic: 'Lab Assessment 3: Red-Black Tree Implementation in C++',
        },
        {
          id: 'ri-tue-3',
          day: 'Tuesday',
          time: '01:30 PM - 02:50 PM',
          startTime: '01:30 PM',
          endTime: '02:50 PM',
          duration: '80 mins',
          courseCode: 'CSE 3201',
          courseTitle: 'Compiler Construction',
          type: 'Theory',
          credits: 3.0,
          deptCode: 'CSE',
          batch: 'Batch 52',
          batchNumber: 52,
          section: 'Section A',
          room: 'Room 1006 CSE',
          building: 'Academic Building',
          studentsCount: 42,
          status: 'Upcoming',
          crName: 'Sadia Rahman (CR)',
          crPhone: '+880 1714-778899',
          topic: 'Lecture 19: Bottom-Up LR(0) and SLR(1) Item Sets',
        },
      ],
      Wednesday: [
        {
          id: 'ri-wed-1',
          day: 'Wednesday',
          time: '09:20 AM - 10:40 AM',
          startTime: '09:20 AM',
          endTime: '10:40 AM',
          duration: '80 mins',
          courseCode: 'CSE 3201',
          courseTitle: 'Compiler Construction',
          type: 'Theory',
          credits: 3.0,
          deptCode: 'CSE',
          batch: 'Batch 52',
          batchNumber: 52,
          section: 'Section B',
          room: 'Room 1006 CSE',
          building: 'Academic Building',
          studentsCount: 40,
          status: 'Upcoming',
          crName: 'Nafis Ahmed (CR)',
          crPhone: '+880 1718-445566',
          topic: 'Lecture 19: Bottom-Up LR Parsing & Handle Pruning',
        },
        {
          id: 'ri-wed-2',
          day: 'Wednesday',
          time: '10:40 AM - 12:00 PM',
          startTime: '10:40 AM',
          endTime: '12:00 PM',
          duration: '80 mins',
          courseCode: 'CSE 2101',
          courseTitle: 'Data Structures & Algorithms',
          type: 'Theory',
          credits: 3.0,
          deptCode: 'CSE',
          batch: 'Batch 56',
          batchNumber: 56,
          section: 'Section B',
          room: 'Room 1004 CSE',
          building: 'Academic Building',
          studentsCount: 46,
          status: 'Upcoming',
          crName: 'Mahir Faisal (CR)',
          crPhone: '+880 1715-998877',
          topic: 'Lecture 12: AVL Tree Balance Factors & Rotations',
        },
      ],
      Thursday: [
        {
          id: 'ri-thu-1',
          day: 'Thursday',
          time: '08:00 AM - 10:00 AM',
          startTime: '08:00 AM',
          endTime: '10:00 AM',
          duration: '120 mins',
          courseCode: 'CSE 2102',
          courseTitle: 'Data Structures Lab Practice',
          type: 'Lab',
          credits: 1.5,
          deptCode: 'CSE',
          batch: 'Batch 56',
          batchNumber: 56,
          section: 'Section B',
          room: 'Software Lab 302',
          building: 'Campus Tower (3rd Floor)',
          studentsCount: 46,
          status: 'Upcoming',
          crName: 'Mahir Faisal (CR)',
          crPhone: '+880 1715-998877',
          topic: 'Hands-on Lab: Graph Traversal (BFS & DFS) with Adjacency Matrix',
        },
        {
          id: 'ri-thu-2',
          day: 'Thursday',
          time: '11:30 AM - 01:00 PM',
          startTime: '11:30 AM',
          endTime: '01:00 PM',
          duration: '90 mins',
          courseCode: 'CSE 4900',
          courseTitle: 'Senior Capstone & Final Thesis Defense',
          type: 'Tutorial',
          credits: 3.0,
          deptCode: 'CSE',
          batch: 'Batch 50',
          batchNumber: 50,
          section: 'Section B',
          room: 'Seminar Hall 501',
          building: 'Academic Building',
          studentsCount: 30,
          status: 'Upcoming',
          crName: 'Farhan Ali (CR)',
          crPhone: '+880 1719-334455',
          topic: 'Capstone Phase 2 Interim Evaluation & System Demo',
        },
      ],
    };
  }

  // Generic dynamic schedule generator for any other teacher in the directory
  const days = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
  const result: Record<string, TeacherClassSlot[]> = {};

  const courses = [
    { code: `${dept} 2101`, title: 'Core Departmental Theory I', type: 'Theory' as const, cr: 3.0 },
    { code: `${dept} 2102`, title: 'Practical Laboratory I', type: 'Lab' as const, cr: 1.5 },
    { code: `${dept} 3101`, title: 'Advanced Systems & Design', type: 'Theory' as const, cr: 3.0 },
    { code: `${dept} 4101`, title: 'Specialized Topic & Analysis', type: 'Theory' as const, cr: 3.0 },
  ];

  days.forEach((day, dIdx) => {
    if (day === 'Saturday' && dIdx % 2 !== 0) {
      result[day] = [];
      return;
    }

    const slots: TeacherClassSlot[] = [];
    const batchNum = 56 - (dIdx % 3) * 2;
    const secLetter = dIdx % 2 === 0 ? 'A' : 'B';
    const c1 = courses[dIdx % courses.length];
    const c2 = courses[(dIdx + 1) % courses.length];

    slots.push({
      id: `${teacher.id}-${day}-1`,
      day,
      time: '08:30 AM - 10:00 AM',
      startTime: '08:30 AM',
      endTime: '10:00 AM',
      duration: '90 mins',
      courseCode: c1.code,
      courseTitle: c1.title,
      type: c1.type,
      credits: c1.cr,
      deptCode: dept,
      batch: `Batch ${batchNum}`,
      batchNumber: batchNum,
      section: `Section ${secLetter}`,
      room: `Room ${1000 + (batchNum % 10) * 2} ${dept}`,
      building: 'Main Academic Building',
      studentsCount: 45,
      status: day === 'Tuesday' ? 'Live Now' : dIdx < 3 ? 'Completed' : 'Upcoming',
      crName: 'Tanvir Hasan (CR)',
      crPhone: '+880 1712-345678',
      topic: `Lecture ${dIdx * 3 + 2}: Fundamental Principles & Case Studies`,
    });

    if (day !== 'Saturday') {
      slots.push({
        id: `${teacher.id}-${day}-2`,
        day,
        time: '11:30 AM - 01:00 PM',
        startTime: '11:30 AM',
        endTime: '01:00 PM',
        duration: '90 mins',
        courseCode: c2.code,
        courseTitle: c2.title,
        type: c2.type,
        credits: c2.cr,
        deptCode: dept,
        batch: `Batch ${batchNum + 1}`,
        batchNumber: batchNum + 1,
        section: 'Section A',
        room: `Lab ${301 + (dIdx % 3)}`,
        building: 'Campus Tower',
        studentsCount: 42,
        status: 'Upcoming',
        crName: 'Sadia Rahman (CR)',
        crPhone: '+880 1714-778899',
        topic: `Lecture ${dIdx * 3 + 3}: Practice Session & Applied Methodologies`,
      });
    }

    result[day] = slots;
  });

  return result;
};

// Calculate free consultation breaks between slots
export const calculateFreeBreaks = (slots: TeacherClassSlot[]): FreeBreakPeriod[] => {
  if (slots.length <= 1) return [];

  const breaks: FreeBreakPeriod[] = [];
  // Hardcoded breaks matching standard university schedule
  if (slots.length >= 2) {
    breaks.push({
      startTime: '10:00 AM',
      endTime: '11:30 AM',
      duration: '1h 30m',
      label: 'Free Period / Student Consultation & Office Hours',
      location: 'Faculty Office',
    });
  }
  return breaks;
};
