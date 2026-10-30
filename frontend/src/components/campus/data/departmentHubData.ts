export interface ClassRepresentative {
  id: string;
  name: string;
  phone: string;
  role: 'CR 1' | 'CR 2' | 'Male CR' | 'Female CR';
  studentId?: string;
}

export interface DepartmentTeacher {
  id: string;
  name: string;
  designation: string;
  initials: string;
  email: string;
  phone: string;
  room: string;
  specialization: string;
  courses: string[];
}

export interface CurriculumCourseItem {
  code: string;
  title: string;
  credit: number;
  type: 'Theory' | 'Lab';
  prerequisite?: string;
}

export interface CurriculumSemesterItem {
  semesterNumber: number;
  semesterName: string;
  term: 'Spring' | 'Fall' | 'Summer';
  totalCredits: number;
  courses: CurriculumCourseItem[];
}

export interface DepartmentBatchItem {
  batchNumber: number;
  name: string;
  currentSemester: string;
  totalStudents: number;
  sections: string[];
  advisorName: string;
  crs?: ClassRepresentative[];
}

export interface DepartmentOfficeStaff {
  id: string;
  name: string;
  designation: string;
  phone: string;
  email: string;
  room: string;
  dutyTime: string;
}

export interface DepartmentOfficeInfo {
  officeRoom: string;
  building: string;
  contactEmail: string;
  contactPhone: string;
  officeHours: string;
  staff: DepartmentOfficeStaff[];
}

export interface DepartmentEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  category: 'Workshop' | 'Seminar' | 'Contest' | 'Fest' | 'Webinar';
  status: 'Upcoming' | 'Ongoing' | 'Completed';
  speaker?: string;
  description: string;
}

export interface ClubCommitteeMember {
  id: string;
  name: string;
  designation: string; // e.g. President, Vice President, General Secretary, etc.
  studentId: string;
  batch: string;
  phone: string;
  email?: string;
  avatarInitials: string;
}

export interface DepartmentClub {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  foundedYear: string;
  advisorName: string;
  presidentName: string;
  totalMembers: number;
  committeeTerm: string; // e.g. "2026-2027 (Running Executive Committee)"
  executiveCommittee: ClubCommitteeMember[];
  activities: string[];
}

export interface DepartmentHubItem {
  id: string; // e.g. 'cse'
  code: string; // e.g. 'CSE'
  name: string; // 'Computer Science & Engineering'
  fullName: string; // 'Department of Computer Science & Engineering'
  bengaliName: string;
  facultyCategory: 'engineering' | 'business' | 'arts_law' | 'health_science';
  facultyName: string;
  degreeTitle: string;
  headName: string;
  headTitle: string;
  headEmail: string;
  headPhone: string;
  officeRoom: string;
  totalCredits: number;
  totalSemesters: number;
  systemType: 'Bi-Semester (4-Year)' | 'Tri-Semester (4-Year)' | '5-Year Professional';
  teachers: DepartmentTeacher[];
  curriculum: CurriculumSemesterItem[];
  batches: DepartmentBatchItem[];
  offices?: DepartmentOfficeInfo;
  events?: DepartmentEvent[];
  clubs?: DepartmentClub[];
}

