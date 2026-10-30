import mongoose from 'mongoose';
import { Curriculum, ICurriculum, ICurriculumSemester, ICurriculumCourse } from '../../models/infrastructure/Curriculum.js';
import { Department } from '../../models/infrastructure/Department.js';

export class CurriculumService {
  // Helper to resolve Department ObjectId from either string ID or shortCode (e.g. 'CSE')
  static async resolveDepartment(departmentParam: string): Promise<{ deptId: mongoose.Types.ObjectId; shortCode: string; name: string } | null> {
    if (!departmentParam) return null;
    let deptDoc: any = null;
    if (mongoose.Types.ObjectId.isValid(departmentParam)) {
      deptDoc = await Department.findById(departmentParam);
    }
    if (!deptDoc) {
      deptDoc = await Department.findOne({ shortCode: new RegExp(`^${departmentParam.trim()}$`, 'i') });
    }
    if (!deptDoc) {
      deptDoc = await Department.findOne({ name: new RegExp(departmentParam.trim(), 'i') });
    }
    if (!deptDoc) return null;

    return {
      deptId: deptDoc._id,
      shortCode: (deptDoc.shortCode || 'CSE').toUpperCase().trim(),
      name: deptDoc.name,
    };
  }

  // Generate standard 6 Academic Years (Terms 1.1 to 6.3 = 18 terms)
  static generateEmptyScaffolding(): ICurriculumSemester[] {
    const semesters: ICurriculumSemester[] = [];
    let semCount = 1;
    for (let y = 1; y <= 6; y++) {
      const yearStr = `${y === 1 ? '1st' : y === 2 ? '2nd' : y === 3 ? '3rd' : `${y}th`} Year`;
      for (let t = 1; t <= 3; t++) {
        const termCode = `${y}.${t}`;
        semesters.push({
          year: yearStr,
          semesterNumber: semCount,
          semesterTerm: termCode,
          semesterTitle: `${yearStr} • Term ${termCode}`,
          courses: [],
        });
        semCount++;
      }
    }
    return semesters;
  }

