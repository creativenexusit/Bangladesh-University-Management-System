export interface RoutineClassItem {
  time: string;
  code: string;
  title: string;
  type: 'Theory' | 'Lab' | 'Tutorial';
  room: string;
  building: string;
  teacher: string;
  teacherInitials: string;
  credits: number;
  status: 'Live Now' | 'Upcoming' | 'Completed';
  note?: string;
}

export interface SectionInfo {
  id: string; // e.g. '4A' or 'A'
  name: string; // 'Section 4A'
  crName: string;
  crPhone: string;
  totalStudents: number;
  routinesByDay: Record<string, RoutineClassItem[]>;
}

export interface BatchInfo {
  id: string; // e.g. '52'
  batchNumber: number; // 52
  name: string; // 'Batch 52'
  semester: string;
  shortSemester: string;
  shift: 'Day Shift' | 'Evening Shift';
  academicSession: string;
  advisor: string;
  totalStudents: number;
  sections: SectionInfo[];
}

export interface DepartmentInfo {
  id: string; // 'cse'
  code: string; // 'CSE'
  name: string; // 'CSE'
  bengaliName: string;
  faculty: string;
  facultyCategory: 'engineering' | 'business' | 'arts_law' | 'health_science';
  building: string;
  hod: string;
  batchesCount: number;
  sectionsCount: number;
  accentBg: string;
  accentText: string;
  batches: BatchInfo[];
}