export const BU_DEPARTMENTS_DATA: DepartmentHubItem[] = [
  {
    id: 'cse',
    code: 'CSE',
    name: 'CSE',
    fullName: 'Department of Computer Science & Engineering',
    bengaliName: 'কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং বিভাগ',
    facultyCategory: 'engineering',
    facultyName: 'Faculty of Science & Engineering',
    degreeTitle: 'B.Sc. in Computer Science & Engineering (UGC Approved)',
    headName: 'Dr. Tariqul Islam',
    headTitle: 'Head of Department & Professor',
    headEmail: 'tariqul.cse@dailycampus.edu',
    headPhone: '+880 1711-223344',
    officeRoom: 'Room 501, 5th Floor, Main Building',
    totalCredits: 148,
    totalSemesters: 8,
    systemType: 'Bi-Semester (4-Year)',
    teachers: [
      {
        id: 't-1',
        name: 'Dr. Tariqul Islam',
        designation: 'Head of Department & Professor',
        initials: 'TI',
        email: 'tariqul.cse@dailycampus.edu',
        phone: '01711-223344',
        room: 'Room 501',
        specialization: 'Distributed Systems & Network Architecture',
        courses: ['CSE 4101: Distributed Computing', 'CSE 4900: Senior Capstone'],
      },
      {
        id: 't-2',
        name: 'Dr. Rahim Ahmed',
        designation: 'Associate Professor',
        initials: 'RA',
        email: 'rahim.ahmed@dailycampus.edu',
        phone: '01811-998877',
        room: 'Room 504',
        specialization: 'Artificial Intelligence & Neural Networks',
        courses: ['CSE 3105: Artificial Intelligence', 'CSE 2101: Data Structures & Algorithms'],
      },
      {
        id: 't-3',
        name: 'Dr. Kamrul Hasan',
        designation: 'Assistant Professor & Coordinator',
        initials: 'KH',
        email: 'kamrul.hasan@dailycampus.edu',
        phone: '01912-345678',
        room: 'Room 506',
        specialization: 'Relational Database Engineering & Big Data',
        courses: ['CSE 3101: Database Management Systems', 'CSE 3102: DBMS Lab Practice'],
      },
      {
        id: 't-4',
        name: 'Prof. Rafiqul Islam',
        designation: 'Professor',
        initials: 'RI',
        email: 'rafiqul.islam@dailycampus.edu',
        phone: '01715-667788',
        room: 'Room 502',
        specialization: 'Compiler Design & Theory of Computation',
        courses: ['CSE 3201: Compiler Construction', 'CSE 2205: Discrete Mathematics'],
      },
      {
        id: 't-5',
        name: 'Tasmia Zaman',
        designation: 'Senior Lecturer',
        initials: 'TZ',
        email: 'tasmia.zaman@dailycampus.edu',
        phone: '01623-112233',
        room: 'Room 508',
        specialization: 'Software Engineering & Object-Oriented Design',
        courses: ['CSE 1201: Object Oriented Programming', 'CSE 1202: OOP Lab in Java'],
      },
    ],
    curriculum: [
      {
        semesterNumber: 1,
        semesterName: '1st Year 1st Semester',
        term: 'Spring',
        totalCredits: 18.5,
        courses: [
          { code: 'CSE 1101', title: 'Structured Programming Language', credit: 3.0, type: 'Theory' },
          { code: 'CSE 1102', title: 'Programming Language Lab (C)', credit: 1.5, type: 'Lab' },
          { code: 'MATH 1101', title: 'Differential Calculus & Geometry', credit: 3.0, type: 'Theory' },
          { code: 'PHY 1101', title: 'Physics (Mechanics & Heat)', credit: 3.0, type: 'Theory' },
          { code: 'PHY 1102', title: 'Physics Practical Lab', credit: 1.5, type: 'Lab' },
          { code: 'ENG 1101', title: 'English Reading & Writing Skills', credit: 3.0, type: 'Theory' },
          { code: 'EEE 1105', title: 'Basic Electrical Engineering', credit: 3.0, type: 'Theory' },
          { code: 'EEE 1106', title: 'Basic Electrical Engineering Lab', credit: 1.5, type: 'Lab' },
        ],
      },
      {
        semesterNumber: 2,
        semesterName: '1st Year 2nd Semester',
        term: 'Fall',
        totalCredits: 18.0,
        courses: [
          { code: 'CSE 1201', title: 'Object Oriented Programming (Java/C++)', credit: 3.0, type: 'Theory', prerequisite: 'CSE 1101' },
          { code: 'CSE 1202', title: 'OOP Practical Laboratory', credit: 1.5, type: 'Lab' },
          { code: 'MATH 1201', title: 'Integral Calculus & Differential Equations', credit: 3.0, type: 'Theory' },
          { code: 'EEE 1207', title: 'Electronic Devices & Circuits', credit: 3.0, type: 'Theory' },
          { code: 'EEE 1208', title: 'Electronics Lab Practice', credit: 1.5, type: 'Lab' },
          { code: 'HUM 1201', title: 'Bangladesh Studies & History', credit: 3.0, type: 'Theory' },
          { code: 'CSE 1205', title: 'Discrete Mathematics', credit: 3.0, type: 'Theory' },
        ],
      },
      {
        semesterNumber: 3,
        semesterName: '2nd Year 1st Semester',
        term: 'Spring',
        totalCredits: 19.5,
        courses: [
          { code: 'CSE 2101', title: 'Data Structures & Algorithms', credit: 3.0, type: 'Theory', prerequisite: 'CSE 1201' },
          { code: 'CSE 2102', title: 'Data Structures Lab', credit: 1.5, type: 'Lab' },
          { code: 'CSE 2103', title: 'Digital Logic Design', credit: 3.0, type: 'Theory' },
          { code: 'CSE 2104', title: 'Digital Logic Design Lab', credit: 1.5, type: 'Lab' },
          { code: 'MATH 2101', title: 'Linear Algebra & Matrices', credit: 3.0, type: 'Theory' },
          { code: 'CSE 2107', title: 'Algorithm Analysis & Design', credit: 3.0, type: 'Theory' },
          { code: 'CSE 2108', title: 'Algorithm Analysis Lab', credit: 1.5, type: 'Lab' },
          { code: 'HUM 2101', title: 'Economics for Engineers', credit: 3.0, type: 'Theory' },
        ],
      },
      {
        semesterNumber: 4,
        semesterName: '2nd Year 2nd Semester',
        term: 'Fall',
        totalCredits: 18.0,
        courses: [
          { code: 'CSE 2201', title: 'Theory of Computation', credit: 3.0, type: 'Theory' },
          { code: 'CSE 2203', title: 'Microprocessors & Microcontrollers', credit: 3.0, type: 'Theory' },
          { code: 'CSE 2204', title: 'Microprocessor Hardware Lab', credit: 1.5, type: 'Lab' },
          { code: 'CSE 2207', title: 'Computer Architecture & Organization', credit: 3.0, type: 'Theory' },
          { code: 'STAT 2201', title: 'Applied Probability & Statistics', credit: 3.0, type: 'Theory' },
          { code: 'CSE 2209', title: 'Numerical Methods for Engineers', credit: 3.0, type: 'Theory' },
          { code: 'CSE 2210', title: 'Numerical Methods Computing Lab', credit: 1.5, type: 'Lab' },
        ],
      },
      {
        semesterNumber: 5,
        semesterName: '3rd Year 1st Semester',
        term: 'Spring',
        totalCredits: 19.5,
        courses: [
          { code: 'CSE 3101', title: 'Database Management Systems', credit: 3.0, type: 'Theory' },
          { code: 'CSE 3102', title: 'Database Management Systems Lab', credit: 1.5, type: 'Lab' },
          { code: 'CSE 3103', title: 'Operating Systems & System Programming', credit: 3.0, type: 'Theory' },
          { code: 'CSE 3104', title: 'Operating Systems Practical Lab', credit: 1.5, type: 'Lab' },
          { code: 'CSE 3105', title: 'Software Engineering & System Analysis', credit: 3.0, type: 'Theory' },
          { code: 'CSE 3107', title: 'Data Communication Systems', credit: 3.0, type: 'Theory' },
          { code: 'CSE 3109', title: 'Artificial Intelligence & Neural Nets', credit: 3.0, type: 'Theory' },
          { code: 'CSE 3110', title: 'AI & Machine Learning Lab', credit: 1.5, type: 'Lab' },
        ],
      },
      {
        semesterNumber: 6,
        semesterName: '3rd Year 2nd Semester',
        term: 'Fall',
        totalCredits: 18.5,
        courses: [
          { code: 'CSE 3201', title: 'Compiler Construction & Optimization', credit: 3.0, type: 'Theory' },
          { code: 'CSE 3202', title: 'Compiler Practical Laboratory', credit: 1.5, type: 'Lab' },
          { code: 'CSE 3203', title: 'Computer Networks & Internet Protocols', credit: 3.0, type: 'Theory' },
          { code: 'CSE 3204', title: 'Computer Networks Routing Lab', credit: 1.5, type: 'Lab' },
          { code: 'CSE 3205', title: 'Web Engineering & Full-Stack Tech', credit: 3.0, type: 'Theory' },
          { code: 'CSE 3206', title: 'Web App Development Studio', credit: 1.5, type: 'Lab' },
          { code: 'HUM 3201', title: 'Engineering Ethics & Cyber Law', credit: 3.0, type: 'Theory' },
        ],
      },
      {
        semesterNumber: 7,
        semesterName: '4th Year 1st Semester',
        term: 'Spring',
        totalCredits: 18.0,
        courses: [
          { code: 'CSE 4101', title: 'Distributed Systems & Cloud Computing', credit: 3.0, type: 'Theory' },
          { code: 'CSE 4103', title: 'Information Security & Cryptography', credit: 3.0, type: 'Theory' },
          { code: 'CSE 4105', title: 'Machine Learning & Predictive Modeling', credit: 3.0, type: 'Theory' },
          { code: 'CSE 4106', title: 'Machine Learning Engineering Lab', credit: 1.5, type: 'Lab' },
          { code: 'CSE 4100', title: 'Senior Project / Thesis - Phase I', credit: 3.0, type: 'Lab' },
          { code: 'CSE 4109', title: 'Mobile Application Architecture (Android/iOS)', credit: 3.0, type: 'Theory' },
          { code: 'CSE 4110', title: 'Mobile Application Studio Lab', credit: 1.5, type: 'Lab' },
        ],
      },
      {
        semesterNumber: 8,
        semesterName: '4th Year 2nd Semester',
        term: 'Fall',
        totalCredits: 17.0,
        courses: [
          { code: 'CSE 4200', title: 'Senior Project / Thesis - Phase II & Defense', credit: 6.0, type: 'Lab' },
          { code: 'CSE 4201', title: 'Digital Image Processing & Computer Vision', credit: 3.0, type: 'Theory' },
          { code: 'CSE 4202', title: 'Computer Vision Lab Practice', credit: 1.5, type: 'Lab' },
          { code: 'CSE 4205', title: 'Big Data Analytics & Modern Data Warehousing', credit: 3.0, type: 'Theory' },
          { code: 'MGT 4201', title: 'Industrial Management & Entrepreneurship', credit: 3.0, type: 'Theory' },
        ],
      },
    ],
    batches: [
      {
        batchNumber: 46,
        name: 'Batch 46',
        currentSemester: '4th Year 2nd Semester',
        totalStudents: 92,
        sections: ['A', 'B'],
        advisorName: 'Dr. Tariqul Islam',
        crs: [
          { id: 'cr-46-1', name: 'Tanvir Hossain', phone: '01712-456789', role: 'CR 1', studentId: '221-15-4601' },
          { id: 'cr-46-2', name: 'Sadia Afroz', phone: '01823-987654', role: 'CR 2', studentId: '221-15-4645' },
        ],
      },
      {
        batchNumber: 47,
        name: 'Batch 47',
        currentSemester: '4th Year 1st Semester',
        totalStudents: 104,
        sections: ['A', 'B', 'C'],
        advisorName: 'Dr. Rahim Ahmed',
        crs: [
          { id: 'cr-47-1', name: 'Mehedi Hasan Niloy', phone: '01911-334455', role: 'CR 1', studentId: '222-15-4702' },
          { id: 'cr-47-2', name: 'Farzana Akter Ritu', phone: '01734-778899', role: 'CR 2', studentId: '222-15-4720' },
        ],
      },
      {
        batchNumber: 48,
        name: 'Batch 48',
        currentSemester: '3rd Year 2nd Semester',
        totalStudents: 115,
        sections: ['A', 'B'],
        advisorName: 'Tasmia Zaman',
        crs: [
          { id: 'cr-48-1', name: 'Rakibul Islam Shanto', phone: '01845-667788', role: 'CR 1', studentId: '223-15-4811' },
          { id: 'cr-48-2', name: 'Nusrat Jahan Mim', phone: '01678-223344', role: 'CR 2', studentId: '223-15-4835' },
        ],
      },
      {
        batchNumber: 49,
        name: 'Batch 49',
        currentSemester: '3rd Year 1st Semester',
        totalStudents: 120,
        sections: ['A', 'B', 'C'],
        advisorName: 'Dr. Kamrul Hasan',
        crs: [
          { id: 'cr-49-1', name: 'Shahriar Ahmed Fahim', phone: '01755-998811', role: 'CR 1', studentId: '231-15-4905' },
          { id: 'cr-49-2', name: 'Anika Tabassum', phone: '01922-445566', role: 'CR 2', studentId: '231-15-4940' },
        ],
      },
      {
        batchNumber: 50,
        name: 'Batch 50',
        currentSemester: '2nd Year 2nd Semester',
        totalStudents: 128,
        sections: ['A', 'B', 'C'],
        advisorName: 'Prof. Rafiqul Islam',
        crs: [
          { id: 'cr-50-1', name: 'Kazi Rayhan Mahmud', phone: '01819-332211', role: 'CR 1', studentId: '232-15-5008' },
          { id: 'cr-50-2', name: 'Sumaiya Binte Kamal', phone: '01718-665544', role: 'CR 2', studentId: '232-15-5052' },
        ],
      },
      {
        batchNumber: 51,
        name: 'Batch 51',
        currentSemester: '2nd Year 1st Semester',
        totalStudents: 135,
        sections: ['A', 'B', 'C'],
        advisorName: 'Tasmia Zaman',
        crs: [
          { id: 'cr-51-1', name: 'Arafat Rahman Zihan', phone: '01933-778822', role: 'CR 1', studentId: '233-15-5114' },
          { id: 'cr-51-2', name: 'Jannatul Ferdous Ema', phone: '01625-114433', role: 'CR 2', studentId: '233-15-5160' },
        ],
      },
      {
        batchNumber: 52,
        name: 'Batch 52',
        currentSemester: '1st Year 2nd Semester',
        totalStudents: 142,
        sections: ['A', 'B', 'C'],
        advisorName: 'Dr. Rahim Ahmed',
        crs: [
          { id: 'cr-52-1', name: 'Al-Amin Hossain', phone: '01744-889922', role: 'CR 1', studentId: '241-15-5203' },
          { id: 'cr-52-2', name: 'Ishrat Jahan Liza', phone: '01866-554433', role: 'CR 2', studentId: '241-15-5248' },
        ],
      },
      {
        batchNumber: 53,
        name: 'Batch 53',
        currentSemester: '1st Year 1st Semester',
        totalStudents: 150,
        sections: ['A', 'B', 'C', 'D'],
        advisorName: 'Dr. Kamrul Hasan',
        crs: [
          { id: 'cr-53-1', name: 'Mahmudul Hasan Siam', phone: '01955-112233', role: 'CR 1', studentId: '242-15-5301' },
          { id: 'cr-53-2', name: 'Tasnim Mehzabin', phone: '01788-334455', role: 'CR 2', studentId: '242-15-5365' },
        ],
      },
    ],
    offices: {
      officeRoom: 'Room 501, 5th Floor, Main Building',
      building: 'Main Academic Building (North Wing)',
      contactEmail: 'cse.office@dailycampus.edu',
      contactPhone: '+880 1711-223344',
      officeHours: 'Saturday – Thursday: 8:30 AM – 5:00 PM (Friday Closed)',
      staff: [
        {
          id: 'st-1',
          name: 'Engr. Masud Rana',
          designation: 'Department Academic Coordinator',
          phone: '01712-998877',
          email: 'masud.coordinator@dailycampus.edu',
          room: 'Room 502',
          dutyTime: '8:30 AM - 4:30 PM',
        },
        {
          id: 'st-2',
          name: 'Md. Nazrul Islam',
          designation: 'Senior Administrative Officer',
          phone: '01815-443322',
          email: 'nazrul.admin@dailycampus.edu',
          room: 'Room 501-A',
          dutyTime: '9:00 AM - 5:00 PM',
        },
        {
          id: 'st-3',
          name: 'Md. Al-Mamun',
          designation: 'Senior Software & Network Lab In-charge',
          phone: '01923-556677',
          email: 'mamun.lab@dailycampus.edu',
          room: 'Software Lab 3, 5th Floor',
          dutyTime: '8:30 AM - 5:30 PM',
        },
        {
          id: 'st-4',
          name: 'Kamal Uddin',
          designation: 'Hardware & Microprocessor Lab Assistant',
          phone: '01678-990011',
          email: 'kamal.hardware@dailycampus.edu',
          room: 'Hardware Lab 1, 5th Floor',
          dutyTime: '9:00 AM - 5:00 PM',
        },
      ],
    },
    events: [
      {
        id: 'ev-1',
        title: 'BU National Inter-University Hackathon 2026',
        date: '28-29 Oct 2026',
        time: '9:00 AM - 6:00 PM',
        venue: 'Main Auditorium & Software Lab 1-4',
        category: 'Fest',
        status: 'Upcoming',
        speaker: 'Chief Guest: Vice Chancellor, BU',
        description: '36-hour intense coding hackathon covering Generative AI, Cyber Security, and Smart Campus IoT solutions with 50+ universities.',
      },
      {
        id: 'ev-2',
        title: 'Hands-on Workshop: Advanced Full-Stack & Cloud Architecture',
        date: '05 Nov 2026',
        time: '11:00 AM - 2:30 PM',
        venue: 'Room 505 (Multimedia Lab)',
        category: 'Workshop',
        status: 'Upcoming',
        speaker: 'Engr. S. M. Farhan (Senior Software Architect)',
        description: 'Industry-standard containerized deployment using Docker, Kubernetes, and reactive event-driven microservices architecture.',
      },
      {
        id: 'ev-3',
        title: 'BU Intra-Departmental Programming Contest (BU-IDPC)',
        date: '14 Nov 2026',
        time: '2:00 PM - 5:00 PM',
        venue: 'Software Lab 2 & 3',
        category: 'Contest',
        status: 'Upcoming',
        speaker: 'Dr. Kamrul Hasan (Contest Director)',
        description: 'Competitive programming contest for all batches to scout candidates for National ICPC and NCPC preliminaries.',
      },
      {
        id: 'ev-4',
        title: 'Tech Talk: Artificial General Intelligence & Machine Learning Frontiers',
        date: '12 Oct 2026',
        time: '3:00 PM - 5:00 PM',
        venue: 'Auditorium Annex',
        category: 'Seminar',
        status: 'Completed',
        speaker: 'Dr. Rahim Ahmed (AI Research Fellow)',
        description: 'Comprehensive talk on large language models, transformer architectures, and deep neural reinforcement learning paradigms.',
      },
    ],
    clubs: [
      {
        id: 'club-1',
        name: 'Bangladesh University Computer Club',
        shortName: 'BUCC',
        tagline: 'Innovate • Code • Inspire',
        foundedYear: '2012',
        advisorName: 'Dr. Tariqul Islam & Engr. Masud Rana',
        presidentName: 'Nafis Imtiaz (Batch 47)',
        totalMembers: 420,
        committeeTerm: '2026 - 2027 (Running Executive Committee)',
        executiveCommittee: [
          {
            id: 'cm-1',
            name: 'Nafis Imtiaz',
            designation: 'President',
            studentId: '222-15-4701',
            batch: 'Batch 47',
            phone: '01711-889900',
            email: 'nafis.president@bucc.org',
            avatarInitials: 'NI',
          },
          {
            id: 'cm-2',
            name: 'Tanvir Hossain Fahad',
            designation: 'Vice President (Tech)',
            studentId: '222-15-4715',
            batch: 'Batch 47',
            phone: '01812-776655',
            email: 'tanvir.vp@bucc.org',
            avatarInitials: 'TH',
          },
          {
            id: 'cm-3',
            name: 'Sabrina Mostafa',
            designation: 'General Secretary',
            studentId: '223-15-4804',
            batch: 'Batch 48',
            phone: '01915-443322',
            email: 'sabrina.gs@bucc.org',
            avatarInitials: 'SM',
          },
          {
            id: 'cm-4',
            name: 'Mehedi Hasan Niloy',
            designation: 'Joint Secretary',
            studentId: '223-15-4819',
            batch: 'Batch 48',
            phone: '01723-112233',
            email: 'niloy.js@bucc.org',
            avatarInitials: 'MN',
          },
          {
            id: 'cm-5',
            name: 'Rakibul Islam Shanto',
            designation: 'Organizing Secretary',
            studentId: '223-15-4832',
            batch: 'Batch 48',
            phone: '01845-667788',
            email: 'rakib.org@bucc.org',
            avatarInitials: 'RS',
          },
          {
            id: 'cm-6',
            name: 'Anika Tabassum',
            designation: 'Treasurer & Finance Secretary',
            studentId: '231-15-4908',
            batch: 'Batch 49',
            phone: '01922-445566',
            email: 'anika.finance@bucc.org',
            avatarInitials: 'AT',
          },
          {
            id: 'cm-7',
            name: 'Kazi Rayhan Mahmud',
            designation: 'Competitive Programming Lead',
            studentId: '232-15-5011',
            batch: 'Batch 50',
            phone: '01819-332211',
            email: 'rayhan.cp@bucc.org',
            avatarInitials: 'KM',
          },
        ],
        activities: [
          'Weekly Problem Solving & ICPC Grooming Sessions (Every Wednesday 3:30 PM)',
          'Full-Stack Web & Mobile App Development Bootcamps',
          'Cyber Security CTF (Capture The Flag) Community Practice',
          'Annual BU National Tech Fest & Intra-University Hackathons',
        ],
      },
      {
        id: 'club-2',
        name: 'BU Robotics & IoT Innovation Club',
        shortName: 'BURIC',
        tagline: 'Designing Autonomous Tomorrow',
        foundedYear: '2016',
        advisorName: 'Dr. Rahim Ahmed',
        presidentName: 'Sohanur Rahman (Batch 47)',
        totalMembers: 210,
        committeeTerm: '2026 - 2027 (Running Executive Committee)',
        executiveCommittee: [
          {
            id: 'rc-1',
            name: 'Sohanur Rahman',
            designation: 'President',
            studentId: '222-15-4725',
            batch: 'Batch 47',
            phone: '01722-556677',
            email: 'sohan.robotics@bu.edu',
            avatarInitials: 'SR',
          },
          {
            id: 'rc-2',
            name: 'Mustakim Billah',
            designation: 'General Secretary',
            studentId: '223-15-4840',
            batch: 'Batch 48',
            phone: '01933-221100',
            email: 'mustakim.gs@bu.edu',
            avatarInitials: 'MB',
          },
          {
            id: 'rc-3',
            name: 'Farhana Yasmin',
            designation: 'Hardware & IoT Lead',
            studentId: '231-15-4919',
            batch: 'Batch 49',
            phone: '01855-667788',
            email: 'farhana.iot@bu.edu',
            avatarInitials: 'FY',
          },
        ],
        activities: [
          'Line Follower Robot & Robo-Soccer Workshop',
          'Arduino, Raspberry Pi & Microcontroller Training Lab',
          'Autonomous Drone & Drone Racing Project Design',
        ],
      },
    ],
  },
  {
    id: 'eee',
    code: 'EEE',
    name: 'EEE',
    fullName: 'Department of Electrical & Electronic Engineering',
    bengaliName: 'তড়িৎ ও ইলেকট্রনিক কৌশল বিভাগ',
    facultyCategory: 'engineering',
    facultyName: 'Faculty of Science & Engineering',
    degreeTitle: 'B.Sc. in Electrical & Electronic Engineering',
    headName: 'Prof. Engr. M. A. Rashid',
    headTitle: 'Head of Department & Professor',
    headEmail: 'eee.head@dailycampus.edu',
    headPhone: '+880 1712-445566',
    officeRoom: 'Room 401, 4th Floor, Main Building',
    totalCredits: 152,
    totalSemesters: 8,
    systemType: 'Bi-Semester (4-Year)',
    teachers: [
      {
        id: 'eee-t1',
        name: 'Prof. Engr. M. A. Rashid',
        designation: 'Head of Department & Professor',
        initials: 'MAR',
        email: 'rashid.eee@dailycampus.edu',
        phone: '01712-445566',
        room: 'Room 401',
        specialization: 'High Voltage Transmission & Power Grid',
        courses: ['EEE 4101: Power System Protection', 'EEE 4900: Final Capstone'],
      },
      {
        id: 'eee-t2',
        name: 'Dr. Anisur Rahman',
        designation: 'Associate Professor',
        initials: 'AR',
        email: 'anisur.eee@dailycampus.edu',
        phone: '01815-334455',
        room: 'Room 405',
        specialization: 'Semiconductor Microelectronics & VLSI Design',
        courses: ['EEE 3105: VLSI Design Technology', 'EEE 2101: Analog Electronics'],
      },
      {
        id: 'eee-t3',
        name: 'Engr. Mahbubul Alam',
        designation: 'Assistant Professor & Coordinator',
        initials: 'MA',
        email: 'mahbubul.eee@dailycampus.edu',
        phone: '01923-887766',
        room: 'Room 403',
        specialization: 'Digital Signal Processing & Control Systems',
        courses: ['EEE 3201: Modern Control Systems', 'EEE 2203: Signals and Systems'],
      },
    ],
    curriculum: [
      {
        semesterNumber: 1,
        semesterName: '1st Year 1st Semester',
        term: 'Spring',
        totalCredits: 19.0,
        courses: [
          { code: 'EEE 1101', title: 'Electrical Circuits I', credit: 3.0, type: 'Theory' },
          { code: 'EEE 1102', title: 'Electrical Circuits I Lab', credit: 1.5, type: 'Lab' },
          { code: 'MATH 1101', title: 'Differential & Integral Calculus', credit: 3.0, type: 'Theory' },
          { code: 'PHY 1101', title: 'Physics (Electricity & Magnetism)', credit: 3.0, type: 'Theory' },
          { code: 'PHY 1102', title: 'Physics Lab', credit: 1.5, type: 'Lab' },
          { code: 'ENG 1101', title: 'Technical English Communication', credit: 3.0, type: 'Theory' },
          { code: 'CSE 1103', title: 'Computer Programming Concepts', credit: 3.0, type: 'Theory' },
          { code: 'CSE 1104', title: 'Programming Lab', credit: 1.5, type: 'Lab' },
        ],
      },
      {
        semesterNumber: 2,
        semesterName: '1st Year 2nd Semester',
        term: 'Fall',
        totalCredits: 18.5,
        courses: [
          { code: 'EEE 1201', title: 'Electrical Circuits II (AC Analysis)', credit: 3.0, type: 'Theory' },
          { code: 'EEE 1202', title: 'Electrical Circuits II Lab', credit: 1.5, type: 'Lab' },
          { code: 'EEE 1205', title: 'Electronic Circuits I', credit: 3.0, type: 'Theory' },
          { code: 'EEE 1206', title: 'Electronic Circuits I Lab', credit: 1.5, type: 'Lab' },
          { code: 'MATH 1203', title: 'Ordinary & Partial Differential Equations', credit: 3.0, type: 'Theory' },
          { code: 'ME 1201', title: 'Basic Mechanical Engineering', credit: 3.0, type: 'Theory' },
          { code: 'HUM 1201', title: 'Bangladesh Studies & History', credit: 3.0, type: 'Theory' },
        ],
      },
    ],
    batches: [
      {
        batchNumber: 42,
        name: 'Batch 42',
        currentSemester: '4th Year 2nd Semester',
        totalStudents: 68,
        sections: ['A'],
        advisorName: 'Prof. Engr. M. A. Rashid',
      },
      {
        batchNumber: 43,
        name: 'Batch 43',
        currentSemester: '3rd Year 2nd Semester',
        totalStudents: 75,
        sections: ['A', 'B'],
        advisorName: 'Dr. Anisur Rahman',
      },
      {
        batchNumber: 44,
        name: 'Batch 44',
        currentSemester: '2nd Year 1st Semester',
        totalStudents: 82,
        sections: ['A', 'B'],
        advisorName: 'Engr. Mahbubul Alam',
      },
    ],
  },
  {
    id: 'bba',
    code: 'BBA',
    name: 'BBA',
    fullName: 'Department of Business Administration',
    bengaliName: 'ব্যবসায় প্রশাসন বিভাগ',
    facultyCategory: 'business',
    facultyName: 'Faculty of Business Studies',
    degreeTitle: 'Bachelor of Business Administration (Major in Finance, Marketing, HR, Accounting)',
    headName: 'Prof. Dr. Farhana Sultana',
    headTitle: 'Head of Department & Professor',
    headEmail: 'bba.head@dailycampus.edu',
    headPhone: '+880 1713-556677',
    officeRoom: 'Room 301, 3rd Floor, Annex Building',
    totalCredits: 130,
    totalSemesters: 8,
    systemType: 'Bi-Semester (4-Year)',
    teachers: [
      {
        id: 'bba-t1',
        name: 'Prof. Dr. Farhana Sultana',
        designation: 'Head of Department & Professor',
        initials: 'FS',
        email: 'farhana.bba@dailycampus.edu',
        phone: '01713-556677',
        room: 'Room 301',
        specialization: 'Strategic Corporate Governance & Ethics',
        courses: ['MGT 4101: Strategic Management', 'BUS 4900: Internship Project'],
      },
      {
        id: 'bba-t2',
        name: 'Dr. Shahadat Hossain',
        designation: 'Associate Professor (Finance)',
        initials: 'SH',
        email: 'shahadat.bba@dailycampus.edu',
        phone: '01819-445566',
        room: 'Room 304',
        specialization: 'Financial Markets & Portfolio Analytics',
        courses: ['FIN 3101: Corporate Finance', 'FIN 4105: Investment Analysis'],
      },
      {
        id: 'bba-t3',
        name: 'Nazia Karim',
        designation: 'Senior Lecturer (Marketing)',
        initials: 'NK',
        email: 'nazia.bba@dailycampus.edu',
        phone: '01915-778899',
        room: 'Room 306',
        specialization: 'Digital Marketing & Consumer Psychology',
        courses: ['MKT 2101: Principles of Marketing', 'MKT 3201: Consumer Behavior'],
      },
    ],
    curriculum: [
      {
        semesterNumber: 1,
        semesterName: '1st Year 1st Semester',
        term: 'Spring',
        totalCredits: 15.0,
        courses: [
          { code: 'BUS 1101', title: 'Introduction to Business Organization', credit: 3.0, type: 'Theory' },
          { code: 'ACT 1101', title: 'Financial Accounting I', credit: 3.0, type: 'Theory' },
          { code: 'ENG 1101', title: 'Business English & Communication', credit: 3.0, type: 'Theory' },
          { code: 'MATH 1105', title: 'Business Mathematics', credit: 3.0, type: 'Theory' },
          { code: 'MIS 1101', title: 'Computer Applications in Business', credit: 3.0, type: 'Theory' },
        ],
      },
      {
        semesterNumber: 2,
        semesterName: '1st Year 2nd Semester',
        term: 'Fall',
        totalCredits: 15.0,
        courses: [
          { code: 'ECO 1201', title: 'Microeconomics for Business Decisions', credit: 3.0, type: 'Theory' },
          { code: 'ACT 1201', title: 'Managerial Accounting', credit: 3.0, type: 'Theory' },
          { code: 'MGT 1201', title: 'Principles of Management', credit: 3.0, type: 'Theory' },
          { code: 'STAT 1201', title: 'Business Statistics I', credit: 3.0, type: 'Theory' },
          { code: 'HUM 1201', title: 'Bangladesh Studies & Heritage', credit: 3.0, type: 'Theory' },
        ],
      },
    ],
    batches: [
      {
        batchNumber: 48,
        name: 'Batch 48',
        currentSemester: '4th Year 2nd Semester',
        totalStudents: 88,
        sections: ['A', 'B'],
        advisorName: 'Prof. Dr. Farhana Sultana',
      },
      {
        batchNumber: 49,
        name: 'Batch 49',
        currentSemester: '3rd Year 1st Semester',
        totalStudents: 95,
        sections: ['A', 'B'],
        advisorName: 'Dr. Shahadat Hossain',
      },
      {
        batchNumber: 50,
        name: 'Batch 50',
        currentSemester: '2nd Year 1st Semester',
        totalStudents: 110,
        sections: ['A', 'B', 'C'],
        advisorName: 'Nazia Karim',
      },
    ],
  },
  {
    id: 'arch',
    code: 'Arch',
    name: 'Arch',
    fullName: 'Department of Architecture',
    bengaliName: 'স্থাপত্য বিভাগ',
    facultyCategory: 'health_science',
    facultyName: 'Faculty of Science & Architecture',
    degreeTitle: 'Bachelor of Architecture (B.Arch - 5 Year Professional Degree)',
    headName: 'Ar. Kazi Monjurul Hasan',
    headTitle: 'Head of Department & Associate Professor',
    headEmail: 'arch.head@dailycampus.edu',
    headPhone: '+880 1714-889900',
    officeRoom: 'Room 601, Studio Complex, 6th Floor',
    totalCredits: 195,
    totalSemesters: 10,
    systemType: '5-Year Professional',
    teachers: [
      {
        id: 'arch-t1',
        name: 'Ar. Kazi Monjurul Hasan',
        designation: 'Head of Department & Associate Professor',
        initials: 'KMH',
        email: 'monjurul.arch@dailycampus.edu',
        phone: '01714-889900',
        room: 'Room 601',
        specialization: 'Sustainable Urban Form & Biophilic Architecture',
        courses: ['ARCH 5101: Architectural Design Studio IX', 'ARCH 5900: Thesis Studio'],
      },
      {
        id: 'arch-t2',
        name: 'Ar. Nusrat Jahan',
        designation: 'Assistant Professor',
        initials: 'NJ',
        email: 'nusrat.arch@dailycampus.edu',
        phone: '01817-223344',
        room: 'Room 604',
        specialization: 'Parametric Modeling & Vernacular Heritage',
        courses: ['ARCH 2101: Architectural Design Studio III', 'ARCH 2103: History of Bengal Architecture'],
      },
    ],
    curriculum: [
      {
        semesterNumber: 1,
        semesterName: '1st Year 1st Semester',
        term: 'Spring',
        totalCredits: 19.5,
        courses: [
          { code: 'ARCH 1101', title: 'Design Studio I: Basic Design Principles', credit: 6.0, type: 'Lab' },
          { code: 'ARCH 1103', title: 'Visual Arts & Freehand Drawing', credit: 3.0, type: 'Lab' },
          { code: 'ARCH 1105', title: 'Architectural Graphics & Drafting', credit: 3.0, type: 'Lab' },
          { code: 'MATH 1107', title: 'Mathematics for Architects', credit: 3.0, type: 'Theory' },
          { code: 'ENG 1101', title: 'English Reading & Writing', credit: 3.0, type: 'Theory' },
          { code: 'ARCH 1109', title: 'History of World Architecture I', credit: 1.5, type: 'Theory' },
        ],
      },
    ],
    batches: [
      {
        batchNumber: 28,
        name: 'Batch 28',
        currentSemester: '5th Year 2nd Semester',
        totalStudents: 38,
        sections: ['A'],
        advisorName: 'Ar. Kazi Monjurul Hasan',
      },
      {
        batchNumber: 29,
        name: 'Batch 29',
        currentSemester: '4th Year 1st Semester',
        totalStudents: 42,
        sections: ['A'],
        advisorName: 'Ar. Nusrat Jahan',
      },
    ],
  },
  {
    id: 'pharm',
    code: 'Pharm',
    name: 'Pharm',
    fullName: 'Department of Pharmacy',
    bengaliName: 'ফার্মেসি বিভাগ',
    facultyCategory: 'health_science',
    facultyName: 'Faculty of Health Sciences',
    degreeTitle: 'Bachelor of Pharmacy (B.Pharm Professional - 4 Year)',
    headName: 'Prof. Dr. Mahfuzur Rahman',
    headTitle: 'Head of Department & Professor',
    headEmail: 'pharm.head@dailycampus.edu',
    headPhone: '+880 1716-112233',
    officeRoom: 'Room 701, Pharmacy Lab Block, 7th Floor',
    totalCredits: 160,
    totalSemesters: 8,
    systemType: 'Bi-Semester (4-Year)',
    teachers: [
      {
        id: 'ph-t1',
        name: 'Prof. Dr. Mahfuzur Rahman',
        designation: 'Head of Department & Professor',
        initials: 'MR',
        email: 'mahfuzur.pharm@dailycampus.edu',
        phone: '01716-112233',
        room: 'Room 701',
        specialization: 'Novel Drug Delivery & Biopharmaceutics',
        courses: ['PHARM 4101: Advanced Biopharmaceutics', 'PHARM 4900: Clinical Trial Thesis'],
      },
      {
        id: 'ph-t2',
        name: 'Dr. Sharmin Akter',
        designation: 'Associate Professor',
        initials: 'SA',
        email: 'sharmin.pharm@dailycampus.edu',
        phone: '01814-776655',
        room: 'Room 705',
        specialization: 'Pharmacology & Toxicology',
        courses: ['PHARM 3101: Pharmacology I', 'PHARM 3102: Pharmacology Lab Practice'],
      },
    ],
    curriculum: [
      {
        semesterNumber: 1,
        semesterName: '1st Year 1st Semester',
        term: 'Spring',
        totalCredits: 20.0,
        courses: [
          { code: 'PHARM 1101', title: 'Inorganic Pharmacy', credit: 3.0, type: 'Theory' },
          { code: 'PHARM 1102', title: 'Inorganic Pharmacy Practical', credit: 1.5, type: 'Lab' },
          { code: 'PHARM 1103', title: 'Physical Pharmacy I', credit: 3.0, type: 'Theory' },
          { code: 'PHARM 1104', title: 'Physical Pharmacy Practical', credit: 1.5, type: 'Lab' },
          { code: 'PHARM 1105', title: 'Pharmaceutical Microbiology I', credit: 3.0, type: 'Theory' },
          { code: 'PHARM 1106', title: 'Microbiology Lab', credit: 1.5, type: 'Lab' },
          { code: 'MATH 1103', title: 'Biostatistics for Pharmacists', credit: 3.0, type: 'Theory' },
          { code: 'ENG 1101', title: 'Remedial English', credit: 3.5, type: 'Theory' },
        ],
      },
    ],
    batches: [
      {
        batchNumber: 34,
        name: 'Batch 34',
        currentSemester: '4th Year 2nd Semester',
        totalStudents: 54,
        sections: ['A'],
        advisorName: 'Prof. Dr. Mahfuzur Rahman',
      },
      {
        batchNumber: 35,
        name: 'Batch 35',
        currentSemester: '3rd Year 1st Semester',
        totalStudents: 60,
        sections: ['A'],
        advisorName: 'Dr. Sharmin Akter',
      },
    ],
  },
  {
    id: 'law',
    code: 'Law',
    name: 'Law',
    fullName: 'Department of Law & Human Rights',
    bengaliName: 'আইন ও মানবাধিকার বিভাগ',
    facultyCategory: 'arts_law',
    facultyName: 'Faculty of Arts & Law',
    degreeTitle: 'Bachelor of Laws (LL.B. Hons)',
    headName: 'Barrister Shahriar Kabir',
    headTitle: 'Head of Department & Associate Professor',
    headEmail: 'law.head@dailycampus.edu',
    headPhone: '+880 1718-334455',
    officeRoom: 'Room 308, 3rd Floor, Annex Building',
    totalCredits: 136,
    totalSemesters: 8,
    systemType: 'Bi-Semester (4-Year)',
    teachers: [
      {
        id: 'law-t1',
        name: 'Barrister Shahriar Kabir',
        designation: 'Head of Department & Associate Professor',
        initials: 'SK',
        email: 'shahriar.law@dailycampus.edu',
        phone: '01718-334455',
        room: 'Room 308',
        specialization: 'Constitutional Law & International Human Rights',
        courses: ['LAW 4101: Constitutional Law of Bangladesh', 'LAW 4205: Moot Court Trial'],
      },
    ],
    curriculum: [
      {
        semesterNumber: 1,
        semesterName: '1st Year 1st Semester',
        term: 'Spring',
        totalCredits: 16.0,
        courses: [
          { code: 'LAW 1101', title: 'Jurisprudence & Legal Theory', credit: 4.0, type: 'Theory' },
          { code: 'LAW 1102', title: 'Legal System of Bangladesh', credit: 4.0, type: 'Theory' },
          { code: 'LAW 1103', title: 'Law of Contract I', credit: 4.0, type: 'Theory' },
          { code: 'ENG 1101', title: 'Legal English & Drafting', credit: 4.0, type: 'Theory' },
        ],
      },
    ],
    batches: [
      {
        batchNumber: 40,
        name: 'Batch 40',
        currentSemester: '4th Year 2nd Semester',
        totalStudents: 72,
        sections: ['A'],
        advisorName: 'Barrister Shahriar Kabir',
      },
    ],
  },
  {
    id: 'eng',
    code: 'Eng',
    name: 'Eng',
    fullName: 'Department of English Language & Literature',
    bengaliName: 'ইংরেজি বিভাগ',
    facultyCategory: 'arts_law',
    facultyName: 'Faculty of Arts & Law',
    degreeTitle: 'B.A. (Hons) in English Language & Literature',
    headName: 'Dr. Sabrina Nazneen',
    headTitle: 'Head of Department & Professor',
    headEmail: 'eng.head@dailycampus.edu',
    headPhone: '+880 1719-223344',
    officeRoom: 'Room 205, 2nd Floor, Main Building',
    totalCredits: 126,
    totalSemesters: 8,
    systemType: 'Bi-Semester (4-Year)',
    teachers: [
      {
        id: 'eng-t1',
        name: 'Dr. Sabrina Nazneen',
        designation: 'Head of Department & Professor',
        initials: 'SN',
        email: 'sabrina.eng@dailycampus.edu',
        phone: '01719-223344',
        room: 'Room 205',
        specialization: 'Post-Colonial Literature & Cultural Discourse',
        courses: ['ENG 4101: Modern Literary Criticism', 'ENG 4203: Postcolonial Studies'],
      },
    ],
    curriculum: [
      {
        semesterNumber: 1,
        semesterName: '1st Year 1st Semester',
        term: 'Spring',
        totalCredits: 15.0,
        courses: [
          { code: 'ENG 1101', title: 'Introduction to English Poetry', credit: 3.0, type: 'Theory' },
          { code: 'ENG 1102', title: 'Introduction to English Prose & Fiction', credit: 3.0, type: 'Theory' },
          { code: 'ENG 1103', title: 'Advanced Reading & Writing', credit: 3.0, type: 'Theory' },
          { code: 'ENG 1104', title: 'History of English Literature I', credit: 3.0, type: 'Theory' },
          { code: 'HUM 1101', title: 'Bangladesh Culture & Heritage', credit: 3.0, type: 'Theory' },
        ],
      },
    ],
    batches: [
      {
        batchNumber: 36,
        name: 'Batch 36',
        currentSemester: '4th Year 2nd Semester',
        totalStudents: 64,
        sections: ['A'],
        advisorName: 'Dr. Sabrina Nazneen',
      },
    ],
  },
  {
    id: 'math',
    code: 'Math',
    name: 'Math',
    fullName: 'Department of Mathematics',
    bengaliName: 'গণিত বিভাগ',
    facultyCategory: 'engineering',
    facultyName: 'Faculty of Science & Engineering',
    degreeTitle: 'B.Sc. (Hons) in Mathematics',
    headName: 'Dr. Shahinur Rahman',
    headTitle: 'Head of Department & Associate Professor',
    headEmail: 'math.head@dailycampus.edu',
    headPhone: '+880 1720-334455',
    officeRoom: 'Room 408, 4th Floor, Main Building',
    totalCredits: 132,
    totalSemesters: 8,
    systemType: 'Bi-Semester (4-Year)',
    teachers: [
      {
        id: 'math-t1',
        name: 'Dr. Shahinur Rahman',
        designation: 'Head of Department & Associate Professor',
        initials: 'SR',
        email: 'shahinur.math@dailycampus.edu',
        phone: '01720-334455',
        room: 'Room 408',
        specialization: 'Complex Analysis & Fluid Dynamics',
        courses: ['MATH 3101: Complex Variable & Transform', 'MATH 4105: Fluid Mechanics'],
      },
    ],
    curriculum: [
      {
        semesterNumber: 1,
        semesterName: '1st Year 1st Semester',
        term: 'Spring',
        totalCredits: 16.0,
        courses: [
          { code: 'MATH 1101', title: 'Fundamentals of Mathematics & Algebra', credit: 4.0, type: 'Theory' },
          { code: 'MATH 1102', title: 'Calculus I (Single Variable)', credit: 4.0, type: 'Theory' },
          { code: 'PHY 1101', title: 'Physics I (Mechanics & Heat)', credit: 4.0, type: 'Theory' },
          { code: 'ENG 1101', title: 'English Reading & Writing', credit: 4.0, type: 'Theory' },
        ],
      },
    ],
    batches: [
      {
        batchNumber: 24,
        name: 'Batch 24',
        currentSemester: '4th Year 2nd Semester',
        totalStudents: 45,
        sections: ['A'],
        advisorName: 'Dr. Shahinur Rahman',
      },
    ],
  },
  {
    id: 'econ',
    code: 'Econ',
    name: 'Econ',
    fullName: 'Department of Economics',
    bengaliName: 'অর্থনীতি বিভাগ',
    facultyCategory: 'business',
    facultyName: 'Faculty of Business Studies',
    degreeTitle: 'B.S.S. (Hons) in Economics',
    headName: 'Dr. Ziaul Haque',
    headTitle: 'Head of Department & Professor',
    headEmail: 'econ.head@dailycampus.edu',
    headPhone: '+880 1721-667788',
    officeRoom: 'Room 312, 3rd Floor, Annex Building',
    totalCredits: 128,
    totalSemesters: 8,
    systemType: 'Bi-Semester (4-Year)',
    teachers: [
      {
        id: 'econ-t1',
        name: 'Dr. Ziaul Haque',
        designation: 'Head of Department & Professor',
        initials: 'ZH',
        email: 'ziaul.econ@dailycampus.edu',
        phone: '01721-667788',
        room: 'Room 312',
        specialization: 'Macroeconomic Policy & Econometrics',
        courses: ['ECO 3101: Econometrics I', 'ECO 4101: International Trade'],
      },
    ],
    curriculum: [
      {
        semesterNumber: 1,
        semesterName: '1st Year 1st Semester',
        term: 'Spring',
        totalCredits: 15.0,
        courses: [
          { code: 'ECO 1101', title: 'Principles of Microeconomics', credit: 3.0, type: 'Theory' },
          { code: 'ECO 1102', title: 'Principles of Macroeconomics', credit: 3.0, type: 'Theory' },
          { code: 'MATH 1109', title: 'Mathematical Economics I', credit: 3.0, type: 'Theory' },
          { code: 'ENG 1101', title: 'English Language Skills', credit: 3.0, type: 'Theory' },
          { code: 'HUM 1101', title: 'Bangladesh Studies', credit: 3.0, type: 'Theory' },
        ],
      },
    ],
    batches: [
      {
        batchNumber: 26,
        name: 'Batch 26',
        currentSemester: '4th Year 2nd Semester',
        totalStudents: 48,
        sections: ['A'],
        advisorName: 'Dr. Ziaul Haque',
      },
    ],
  },
  {
    id: 'soc',
    code: 'Soc',
    name: 'Soc',
    fullName: 'Department of Sociology',
    bengaliName: 'সমাজবিজ্ঞান বিভাগ',
    facultyCategory: 'arts_law',
    facultyName: 'Faculty of Arts & Law',
    degreeTitle: 'B.S.S. (Hons) in Sociology',
    headName: 'Prof. Dilruba Begum',
    headTitle: 'Head of Department & Professor',
    headEmail: 'soc.head@dailycampus.edu',
    headPhone: '+880 1722-554433',
    officeRoom: 'Room 214, 2nd Floor, Main Building',
    totalCredits: 124,
    totalSemesters: 8,
    systemType: 'Bi-Semester (4-Year)',
    teachers: [
      {
        id: 'soc-t1',
        name: 'Prof. Dilruba Begum',
        designation: 'Head of Department & Professor',
        initials: 'DB',
        email: 'dilruba.soc@dailycampus.edu',
        phone: '01722-554433',
        room: 'Room 214',
        specialization: 'Social Stratification & Gender Studies',
        courses: ['SOC 3101: Sociological Theory', 'SOC 4105: Social Research Methods'],
      },
    ],
    curriculum: [
      {
        semesterNumber: 1,
        semesterName: '1st Year 1st Semester',
        term: 'Spring',
        totalCredits: 15.0,
        courses: [
          { code: 'SOC 1101', title: 'Introduction to Sociology', credit: 3.0, type: 'Theory' },
          { code: 'SOC 1102', title: 'Social History of Bangladesh', credit: 3.0, type: 'Theory' },
          { code: 'SOC 1103', title: 'Social Anthropology', credit: 3.0, type: 'Theory' },
          { code: 'ENG 1101', title: 'English Reading & Composition', credit: 3.0, type: 'Theory' },
          { code: 'HUM 1101', title: 'Heritage & Society', credit: 3.0, type: 'Theory' },
        ],
      },
    ],
    batches: [
      {
        batchNumber: 22,
        name: 'Batch 22',
        currentSemester: '4th Year 2nd Semester',
        totalStudents: 42,
        sections: ['A'],
        advisorName: 'Prof. Dilruba Begum',
      },
    ],
  },
];