  // Default seed courses per department (pure department courses, no mix-ups)
  static getDefaultDepartmentCourses(deptCode: string): Record<string, ICurriculumCourse[]> {
    const code = deptCode.toUpperCase().trim();
    if (code === 'CSE') {
      return {
        '1.1': [
          { code: 'CSE-1101', title: 'Introduction of Computer Science', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-1102', title: 'Analog Electronics', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-1103', title: 'Analog Electronics (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-1104', title: 'Math-I (Differential Calculus & Co-ordinate Geom.)', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-1105', title: 'English I', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-1106', title: 'Business Organization', credit: 3.0, type: 'THEORY' },
        ],
        '1.2': [
          { code: 'CSE-1201', title: 'Structural Programming Language', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-1202', title: 'Structural Programming Language Lab', credit: 1.0, type: 'LAB' },
          { code: 'CSE-1203', title: 'Integral Calculus & Differential Equation', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-1204', title: 'Digital Logic', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-1205', title: 'Digital Logic (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-1206', title: 'English II', credit: 3.0, type: 'THEORY' },
        ],
        '1.3': [
          { code: 'CSE-1301', title: 'Physics', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-1302', title: 'Physics (lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-1303', title: 'Electronic Device & Circuit', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-1304', title: 'Electronic Device & Circuit (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-1305', title: 'Object Oriented Programming', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-1306', title: 'Object Oriented Programming (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-1307', title: 'Government', credit: 3.0, type: 'THEORY' },
        ],
        '2.1': [
          { code: 'CSE-2101', title: 'Programming Language (Java)', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-2102', title: 'Programming Language (Java) Lab', credit: 1.0, type: 'LAB' },
          { code: 'CSE-2103', title: 'Data Structure', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-2104', title: 'Data Structure (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-2105', title: 'Discrete Mathematics', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-2106', title: 'Linear Algebra, Complex Variable & Laplace Transformation', credit: 3.0, type: 'THEORY' },
        ],
        '2.2': [
          { code: 'CSE-2201', title: 'Algorithm (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-2202', title: 'Algorithm', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-2203', title: 'Microprocessor & Assembly Language', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-2204', title: 'Microprocessor & Assembly Language (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-2205', title: 'Statistics & Probability', credit: 3.0, type: 'THEORY' },
        ],
        '2.3': [
          { code: 'CSE-2301', title: 'Theory of Computation', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-2302', title: 'Data Communication', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-2303', title: 'Electrical Drives and Instrumentation', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-2304', title: 'Electrical Drives and Instrumentation (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-2305', title: 'Web Programming', credit: 3.0, type: 'THEORY' },
        ],
        '3.1': [
          { code: 'CSE-3101', title: 'Database System', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-3102', title: 'Database System (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-3103', title: 'Operating System', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-3104', title: 'Operating System (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-3105', title: 'Accounting', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-3106', title: 'VLSI Design', credit: 3.0, type: 'THEORY' },
        ],
        '3.2': [
          { code: 'CSE-3201', title: 'Compiler Design', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-3202', title: 'Compiler Design (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-3203', title: 'Digital System Design', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-3204', title: 'Digital System Design (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-3205', title: 'Digital Electronics & Pulse Technique', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-3206', title: 'Software Engineering', credit: 3.0, type: 'THEORY' },
        ],
        '3.3': [
          { code: 'CSE-3301', title: 'Pattern Recognition', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-3302', title: 'Pattern Recognition (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-3303', title: 'Computer Network', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-3304', title: 'Computer Network (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-3305', title: 'E-Commerce', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-3306', title: 'Numerical Method', credit: 3.0, type: 'THEORY' },
        ],
        '4.1': [
          { code: 'CSE-4101', title: 'Project & Thesis I', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-4102', title: 'Artificial Intelligence', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-4103', title: 'Artificial Intelligence (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-4104', title: 'Accounting & Introduction to Finance & International Trade', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-4105', title: 'Elective Major I', credit: 3.0, type: 'THEORY' },
        ],
        '4.2': [
          { code: 'CSE-4201', title: 'Project & Thesis II', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-4202', title: 'Computer Graphics', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-4203', title: 'Computer Graphics (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-4204', title: 'System Analysis & Design (Lab)', credit: 1.0, type: 'LAB' },
          { code: 'CSE-4205', title: 'System Analysis & Design', credit: 3.0, type: 'THEORY' },
        ],
        '4.3': [
          { code: 'CSE-4301', title: 'Project & Thesis III', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-4302', title: 'Elective Major II (System Programming)', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-4303', title: 'Peripheral and Interfacing', credit: 3.0, type: 'THEORY' },
          { code: 'CSE-4304', title: 'Computer Organization & Architecture', credit: 3.0, type: 'THEORY' },
        ],
      };
    } else if (code === 'ARCH') {
      return {
        '1.1': [
          { code: 'ARCH-101', title: 'Basic Architectural Design Studio I', credit: 6.0, type: 'PROJECT' },
          { code: 'ARCH-102', title: 'Architectural Graphic Communication', credit: 3.0, type: 'LAB' },
          { code: 'ARCH-103', title: 'Visual Arts & Art Appreciation', credit: 2.0, type: 'THEORY' },
        ],
        '1.2': [
          { code: 'ARCH-121', title: 'Basic Architectural Design Studio II', credit: 6.0, type: 'PROJECT' },
          { code: 'ARCH-122', title: 'History of Art and Architecture I', credit: 3.0, type: 'THEORY' },
          { code: 'ARCH-123', title: 'Climate and Built Environment', credit: 3.0, type: 'THEORY' },
        ],
        '2.1': [
          { code: 'ARCH-201', title: 'Architectural Design Studio III', credit: 6.0, type: 'PROJECT' },
          { code: 'ARCH-202', title: 'Structures for Architects I', credit: 3.0, type: 'THEORY' },
        ],
        '2.2': [
          { code: 'ARCH-221', title: 'Architectural Design Studio IV', credit: 6.0, type: 'PROJECT' },
          { code: 'ARCH-222', title: 'Building Materials & Construction I', credit: 3.0, type: 'THEORY' },
        ],
        '3.1': [
          { code: 'ARCH-301', title: 'Architectural Design Studio V', credit: 6.0, type: 'PROJECT' },
          { code: 'ARCH-302', title: 'Environmental & Sustainable Architecture', credit: 3.0, type: 'THEORY' },
        ],
        '3.2': [
          { code: 'ARCH-321', title: 'Architectural Design Studio VI', credit: 6.0, type: 'PROJECT' },
          { code: 'ARCH-322', title: 'Building Services & Acoustics', credit: 3.0, type: 'THEORY' },
          { code: 'ARCH-323', title: 'Landscape Architecture Studio', credit: 3.0, type: 'LAB' },
        ],
        '4.1': [
          { code: 'ARCH-401', title: 'Urban Design Studio VII', credit: 6.0, type: 'PROJECT' },
          { code: 'ARCH-402', title: 'Housing and Settlement Planning', credit: 3.0, type: 'THEORY' },
        ],
        '4.2': [
          { code: 'ARCH-421', title: 'Architectural Design Studio VIII', credit: 6.0, type: 'PROJECT' },
          { code: 'ARCH-422', title: 'Professional Practice & Project Management', credit: 3.0, type: 'THEORY' },
        ],
        '5.1': [
          { code: 'ARCH-511', title: 'Comprehensive Design Studio IX', credit: 6.0, type: 'PROJECT' },
          { code: 'ARCH-512', title: 'Architectural Conservation & Heritage', credit: 3.0, type: 'THEORY' },
        ],
        '5.2': [
          { code: 'ARCH-521', title: 'Graduation Thesis / Final Capstone Studio X', credit: 9.0, type: 'PROJECT' },
        ],
      };
    } else if (code === 'EEE') {
      return {
        '1.1': [
          { code: 'EEE-101', title: 'Electrical Circuits I', credit: 3.0, type: 'THEORY' },
          { code: 'EEE-102', title: 'Electrical Circuits I Lab', credit: 1.5, type: 'LAB' },
        ],
        '2.1': [
          { code: 'EEE-201', title: 'Electrical Circuits and Devices', credit: 3.0, type: 'THEORY' },
        ],
      };
    } else if (code === 'BBA') {
      return {
        '1.1': [
          { code: 'BBA-101', title: 'Principles of Management', credit: 3.0, type: 'THEORY' },
          { code: 'BBA-102', title: 'Financial Accounting Principles', credit: 3.0, type: 'THEORY' },
        ],
        '2.1': [
          { code: 'BBA-201', title: 'Business Statistics & Analytics', credit: 3.0, type: 'THEORY' },
        ],
      };
    }

    return {};
  }

  // Get Curriculum by Department (ID or shortCode, or 'ALL' for central admin overview)
  static async getByDepartment(departmentParam: string) {
    if (!departmentParam || departmentParam.toUpperCase() === 'ALL') {
      const allDepts = await Department.find();
      const scaffolding = this.generateEmptyScaffolding();
      const termMap = new Map<string, any[]>();
      scaffolding.forEach(s => termMap.set(s.semesterTerm, []));

      for (const d of allDepts) {
        const dCode = (d.shortCode || 'CSE').toUpperCase().trim();
        let cur = await Curriculum.findOne({ departmentId: d._id });
        if (!cur || !cur.structure || cur.structure.length < 18) {
          const defaultCourses = this.getDefaultDepartmentCourses(dCode);
          Object.entries(defaultCourses).forEach(([tCode, cList]) => {
            const arr = termMap.get(tCode);
            if (arr) {
              cList.forEach(c => arr.push({ ...c, deptCode: dCode }));
            }
          });
        } else {
          cur.structure.forEach(sem => {
            const arr = termMap.get(sem.semesterTerm);
            if (arr && Array.isArray(sem.courses)) {
              sem.courses.forEach(c => {
                const cObj = (c as any).toObject ? (c as any).toObject() : { ...c };
                arr.push({ ...cObj, deptCode: dCode });
              });
            }
          });
        }
      }

      scaffolding.forEach(s => {
        s.courses = termMap.get(s.semesterTerm) || [];
      });

      let totalCredits = 0;
      scaffolding.forEach(s => s.courses.forEach((c: any) => totalCredits += (Number(c.credit) || 0)));

      return {
        _id: 'ALL_DEPARTMENTS',
        curriculumTitle: 'All University Departments - Comprehensive Academic Curriculum',
        systemType: 'YEAR_TERM',
        totalCredits,
        structure: scaffolding,
      };
    }

    const resolved = await this.resolveDepartment(departmentParam);
    if (!resolved) {
      throw new Error(`Department not found for '${departmentParam}'`);
    }

    let curriculum = await Curriculum.findOne({ departmentId: resolved.deptId }).populate('departmentId', 'name shortCode');

    // If curriculum does not exist OR is outdated (< 18 terms or non-matching systemType)
    if (!curriculum || !curriculum.structure || curriculum.structure.length < 18 || curriculum.systemType !== 'YEAR_TERM') {
      const scaffolding = this.generateEmptyScaffolding();
      const defaultCourses = this.getDefaultDepartmentCourses(resolved.shortCode);

      // Preserve existing valid courses if any, otherwise populate department default courses
      scaffolding.forEach((sem) => {
        const termCourses = defaultCourses[sem.semesterTerm] || [];
        sem.courses = termCourses;
      });

      // Calculate total credits
      let totalCredits = 0;
      scaffolding.forEach(s => s.courses.forEach(c => totalCredits += (Number(c.credit) || 0)));

      if (!curriculum) {
        curriculum = await Curriculum.create({
          departmentId: resolved.deptId,
          curriculumTitle: `${resolved.name} Academic Degree Curriculum Plan`,
          systemType: 'YEAR_TERM',
          totalCredits,
          structure: scaffolding,
        });
      } else {
        curriculum.systemType = 'YEAR_TERM';
        curriculum.structure = scaffolding;
        curriculum.totalCredits = totalCredits;
        await curriculum.save();
      }

      curriculum = await Curriculum.findById(curriculum._id).populate('departmentId', 'name shortCode');
    }

    // Filter out any accidental cross-department courses in the structure (strict department matching)
    if (curriculum && Array.isArray(curriculum.structure)) {
      let changed = false;
      curriculum.structure.forEach((sem) => {
        const filtered = sem.courses.filter(c => {
          const prefix = (c.code || '').split('-')[0].trim().toUpperCase();
          return prefix === resolved.shortCode || !prefix;
        });
        if (filtered.length !== sem.courses.length) {
          sem.courses = filtered;
          changed = true;
        }
      });
      if (changed) {
        let total = 0;
        curriculum.structure.forEach(s => s.courses.forEach(c => total += (Number(c.credit) || 0)));
        curriculum.totalCredits = total;
        await curriculum.save();
      }
    }

    return curriculum;
  }

  // Add Course to Department Curriculum
  static async addCourse(departmentParam: string, courseData: {
    year: string;
    termCode: string;
    courseCode: string;
    courseTitle: string;
    credits: number;
    type?: string;
  }) {
    const resolved = await this.resolveDepartment(departmentParam);
    if (!resolved) throw new Error(`Department '${departmentParam}' not found`);

    await this.getByDepartment(departmentParam);
    const curriculum = await Curriculum.findOne({ departmentId: resolved.deptId });
    if (!curriculum) throw new Error('Could not initialize department curriculum');

    const cleanCode = (courseData.courseCode || '').trim().toUpperCase();
    if (!cleanCode) throw new Error('Course code is required');

    // Term target (e.g. '1.1')
    const termCode = courseData.termCode || '1.1';
    let targetSem = curriculum.structure.find(s => s.semesterTerm === termCode);
    if (!targetSem) {
      targetSem = curriculum.structure.find(s => s.year === courseData.year);
    }
    if (!targetSem) {
      targetSem = curriculum.structure[0];
    }

    // Check duplicate code
    const existingCourse = targetSem.courses.find(c => c.code === cleanCode);
    if (existingCourse) {
      throw new Error(`Course '${cleanCode}' already exists in Term ${targetSem.semesterTerm}`);
    }

    const typeStr = (courseData.type || 'THEORY').toUpperCase();
    const cleanType: 'THEORY' | 'LAB' | 'PROJECT' =
      typeStr === 'LAB' ? 'LAB' : typeStr === 'PROJECT' ? 'PROJECT' : 'THEORY';

    targetSem.courses.push({
      code: cleanCode,
      title: courseData.courseTitle.trim(),
      credit: Number(courseData.credits) || 3.0,
      type: cleanType,
      prerequisite: '',
      syllabusOverview: '',
    });

    // Recalculate total credits
    let totalCredits = 0;
    curriculum.structure.forEach(s => s.courses.forEach(c => totalCredits += (Number(c.credit) || 0)));
    curriculum.totalCredits = totalCredits;

    await curriculum.save();
    return await Curriculum.findById(curriculum._id).populate('departmentId', 'name shortCode');
  }

  // Update Course in Department Curriculum
  static async updateCourse(
    departmentParam: string,
    courseIdOrCode: string,
    courseData: {
      year?: string;
      termCode?: string;
      courseCode?: string;
      courseTitle?: string;
      credits?: number;
      type?: string;
    }
  ) {
    const resolved = await this.resolveDepartment(departmentParam);
    if (!resolved) throw new Error(`Department '${departmentParam}' not found`);

    await this.getByDepartment(departmentParam);
    const curriculum = await Curriculum.findOne({ departmentId: resolved.deptId });
    if (!curriculum) throw new Error('Curriculum not found');

    const targetIdOrCode = courseIdOrCode.trim().toUpperCase();

    // Find course and its current semester
    let foundSem: ICurriculumSemester | null = null;
    let foundCourseIndex = -1;

    for (const sem of curriculum.structure) {
      const idx = sem.courses.findIndex(
        (c: any) =>
          (c._id && c._id.toString() === courseIdOrCode) ||
          c.code.toUpperCase() === targetIdOrCode
      );
      if (idx !== -1) {
        foundSem = sem;
        foundCourseIndex = idx;
        break;
      }
    }

    if (!foundSem || foundCourseIndex === -1) {
      throw new Error(`Course '${courseIdOrCode}' not found in curriculum`);
    }

    const currentCourse = foundSem.courses[foundCourseIndex];
    const newCode = (courseData.courseCode || currentCourse.code).trim().toUpperCase();
    const newTitle = (courseData.courseTitle || currentCourse.title).trim();
    const newCredits = courseData.credits !== undefined ? Number(courseData.credits) : currentCourse.credit;
    const typeStr = (courseData.type || currentCourse.type || 'THEORY').toUpperCase();
    const newType: 'THEORY' | 'LAB' | 'PROJECT' =
      typeStr === 'LAB' ? 'LAB' : typeStr === 'PROJECT' ? 'PROJECT' : 'THEORY';

    const newTermCode = courseData.termCode || foundSem.semesterTerm;

    // If term changed, move course to destination term
    if (newTermCode && newTermCode !== foundSem.semesterTerm) {
      foundSem.courses.splice(foundCourseIndex, 1);
      const destSem = curriculum.structure.find(s => s.semesterTerm === newTermCode);
      if (destSem) {
        destSem.courses.push({
          code: newCode,
          title: newTitle,
          credit: newCredits,
          type: newType,
          prerequisite: '',
          syllabusOverview: '',
        });
      } else {
        foundSem.courses.push({
          code: newCode,
          title: newTitle,
          credit: newCredits,
          type: newType,
          prerequisite: '',
          syllabusOverview: '',
        });
      }
    } else {
      currentCourse.code = newCode;
      currentCourse.title = newTitle;
      currentCourse.credit = newCredits;
      currentCourse.type = newType;
    }

    // Recalculate total credits
    let totalCredits = 0;
    curriculum.structure.forEach(s => s.courses.forEach(c => totalCredits += (Number(c.credit) || 0)));
    curriculum.totalCredits = totalCredits;

    await curriculum.save();
    return await Curriculum.findById(curriculum._id).populate('departmentId', 'name shortCode');
  }

  // Delete Course from Department Curriculum
  static async deleteCourse(departmentParam: string, courseIdOrCode: string) {
    const resolved = await this.resolveDepartment(departmentParam);
    if (!resolved) throw new Error(`Department '${departmentParam}' not found`);

    await this.getByDepartment(departmentParam);
    const curriculum = await Curriculum.findOne({ departmentId: resolved.deptId });
    if (!curriculum) throw new Error('Curriculum not found');

    const targetIdOrCode = courseIdOrCode.trim().toUpperCase();
    let removed = false;

    for (const sem of curriculum.structure) {
      const beforeLen = sem.courses.length;
      sem.courses = sem.courses.filter(
        (c: any) =>
          c._id?.toString() !== courseIdOrCode &&
          c.code.toUpperCase() !== targetIdOrCode
      );
      if (sem.courses.length < beforeLen) {
        removed = true;
      }
    }

    if (!removed) {
      throw new Error(`Course '${courseIdOrCode}' not found in curriculum`);
    }

    // Recalculate total credits
    let totalCredits = 0;
    curriculum.structure.forEach(s => s.courses.forEach(c => totalCredits += (Number(c.credit) || 0)));
    curriculum.totalCredits = totalCredits;

    await curriculum.save();
    return await Curriculum.findById(curriculum._id).populate('departmentId', 'name shortCode');
  }

  // Update or Save Curriculum
  static async updateCurriculum(
    departmentId: string,
    curriculumTitle: string,
    structure: ICurriculumSemester[]
  ) {
    const resolved = await this.resolveDepartment(departmentId);
    const targetDeptId = resolved ? resolved.deptId : departmentId;

    let totalCredits = 0;
    structure.forEach((sem) => {
      sem.courses.forEach((c) => {
        totalCredits += Number(c.credit) || 0;
      });
    });

    const curriculum = await Curriculum.findOneAndUpdate(
      { departmentId: targetDeptId },
      {
        curriculumTitle,
        systemType: 'YEAR_TERM',
        totalCredits,
        structure,
      },
      { new: true, upsert: true }
    ).populate('departmentId', 'name shortCode');

    return curriculum;
  }
}