// Course pools for exact Bangladesh University programs
const coursePools: Record<string, { code: string; title: string; teacher: string; teacherInitials: string }[]> = {
  CSE: [
    { code: 'CSE 2101', title: 'Data Structures & Algorithms', teacher: 'Prof. Rafiqul Islam', teacherInitials: 'RI' },
    { code: 'MATH 2103', title: 'Differential Equations & Transforms', teacher: 'Dr. Shahinur Rahman', teacherInitials: 'SR' },
    { code: 'CSE 2102', title: 'Data Structures Lab Practice', teacher: 'Tasmia Zaman', teacherInitials: 'TZ' },
    { code: 'EEE 2105', title: 'Electrical Circuits Analysis', teacher: 'Engr. Mahbubul Alam', teacherInitials: 'MA' },
    { code: 'CSE 3101', title: 'Database Management Systems', teacher: 'Dr. Kamrul Hasan', teacherInitials: 'KH' },
  ],
  EEE: [
    { code: 'EEE 2101', title: 'Signals & Linear Systems', teacher: 'Dr. Asaduzzaman', teacherInitials: 'AZ' },
    { code: 'EEE 2102', title: 'Electronics Devices Lab', teacher: 'Engr. Anisur Rahman', teacherInitials: 'AR' },
    { code: 'EEE 3105', title: 'Electromagnetic Fields & Waves', teacher: 'Dr. Tariqul Islam', teacherInitials: 'TI' },
    { code: 'MATH 2201', title: 'Complex Variables & Fourier', teacher: 'Dr. Shamima Akhter', teacherInitials: 'SA' },
  ],
  BBA: [
    { code: 'ACT 2101', title: 'Financial Accounting & Reporting', teacher: 'Prof. Mizanur Rahman', teacherInitials: 'MR' },
    { code: 'MKT 2102', title: 'Strategic Marketing Management', teacher: 'Dr. Sabrina Kabir', teacherInitials: 'SK' },
    { code: 'FIN 3105', title: 'Corporate Finance & Valuation', teacher: 'Tanvir Hossain', teacherInitials: 'TH' },
    { code: 'MGT 1201', title: 'Human Resource Management', teacher: 'Fariha Chowdhury', teacherInitials: 'FC' },
  ],
  Arch: [
    { code: 'ARC 2101', title: 'Design Studio & Workspace III', teacher: 'Ar. Farhana Yeasmin', teacherInitials: 'FY' },
    { code: 'ARC 2102', title: 'Building Materials & Construction', teacher: 'Ar. Tanvir Ahmed', teacherInitials: 'TA' },
    { code: 'ARC 3105', title: 'History of World Architecture', teacher: 'Prof. Shamsul Wares', teacherInitials: 'SW' },
    { code: 'ARC 1203', title: 'Climate & Built Environment', teacher: 'Dr. Zakiul Islam', teacherInitials: 'ZI' },
  ],
  Architecture: [
    { code: 'ARC 2101', title: 'Design Studio & Workspace III', teacher: 'Ar. Farhana Yeasmin', teacherInitials: 'FY' },
    { code: 'ARC 2102', title: 'Building Materials & Construction', teacher: 'Ar. Tanvir Ahmed', teacherInitials: 'TA' },
    { code: 'ARC 3105', title: 'History of World Architecture', teacher: 'Prof. Shamsul Wares', teacherInitials: 'SW' },
    { code: 'ARC 1203', title: 'Climate & Built Environment', teacher: 'Dr. Zakiul Islam', teacherInitials: 'ZI' },
  ],
  Pharm: [
    { code: 'PHR 2101', title: 'Pharmaceutical Organic Chemistry', teacher: 'Dr. Nazneen Sultana', teacherInitials: 'NS' },
    { code: 'PHR 2102', title: 'Medicinal Chemistry Lab', teacher: 'Dr. Akramul Hoque', teacherInitials: 'AH' },
    { code: 'PHR 3105', title: 'Pharmacology & Toxicology', teacher: 'Prof. Sharmin Akhter', teacherInitials: 'SA' },
    { code: 'PHR 3201', title: 'Biopharmaceutics & Pharmacokinetics', teacher: 'Dr. Rezaul Karim', teacherInitials: 'RK' },
  ],
  Pharmacy: [
    { code: 'PHR 2101', title: 'Pharmaceutical Organic Chemistry', teacher: 'Dr. Nazneen Sultana', teacherInitials: 'NS' },
    { code: 'PHR 2102', title: 'Medicinal Chemistry Lab', teacher: 'Dr. Akramul Hoque', teacherInitials: 'AH' },
    { code: 'PHR 3105', title: 'Pharmacology & Toxicology', teacher: 'Prof. Sharmin Akhter', teacherInitials: 'SA' },
    { code: 'PHR 3201', title: 'Biopharmaceutics & Pharmacokinetics', teacher: 'Dr. Rezaul Karim', teacherInitials: 'RK' },
  ],
  Law: [
    { code: 'LAW 2101', title: 'Constitutional Law of Bangladesh', teacher: 'Barrister Aminul Huq', teacherInitials: 'AH' },
    { code: 'LAW 2103', title: 'Law of Criminal Procedure & Trial', teacher: 'Advocate Salma Begum', teacherInitials: 'SB' },
    { code: 'LAW 3105', title: 'Jurisprudence & Legal Philosophy', teacher: 'Dr. Shahiduzzaman', teacherInitials: 'SZ' },
    { code: 'LAW 3201', title: 'Human Rights & International Law', teacher: 'Barrister Nabila Khan', teacherInitials: 'NK' },
  ],
  Eng: [
    { code: 'ENG 2101', title: 'History of English Literature II', teacher: 'Dr. Mahmudul Hasan', teacherInitials: 'MH' },
    { code: 'ENG 2103', title: 'Romantic Poetry & Prose', teacher: 'Prof. Shamim Ara', teacherInitials: 'SA' },
    { code: 'ENG 3105', title: 'Sociolinguistics & Psycholinguistics', teacher: 'Farzana Binte', teacherInitials: 'FB' },
    { code: 'ENG 3201', title: 'Literary Theory & Criticism', teacher: 'Dr. Golam Sarwar', teacherInitials: 'GS' },
  ],
  English: [
    { code: 'ENG 2101', title: 'History of English Literature II', teacher: 'Dr. Mahmudul Hasan', teacherInitials: 'MH' },
    { code: 'ENG 2103', title: 'Romantic Poetry & Prose', teacher: 'Prof. Shamim Ara', teacherInitials: 'SA' },
    { code: 'ENG 3105', title: 'Sociolinguistics & Psycholinguistics', teacher: 'Farzana Binte', teacherInitials: 'FB' },
    { code: 'ENG 3201', title: 'Literary Theory & Criticism', teacher: 'Dr. Golam Sarwar', teacherInitials: 'GS' },
  ],
  Math: [
    { code: 'MAT 2101', title: 'Linear Algebra & Matrix Theory', teacher: 'Prof. Dr. M. A. Matin', teacherInitials: 'MM' },
    { code: 'MAT 2103', title: 'Real Analysis & Metric Spaces', teacher: 'Dr. Shamsun Nahar', teacherInitials: 'SN' },
    { code: 'MAT 3105', title: 'Numerical Analysis & Computing', teacher: 'Dr. Anwarul Haque', teacherInitials: 'AH' },
    { code: 'MAT 3201', title: 'Differential Geometry & Tensors', teacher: 'Prof. Jahidul Islam', teacherInitials: 'JI' },
  ],
  Mathematics: [
    { code: 'MAT 2101', title: 'Linear Algebra & Matrix Theory', teacher: 'Prof. Dr. M. A. Matin', teacherInitials: 'MM' },
    { code: 'MAT 2103', title: 'Real Analysis & Metric Spaces', teacher: 'Dr. Shamsun Nahar', teacherInitials: 'SN' },
    { code: 'MAT 3105', title: 'Numerical Analysis & Computing', teacher: 'Dr. Anwarul Haque', teacherInitials: 'AH' },
    { code: 'MAT 3201', title: 'Differential Geometry & Tensors', teacher: 'Prof. Jahidul Islam', teacherInitials: 'JI' },
  ],
  Econ: [
    { code: 'ECO 2101', title: 'Intermediate Microeconomic Theory', teacher: 'Dr. Mustafa K. Mujeri', teacherInitials: 'MM' },
    { code: 'ECO 2103', title: 'Macroeconomics & Monetary Policy', teacher: 'Dr. Fahmida Khatun', teacherInitials: 'FK' },
    { code: 'ECO 3105', title: 'Mathematical Economics & Calculus', teacher: 'Dr. Selim Raihan', teacherInitials: 'SR' },
    { code: 'ECO 3201', title: 'Econometrics & Statistical Modeling', teacher: 'Dr. Atiur Rahman', teacherInitials: 'AR' },
  ],
  Economics: [
    { code: 'ECO 2101', title: 'Intermediate Microeconomic Theory', teacher: 'Dr. Mustafa K. Mujeri', teacherInitials: 'MM' },
    { code: 'ECO 2103', title: 'Macroeconomics & Monetary Policy', teacher: 'Dr. Fahmida Khatun', teacherInitials: 'FK' },
    { code: 'ECO 3105', title: 'Mathematical Economics & Calculus', teacher: 'Dr. Selim Raihan', teacherInitials: 'SR' },
    { code: 'ECO 3201', title: 'Econometrics & Statistical Modeling', teacher: 'Dr. Atiur Rahman', teacherInitials: 'AR' },
  ],
  Soc: [
    { code: 'SOC 2101', title: 'Classical Sociological Theories', teacher: 'Prof. Dr. A.K.M. Nurun Nabi', teacherInitials: 'NN' },
    { code: 'SOC 2103', title: 'Social Research Methodology', teacher: 'Dr. Sadeka Halim', teacherInitials: 'SH' },
    { code: 'SOC 3105', title: 'Society & Culture of Bangladesh', teacher: 'Dr. Nehal Karim', teacherInitials: 'NK' },
    { code: 'SOC 3201', title: 'Political Sociology & Governance', teacher: 'Dr. Monirul Hussain', teacherInitials: 'MH' },
  ],
  Sociology: [
    { code: 'SOC 2101', title: 'Classical Sociological Theories', teacher: 'Prof. Dr. A.K.M. Nurun Nabi', teacherInitials: 'NN' },
    { code: 'SOC 2103', title: 'Social Research Methodology', teacher: 'Dr. Sadeka Halim', teacherInitials: 'SH' },
    { code: 'SOC 3105', title: 'Society & Culture of Bangladesh', teacher: 'Dr. Nehal Karim', teacherInitials: 'NK' },
    { code: 'SOC 3201', title: 'Political Sociology & Governance', teacher: 'Dr. Monirul Hussain', teacherInitials: 'MH' },
  ],
};