export const getDepartmentCRs = (
  deptCode: string,
  batchNumber: number,
  existingCRs?: ClassRepresentative[]
): ClassRepresentative[] => {
  if (existingCRs && existingCRs.length > 0) return existingCRs;
  return [
    {
      id: `cr-${deptCode.toLowerCase()}-${batchNumber}-1`,
      name: `${deptCode} CR 1 (Male)`,
      phone: `01712-${String(batchNumber * 1000 + 11).slice(-6)}`,
      role: 'CR 1',
      studentId: `221-${deptCode}-${batchNumber}01`,
    },
    {
      id: `cr-${deptCode.toLowerCase()}-${batchNumber}-2`,
      name: `${deptCode} CR 2 (Female)`,
      phone: `01823-${String(batchNumber * 1000 + 45).slice(-6)}`,
      role: 'CR 2',
      studentId: `221-${deptCode}-${batchNumber}02`,
    },
  ];
};

export const getDepartmentOffices = (dept: DepartmentHubItem): DepartmentOfficeInfo => {
  if (dept.offices) return dept.offices;
  return {
    officeRoom: dept.officeRoom,
    building: 'Main Academic Building',
    contactEmail: dept.headEmail,
    contactPhone: dept.headPhone,
    officeHours: 'Saturday – Thursday: 8:30 AM – 5:00 PM',
    staff: [
      {
        id: `st-${dept.id}-1`,
        name: 'Md. Abdur Rahim',
        designation: 'Department Academic Coordinator',
        phone: '01712-445566',
        email: `coordinator.${dept.id}@dailycampus.edu`,
        room: dept.officeRoom.split(',')[0],
        dutyTime: '8:30 AM - 4:30 PM',
      },
      {
        id: `st-${dept.id}-2`,
        name: 'S. M. Nazmul Huda',
        designation: 'Senior Administrative Officer',
        phone: '01815-998877',
        email: `office.${dept.id}@dailycampus.edu`,
        room: dept.officeRoom.split(',')[0],
        dutyTime: '9:00 AM - 5:00 PM',
      },
    ],
  };
};

