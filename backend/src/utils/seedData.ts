import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/identity/User.js';
import { StudentProfile } from '../models/identity/StudentProfile.js';
import { TeacherProfile } from '../models/identity/TeacherProfile.js';
import { Department } from '../models/infrastructure/Department.js';
import { SemesterConfig } from '../models/infrastructure/SemesterConfig.js';
import { Curriculum } from '../models/infrastructure/Curriculum.js';
import { Room } from '../models/infrastructure/Room.js';
import { Batch } from '../models/infrastructure/Batch.js';
import { Course } from '../models/infrastructure/Course.js';
import { CourseAssignment } from '../models/academics/CourseAssignment.js';
import { CourseRegistration } from '../models/academics/CourseRegistration.js';
import { ClassRoutine } from '../models/routine/ClassRoutine.js';
import { AttendanceSession } from '../models/attendance/AttendanceSession.js';
import { Notice } from '../models/routine/Notice.js';
import { BusSchedule } from '../models/routine/BusSchedule.js';
import { BU_DEPARTMENTS } from '../scripts/sync_bu_departments.js';

dotenv.config();

export const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dailycampus';
    await mongoose.connect(mongoUri);
    console.log('⚡ Connected to MongoDB for institutional seeding...');

    // Clear old data
    await Promise.all([
      User.deleteMany({}),
      StudentProfile.deleteMany({}),
      TeacherProfile.deleteMany({}),
      Department.deleteMany({}),
      SemesterConfig.deleteMany({}),
      Curriculum.deleteMany({}),
      Room.deleteMany({}),
      Batch.deleteMany({}),
      Course.deleteMany({}),
      CourseAssignment.deleteMany({}),
      CourseRegistration.deleteMany({}),
      ClassRoutine.deleteMany({}),
      AttendanceSession.deleteMany({}),
      Notice.deleteMany({}),
      BusSchedule.deleteMany({}),
    ]);

    console.log('🧹 Cleaned existing records.');

    // 1. Create All 10 Bangladesh University Departments
    const createdDepts = await Department.insertMany(BU_DEPARTMENTS);
    const cseDept = createdDepts.find(d => d.shortCode === 'CSE') || createdDepts[0];

    // 2. Create Semester Config (Bi-Semester 8 terms)
    await SemesterConfig.create({
      departmentId: cseDept._id,
      systemType: 'BI_SEMESTER',
      totalSemesters: 8,
      currentActiveSemester: 4,
      currentTerm: 'Spring',
      academicYear: '2026-2027',
    });

    // 3. Create Curriculum (4-Year UGC Approved Plan)
    await Curriculum.create({
      departmentId: cseDept._id,
      curriculumTitle: 'B.Sc. in Computer Science & Engineering (Bi-Semester Curriculum)',
      systemType: 'BI_SEMESTER',
      totalCredits: 148,
      structure: [
        {
          year: '1st Year',
          semesterNumber: 1,
          semesterTerm: 'Spring',
          semesterTitle: '1st Year 1st Semester (Spring)',
          courses: [
            { code: 'CSE-1101', title: 'Structured Programming Language', credit: 3.0, type: 'THEORY' },
            { code: 'CSE-1102', title: 'Programming Language Lab', credit: 1.5, type: 'LAB' },
            { code: 'MATH-1101', title: 'Differential Calculus', credit: 3.0, type: 'THEORY' },
          ],
        },
        {
          year: '1st Year',
          semesterNumber: 2,
          semesterTerm: 'Fall',
          semesterTitle: '1st Year 2nd Semester (Fall)',
          courses: [
            { code: 'CSE-1201', title: 'Object Oriented Programming', credit: 3.0, type: 'THEORY' },
            { code: 'CSE-1202', title: 'OOP Lab (Java/C++)', credit: 1.5, type: 'LAB' },
          ],
        },
      ],
    });

    // 4. Create Rooms
    const room402 = await Room.create({
      roomNumber: '402',
      floor: '4th Floor',
      buildingName: 'Academic Complex A',
      capacity: 65,
      roomType: 'THEORY',
      status: 'AVAILABLE',
    });

    const room403 = await Room.create({
      roomNumber: '403',
      floor: '4th Floor',
      buildingName: 'Academic Complex A',
      capacity: 60,
      roomType: 'THEORY',
      status: 'AVAILABLE',
    });

    const lab1 = await Room.create({
      roomNumber: 'LAB-1',
      floor: '3rd Floor',
      buildingName: 'ICT Center',
      capacity: 45,
      roomType: 'LAB',
      status: 'AVAILABLE',
    });

    // 5. Create Batch
    const batch21 = await Batch.create({
      departmentId: cseDept._id,
      batchName: '21st Batch',
      batchCode: '59',
      sections: ['A', 'B'],
      currentSemester: 4,
      status: 'ACTIVE',
    });

    // 6. Create Course
    const courseDataStruct = await Course.create({
      departmentId: cseDept._id,
      code: 'CSE-2101',
      title: 'Data Structures & Algorithms',
      credits: 3.0,
      type: 'THEORY',
    });

    // 7. Create Users & Profiles
    // Super Admin
    await User.create({
      name: 'Super Controller',
      email: 'admin@dailycampus.edu',
      password: 'password123',
      role: 'CENTRAL_ADMIN',
      departmentRole: 'NONE',
      isFirstLogin: false,
    });

    // Coordinator
    const coordUser = await User.create({
      name: 'Dr. Zahid Hasan (Coordinator)',
      email: 'coordinator.cse@dailycampus.edu',
      password: 'password123',
      role: 'DEPT_ADMIN',
      departmentRole: 'COORDINATOR',
      departmentId: cseDept._id,
      isFirstLogin: false,
    });

    // Teacher
    const teacherUser = await User.create({
      name: 'Dr. Rahim Ahmed',
      email: 'dr.rahim@dailycampus.edu',
      password: 'password123',
      role: 'TEACHER',
      departmentRole: 'NONE',
      departmentId: cseDept._id,
      isFirstLogin: false,
    });

    const teacherProfile = await TeacherProfile.create({
      userId: teacherUser._id,
      departmentId: cseDept._id,
      designation: 'Associate Professor',
      officialEmail: 'dr.rahim@dailycampus.edu',
      phone: '+8801811998877',
      roomNumber: '504',
      initials: 'RH',
    });

    // Student 1 (Active)
    const student1User = await User.create({
      name: 'Tanvir Hasan',
      email: 'tanvir@student.dailycampus.edu',
      password: 'password123',
      role: 'STUDENT',
      departmentRole: 'NONE',
      departmentId: cseDept._id,
      isFirstLogin: false,
    });

    const student1Profile = await StudentProfile.create({
      userId: student1User._id,
      studentId: '0421-2101',
      phone: '+8801711224421',
      phoneLast4: '4421',
      departmentId: cseDept._id,
      admissionBatchId: batch21._id,
      currentBatchId: batch21._id,
      currentSection: 'A',
      currentSemester: 4,
      admissionYear: 2022,
      passingYear: 2026,
      tenureStatus: 'ACTIVE',
    });

    // Student 2 (Safe First Login Candidate)
    const student2User = await User.create({
      name: 'Nazmul Islam',
      email: 'nazmul@student.dailycampus.edu',
      password: 'temporaryDefaultPassword',
      role: 'STUDENT',
      departmentRole: 'NONE',
      departmentId: cseDept._id,
      isFirstLogin: true, // Needs verification with phoneLast4 to set password
    });

    await StudentProfile.create({
      userId: student2User._id,
      studentId: '0421-2102',
      phone: '+8801711225532',
      phoneLast4: '5532',
      departmentId: cseDept._id,
      admissionBatchId: batch21._id,
      currentBatchId: batch21._id,
      currentSection: 'A',
      currentSemester: 4,
      admissionYear: 2022,
      passingYear: 2026,
      tenureStatus: 'ACTIVE',
    });

    // Student 3 (Red Card Expired Student for Coordinator 1-Click Delete testing)
    const expiredStudentUser = await User.create({
      name: 'Former Student (Graduated/Expired)',
      email: 'alumni18@dailycampus.edu',
      password: 'password123',
      role: 'STUDENT',
      departmentId: cseDept._id,
      status: 'ACTIVE',
    });

    await StudentProfile.create({
      userId: expiredStudentUser._id,
      studentId: '0418-1801',
      phone: '+8801999887766',
      phoneLast4: '7766',
      departmentId: cseDept._id,
      admissionBatchId: batch21._id,
      currentBatchId: batch21._id,
      currentSection: 'A',
      currentSemester: 8,
      admissionYear: 2018,
      passingYear: 2022, // Expired tenure! Triggers Red Card
      tenureStatus: 'EXPIRED',
    });

    // 8. Create Course Assignment
    const assignment = await CourseAssignment.create({
      departmentId: cseDept._id,
      courseId: courseDataStruct._id,
      teacherId: teacherProfile._id,
      batchId: batch21._id,
      section: 'A',
      semesterNumber: 4,
      academicYear: '2026-2027',
    });

    // 9. Auto Course Registration for Student 1
    await CourseRegistration.create({
      courseAssignmentId: assignment._id,
      studentId: student1Profile._id,
      registrationType: 'REGULAR',
      status: 'APPROVED',
    });

    // 10. Class Routine (Sunday 10:00 AM in Room 402)
    await ClassRoutine.create({
      departmentId: cseDept._id,
      batchId: batch21._id,
      section: 'A',
      courseAssignmentId: assignment._id,
      roomId: room402._id,
      dayOfWeek: 'Sunday',
      startTime: '10:00 AM',
      endTime: '11:30 AM',
    });

    // 11. Sample Attendance Session (with Absent-Only compact IDs)
    await AttendanceSession.create({
      sessionUUID: 'uuid-session-demo-001',
      courseAssignmentId: assignment._id,
      date: new Date(),
      slot: '10:00 AM - 11:30 AM',
      topic: 'Binary Search Trees & Traversal Algorithms',
      absentStudentIds: ['0421-2102'], // Compact absent-only: only 1 absent student recorded!
      totalStudents: 40,
      takenByTeacherId: teacherUser._id,
      syncStatus: 'SYNCED',
    });

    // 12. Notices & Bus Schedules
    await Notice.create({
      title: 'Spring Semester Midterm Examination Notice',
      content: 'Midterm examinations will commence from next Sunday. Digital Admit Cards are available for download.',
      category: 'CENTRAL',
      priority: 'URGENT',
    });

    await BusSchedule.create({
      busNumber: 'Campus Shuttle 01 (Padma)',
      routeTitle: 'Uttara ➔ Mirpur ➔ Campus',
      departureTime: '07:30 AM',
      stops: ['Uttara House Building', 'Mirpur 10', 'Technical Mor', 'Campus Gate 1'],
      driverName: 'Md. Rafiq',
      driverPhone: '+8801700112233',
    });

    console.log('✅ Institutional database successfully seeded with full production test data!');
    console.log('🔑 Login Credentials:');
    console.log('   - Central Admin: admin@dailycampus.edu / password123');
    console.log('   - Coordinator: coordinator.cse@dailycampus.edu / password123');
    console.log('   - Teacher: dr.rahim@dailycampus.edu / password123');
    console.log('   - Student: 0421-2101 / password123');
    console.log('   - 1st Login Student (Phone last 4: 5532): 0421-2102');
    console.log('   - Red Card Expired Student: 0418-1801 (Tenure 2022 Expired)');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedDatabase();