// Helper to generate dynamic days routine
const makeRoutineSlots = (
  deptKey: string,
  batchNum: number,
  secName: string,
  day: string
): RoutineClassItem[] => {
  if (day === 'Friday') {
    return [];
  }

  const pool = coursePools[deptKey] || coursePools['CSE'];
  const dayOffset = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'].indexOf(day);
  const baseSeed = Math.abs((deptKey.charCodeAt(0) + batchNum * 3 + (dayOffset >= 0 ? dayOffset * 2 : 1) + secName.charCodeAt(secName.length - 1))) % pool.length;

  const item1 = pool[baseSeed % pool.length];
  const item2 = pool[(baseSeed + 1) % pool.length];
  const item3 = pool[(baseSeed + 2) % pool.length];

  return [
    {
      time: '08:00 AM - 09:20 AM',
      code: item1.code,
      title: item1.title,
      type: 'Theory',
      room: `${1000 + (batchNum % 10) * 2} ${deptKey}`,
      building: 'Academic Building',
      teacher: item1.teacher,
      teacherInitials: item1.teacherInitials,
      credits: 3.0,
      status: 'Completed',
    },
    {
      time: '09:20 AM - 10:40 AM',
      code: item2.code,
      title: item2.title,
      type: item2.title.toLowerCase().includes('lab') ? 'Lab' : 'Theory',
      room: `${1001 + (batchNum % 10) * 2} ${deptKey}`,
      building: 'Academic Building',
      teacher: item2.teacher,
      teacherInitials: item2.teacherInitials,
      credits: 3.0,
      status: 'Live Now',
    },
    {
      time: '10:40 AM - 12:00 PM',
      code: item3.code,
      title: item3.title,
      type: item3.title.toLowerCase().includes('lab') ? 'Lab' : 'Theory',
      room: `${1005 + (batchNum % 10)} ${deptKey}`,
      building: 'Campus Tower',
      teacher: item3.teacher,
      teacherInitials: item3.teacherInitials,
      credits: 3.0,
      status: 'Upcoming',
    },
  ];
};