export const getDepartmentEvents = (dept: DepartmentHubItem): DepartmentEvent[] => {
  if (dept.events && dept.events.length > 0) return dept.events;
  return [
    {
      id: `ev-${dept.id}-1`,
      title: `${dept.code} Annual Academic Symposium & Seminar 2026`,
      date: '10 Nov 2026',
      time: '10:00 AM - 1:00 PM',
      venue: 'Department Seminar Hall',
      category: 'Seminar',
      status: 'Upcoming',
      speaker: dept.headName,
      description: `Exploring modern industry innovations, research frontiers, and career pathways in ${dept.name}.`,
    },
    {
      id: `ev-${dept.id}-2`,
      title: `${dept.code} Career Grooming & Alumni Networking Session`,
      date: '25 Nov 2026',
      time: '2:30 PM - 5:00 PM',
      venue: 'Main Auditorium',
      category: 'Workshop',
      status: 'Upcoming',
      speaker: 'Distinguished BU Alumni Panel',
      description: 'Interactive session connecting senior batches and fresh graduates with corporate industry leads.',
    },
  ];
};

export const getDepartmentClubs = (dept: DepartmentHubItem): DepartmentClub[] => {
  if (dept.clubs && dept.clubs.length > 0) return dept.clubs;
  return [
    {
      id: `club-${dept.id}-1`,
      name: `${dept.name} Student Club`,
      shortName: `${dept.code} Club`,
      tagline: 'Empowering Future Leaders',
      foundedYear: '2015',
      advisorName: dept.headName,
      presidentName: 'Md. Ashraful Islam',
      totalMembers: 180,
      committeeTerm: '2026 - 2027 (Running Executive Committee)',
      executiveCommittee: [
        {
          id: `cm-${dept.id}-1`,
          name: 'Md. Ashraful Islam',
          designation: 'President',
          studentId: `221-${dept.code}-01`,
          batch: 'Senior Batch',
          phone: '01711-223344',
          email: `president.${dept.id}@dailycampus.edu`,
          avatarInitials: 'AI',
        },
        {
          id: `cm-${dept.id}-2`,
          name: 'Nusrat Jahan',
          designation: 'General Secretary',
          studentId: `222-${dept.code}-12`,
          batch: '3rd Year Batch',
          phone: '01815-667788',
          email: `gs.${dept.id}@dailycampus.edu`,
          avatarInitials: 'NJ',
        },
        {
          id: `cm-${dept.id}-3`,
          name: 'Tanvir Hossain',
          designation: 'Organizing Secretary',
          studentId: `223-${dept.code}-25`,
          batch: '2nd Year Batch',
          phone: '01912-334455',
          email: `organizer.${dept.id}@dailycampus.edu`,
          avatarInitials: 'TH',
        },
      ],
      activities: [
        'Annual Cultural & Academic Festival',
        'Industry Guest Lecture & Skill Development Workshops',
        'Social Outreach & Community Welfare Drives',
      ],
    },
  ];
};