export const makeSections = (deptCode: string, batchNum: number): SectionInfo[] => {
  const prefix = batchNum >= 50 && batchNum <= 54 ? `${56 - batchNum}` : '';
  const secLetters = ['A', 'B', 'C'];

  return secLetters.map((letter) => {
    const secId = prefix ? `${prefix}${letter}` : letter;
    const secName = prefix ? `Section ${prefix}${letter}` : `Section ${letter}`;

    const days = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Today'];
    const routinesByDay: Record<string, RoutineClassItem[]> = {};

    days.forEach((day) => {
      routinesByDay[day] = makeRoutineSlots(deptCode, batchNum, secName, day);
    });

    return {
      id: secId,
      name: secName,
      crName: `${letter === 'A' ? 'Tanvir' : letter === 'B' ? 'Sadia' : 'Mahir'} Hasan (CR)`,
      crPhone: '+880 1712-345678',
      totalStudents: 48,
      routinesByDay,
    };
  });
};

export const makeBatches = (deptCode: string, startBatch: number, endBatch: number): BatchInfo[] => {
  const batches: BatchInfo[] = [];

  for (let num = endBatch; num >= startBatch; num--) {
    batches.push({
      id: `${num}`,
      batchNumber: num,
      name: `Batch ${num}`,
      semester: `Semester ${56 - num}`,
      shortSemester: `${56 - num}th Sem`,
      shift: num % 5 === 0 ? 'Evening Shift' : 'Day Shift',
      academicSession: 'Summer 2026',
      advisor: `Advisor (${deptCode})`,
      totalStudents: 140,
      sections: makeSections(deptCode, num),
    });
  }

  return batches;
};

// Official Bangladesh University (BU) Academic Departments
export const CAMPUS_DEPARTMENTS: DepartmentInfo[] = [
  {
    id: 'cse',
    code: 'CSE',
    name: 'CSE',
    bengaliName: 'কম্পিউটার বিজ্ঞান ও প্রকৌশল',
    faculty: 'Faculty of Science & Engineering',
    facultyCategory: 'engineering',
    building: 'Building A',
    hod: 'Prof. Dr. Rafiqul Islam',
    batchesCount: 10,
    sectionsCount: 30,
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-600',
    batches: makeBatches('CSE', 40, 70),
  },
  {
    id: 'eee',
    code: 'EEE',
    name: 'EEE',
    bengaliName: 'তড়িৎ ও ইলেকট্রনিক প্রকৌশল',
    faculty: 'Faculty of Science & Engineering',
    facultyCategory: 'engineering',
    building: 'Building B',
    hod: 'Prof. Engr. Asaduzzaman',
    batchesCount: 20,
    sectionsCount: 60,
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-600',
    batches: makeBatches('EEE', 40, 70),
  },
  {
    id: 'bba',
    code: 'BBA',
    name: 'BBA',
    bengaliName: 'ব্যবসায় প্রশাসন অনুষদ',
    faculty: 'Faculty of Business Studies',
    facultyCategory: 'business',
    building: 'Building D',
    hod: 'Prof. Dr. Mizanur Rahman',
    batchesCount: 20,
    sectionsCount: 60,
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    batches: makeBatches('BBA', 40, 70),
  },
  {
    id: 'arch',
    code: 'Arch',
    name: 'Arch',
    bengaliName: 'স্থাপত্য বিভাগ',
    faculty: 'Faculty of Science & Engineering',
    facultyCategory: 'engineering',
    building: 'Studio Building',
    hod: 'Prof. Shamsul Wares',
    batchesCount: 20,
    sectionsCount: 60,
    accentBg: 'bg-purple-50',
    accentText: 'text-purple-600',
    batches: makeBatches('Arch', 40, 70),
  },
  {
    id: 'pharm',
    code: 'Pharm',
    name: 'Pharm',
    bengaliName: 'ফার্মেসি বিভাগ',
    faculty: 'Faculty of Health Sciences',
    facultyCategory: 'health_science',
    building: 'Science Complex',
    hod: 'Dr. Nazneen Sultana',
    batchesCount: 20,
    sectionsCount: 60,
    accentBg: 'bg-teal-50',
    accentText: 'text-teal-600',
    batches: makeBatches('Pharm', 40, 70),
  },
  {
    id: 'law',
    code: 'Law',
    name: 'Law',
    bengaliName: 'আইন বিভাগ',
    faculty: 'Faculty of Law',
    facultyCategory: 'arts_law',
    building: 'Law Complex',
    hod: 'Barrister Aminul Huq',
    batchesCount: 20,
    sectionsCount: 60,
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-600',
    batches: makeBatches('Law', 40, 70),
  },
  {
    id: 'eng',
    code: 'Eng',
    name: 'Eng',
    bengaliName: 'ইংরেজি বিভাগ',
    faculty: 'Faculty of Arts',
    facultyCategory: 'arts_law',
    building: 'Humanities Tower',
    hod: 'Prof. Shamim Ara Chowdhury',
    batchesCount: 20,
    sectionsCount: 60,
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-600',
    batches: makeBatches('Eng', 40, 70),
  },
  {
    id: 'math',
    code: 'Math',
    name: 'Math',
    bengaliName: 'গণিত বিভাগ',
    faculty: 'Faculty of Science & Engineering',
    facultyCategory: 'engineering',
    building: 'Science Building',
    hod: 'Prof. Dr. M. A. Matin',
    batchesCount: 20,
    sectionsCount: 60,
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-600',
    batches: makeBatches('Math', 40, 70),
  },
  {
    id: 'econ',
    code: 'Econ',
    name: 'Econ',
    bengaliName: 'অর্থনীতি বিভাগ',
    faculty: 'Faculty of Arts & Social Sciences',
    facultyCategory: 'arts_law',
    building: 'Social Science Block',
    hod: 'Dr. Mustafa K. Mujeri',
    batchesCount: 20,
    sectionsCount: 60,
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-600',
    batches: makeBatches('Econ', 40, 70),
  },
  {
    id: 'soc',
    code: 'Soc',
    name: 'Soc',
    bengaliName: 'সমাজবিজ্ঞান বিভাগ',
    faculty: 'Faculty of Arts & Social Sciences',
    facultyCategory: 'arts_law',
    building: 'Social Science Block',
    hod: 'Dr. Sadeka Halim',
    batchesCount: 20,
    sectionsCount: 60,
    accentBg: 'bg-slate-50',
    accentText: 'text-slate-600',
    batches: makeBatches('Soc', 40, 70),
  },
];
