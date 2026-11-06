import mongoose from 'mongoose';
import { StudentProfile } from '../../models/identity/StudentProfile.js';
import { TeacherProfile } from '../../models/identity/TeacherProfile.js';
import { User } from '../../models/identity/User.js';
import { Department } from '../../models/infrastructure/Department.js';
import { Batch } from '../../models/infrastructure/Batch.js';

export class ProfileService {
  // Batch switch: updates current active batch and section for dropouts/transfers
  static async switchStudentBatch(
    studentProfileId: string,
    newBatchId: string,
    newSection: string,
    newSemester: number
  ) {
    const profile = await StudentProfile.findByIdAndUpdate(
      studentProfileId,
      {
        currentBatchId: newBatchId,
        currentSection: newSection,
        currentSemester: newSemester,
      },
      { new: true }
    )
      .populate('admissionBatchId', 'batchName batchCode')
      .populate('currentBatchId', 'batchName batchCode currentSemester');

    return profile;
  }

  // Get all students with Red Card alert (Academic life completed / tenure expired)
  static async getExpiredRedCardStudents(departmentId?: string) {
    const currentYear = new Date().getFullYear();
    const filter: any = {
      $or: [
        { passingYear: { $lt: currentYear } },
        { tenureStatus: 'EXPIRED' },
      ],
    };

    if (departmentId) {
      filter.departmentId = departmentId;
    }

    const expiredStudents = await StudentProfile.find(filter)
      .populate('userId', 'name email status')
      .populate('departmentId', 'name shortCode')
      .populate('currentBatchId', 'batchName batchCode');

    return expiredStudents;
  }

  // 1-Click Delete/Archive expired student profile by Coordinator
  static async deleteOrArchiveStudent(studentProfileId: string, action: 'DELETE' | 'ARCHIVE') {
    const profile = await StudentProfile.findById(studentProfileId);
    if (!profile) throw new Error('Student profile not found');

    if (action === 'DELETE') {
      await User.findByIdAndDelete(profile.userId);
      await StudentProfile.findByIdAndDelete(studentProfileId);
      return { message: 'Student permanently deleted from active roster' };
    } else {
      // Archive / Mark as Graduated
      await User.findByIdAndUpdate(profile.userId, { status: 'GRADUATED' });
      profile.tenureStatus = 'GRADUATED';
      await profile.save();
      return { message: 'Student successfully marked as GRADUATED / ARCHIVED' };
    }
  }

  // Create or Update Teacher & Assign Department Role (Head, Coordinator, General Teacher)
  static async createOrUpdateTeacher(data: {
    name: string;
    email: string;
    password?: string;
    departmentId?: string;
    designation: string;
    phone?: string;
    roomNumber?: string;
    initials?: string;
    departmentRole?: 'HEAD' | 'COORDINATOR' | 'NONE';
    category?: string;
  }) {
    const cleanEmail = data.email.toLowerCase().trim();
    const departmentRole = data.departmentRole || 'NONE';
    const role = (departmentRole === 'HEAD' || departmentRole === 'COORDINATOR') ? 'DEPT_ADMIN' : 'TEACHER';

    // Resolve or create department ObjectId
    let resolvedDeptId: mongoose.Types.ObjectId | null = null;
    const deptCode = (data.departmentId || 'CSE').toUpperCase();

    if (data.departmentId && mongoose.Types.ObjectId.isValid(data.departmentId)) {
      resolvedDeptId = new mongoose.Types.ObjectId(data.departmentId);
    } else {
      let dept = await Department.findOne({
        $or: [
          { shortCode: deptCode },
          { name: new RegExp(deptCode, 'i') },
        ],
      });
      if (!dept) {
        dept = await Department.create({
          name: `${deptCode} Department`,
          shortCode: deptCode,
          officeRoom: data.roomNumber || 'Room-401',
          headName: data.name,
          email: `${deptCode.toLowerCase()}@dailycampus.edu`,
        });
      }
      resolvedDeptId = dept._id as mongoose.Types.ObjectId;
    }

    let user = await User.findOne({ email: cleanEmail });
    if (user) {
      // Check if user is already linked to another teacher profile
      const existingProfile = await TeacherProfile.findOne({ userId: user._id });
      if (existingProfile) {
        throw new Error(
          `The email "${cleanEmail}" is already registered to ${user.name}. Since email & password are used for login, every account must have a unique email.`
        );
      }
      if (user.role === 'STUDENT' || user.role === 'CENTRAL_ADMIN') {
        throw new Error(
          `The email "${cleanEmail}" is already registered to ${user.name} (${user.role}). Since email & password are used for login, every account must have a unique email.`
        );
      }
      user.name = data.name.trim();
      user.role = role;
      user.departmentRole = departmentRole;
      if (resolvedDeptId) user.departmentId = resolvedDeptId;
      if (data.password) user.password = data.password;
      await user.save();
    } else {
      user = await User.create({
        name: data.name.trim(),
        email: cleanEmail,
        password: data.password || 'teacher123',
        role,
        departmentRole,
        departmentId: resolvedDeptId,
        isFirstLogin: false,
      });
    }

    const initials = data.initials || data.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 3) || 'FAC';
    const facultyCode = (data as any).facultyCode || (data as any).facultyId || '';
    let profile = await TeacherProfile.findOne({ userId: user._id });
    if (profile) {
      if (resolvedDeptId) profile.departmentId = resolvedDeptId;
      profile.designation = data.designation;
      profile.officialEmail = cleanEmail;
      profile.phone = data.phone || profile.phone;
      profile.roomNumber = data.roomNumber || (data as any).officeRoom || profile.roomNumber;
      profile.initials = initials;
      if (facultyCode) profile.facultyCode = facultyCode;
      if (data.category) profile.category = data.category;
      await profile.save();
    } else if (resolvedDeptId) {
      profile = await TeacherProfile.create({
        userId: user._id,
        departmentId: resolvedDeptId,
        designation: data.designation,
        officialEmail: cleanEmail,
        phone: data.phone || '',
        roomNumber: data.roomNumber || (data as any).officeRoom || '',
        initials,
        facultyCode,
        category: data.category || 'General',
      });
    }

    return { user, profile };
  }

  static async getTeacherByUserId(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');
    let profile = await TeacherProfile.findOne({ userId })
      .populate('departmentId', 'name shortCode officeRoom email')
      .populate('userId', 'name email role departmentRole status');
    if (!profile && (user.role === 'TEACHER' || user.role === 'DEPT_ADMIN')) {
      let deptId = user.departmentId;
      if (!deptId) {
        const defaultDept = await Department.findOne();
        deptId = defaultDept?._id as any;
      }
      profile = await TeacherProfile.create({
        userId: user._id,
        departmentId: deptId || new mongoose.Types.ObjectId(),
        designation: 'Faculty Member',
        officialEmail: user.email,
        phone: '',
        roomNumber: '',
        initials: user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 3) || 'FAC',
        facultyCode: '',
        category: 'General',
      });
      profile = await TeacherProfile.findById(profile._id)
        .populate('departmentId', 'name shortCode officeRoom email')
        .populate('userId', 'name email role departmentRole status');
    }
    return { user, profile };
  }

  static async updateTeacher(teacherProfileId: string, data: any, caller?: any) {
    let profile: any = null;
    let targetId = teacherProfileId;

    if (targetId === 'me' && caller) {
      targetId = caller._id.toString();
    }

    if (mongoose.Types.ObjectId.isValid(targetId)) {
      profile = await TeacherProfile.findById(targetId);
      if (!profile) {
        profile = await TeacherProfile.findOne({ userId: targetId });
      }
    } else {
      profile = await TeacherProfile.findOne({ userId: targetId });
    }

    if (!profile) {
      if (mongoose.Types.ObjectId.isValid(targetId)) {
        const existingUser = await User.findById(targetId);
        if (existingUser && (existingUser.role === 'TEACHER' || existingUser.role === 'DEPT_ADMIN')) {
          let deptId = existingUser.departmentId;
          if (!deptId) {
            const defaultDept = await Department.findOne();
            deptId = defaultDept?._id as any;
          }
          profile = await TeacherProfile.create({
            userId: existingUser._id,
            departmentId: deptId || new mongoose.Types.ObjectId(),
            designation: data.designation || 'Faculty Member',
            officialEmail: existingUser.email,
            phone: data.phone || '',
            roomNumber: data.roomNumber || data.officeRoom || '',
            initials: data.initials || existingUser.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 3) || 'FAC',
            facultyCode: data.facultyCode || data.facultyId || '',
            category: data.category || 'General',
          });
        }
      }
    }

    if (!profile) {
      throw new Error('Teacher profile not found');
    }

    const user = await User.findById(profile.userId);
    if (!user) {
      throw new Error('Teacher user account not found');
    }

    const isCentralAdmin = caller?.role === 'CENTRAL_ADMIN';
    const isDeptAdmin = caller?.role === 'DEPT_ADMIN';
    const isSelf = caller && caller._id.toString() === user._id.toString();

    if (caller && caller.role === 'TEACHER' && !isSelf) {
      throw new Error('Forbidden: You can only update your own teacher profile');
    }

    if (data.name !== undefined) user.name = data.name.trim();
    if (data.email !== undefined) {
      const targetEmail = data.email.toLowerCase().trim();
      const existing = await User.findOne({ email: targetEmail, _id: { $ne: user._id } });
      if (existing) {
        throw new Error(`Email "${targetEmail}" is already in use by another account (${existing.name}).`);
      }
      user.email = targetEmail;
      profile.officialEmail = targetEmail;
    }
    if ((isCentralAdmin || isDeptAdmin) && data.departmentRole !== undefined) {
      user.departmentRole = data.departmentRole;
      user.role = (data.departmentRole === 'HEAD' || data.departmentRole === 'COORDINATOR') ? 'DEPT_ADMIN' : 'TEACHER';
    }
    if (isCentralAdmin && data.status !== undefined) {
      if (data.status === 'Active' || data.status === 'ACTIVE') {
        user.status = 'ACTIVE';
      } else if (data.status === 'On Leave' || data.status === 'ON_LEAVE') {
        user.status = 'ON_LEAVE';
      } else if (data.status === 'INACTIVE' || data.status === 'Ex Faculty') {
        user.status = 'INACTIVE';
      } else {
        user.status = 'BANNED';
      }
    }
    if (data.password && data.password.trim()) {
      user.password = data.password.trim();
    }

    if (isCentralAdmin && (data.departmentId || data.deptCode)) {
      const deptTarget = data.departmentId || data.deptCode;
      let resolvedDeptId: mongoose.Types.ObjectId | null = null;
      if (mongoose.Types.ObjectId.isValid(deptTarget)) {
        resolvedDeptId = new mongoose.Types.ObjectId(deptTarget);
      } else {
        const dept = await Department.findOne({
          $or: [
            { shortCode: deptTarget.toUpperCase() },
            { name: new RegExp(deptTarget, 'i') },
          ],
        });
        if (dept) resolvedDeptId = dept._id as mongoose.Types.ObjectId;
      }
      if (resolvedDeptId) {
        user.departmentId = resolvedDeptId;
        profile.departmentId = resolvedDeptId;
      }
    }

    await user.save();

    if (data.designation !== undefined) profile.designation = data.designation;
    if (data.phone !== undefined) profile.phone = data.phone;
    if (data.roomNumber !== undefined || data.officeRoom !== undefined) {
      profile.roomNumber = data.roomNumber !== undefined ? data.roomNumber : data.officeRoom;
    }
    if (data.initials !== undefined) profile.initials = data.initials.toUpperCase().trim();
    if (data.facultyCode !== undefined || data.facultyId !== undefined) {
      profile.facultyCode = data.facultyCode || data.facultyId;
    }
    if (data.category !== undefined) {
      profile.category = data.category;
    }
    if (data.officeHours !== undefined) {
      profile.officeHours = data.officeHours;
    }
    if (data.bio !== undefined) {
      profile.bio = data.bio;
    }
    if (data.researchInterests !== undefined) {
      profile.researchInterests = data.researchInterests;
    }
    if (data.avatar !== undefined) {
      profile.avatar = data.avatar;
    }

    await profile.save();

    profile = await TeacherProfile.findById(profile._id)
      .populate('departmentId', 'name shortCode officeRoom email')
      .populate('userId', 'name email role departmentRole status');

    return { user, profile };
  }

  static async deleteTeacher(teacherProfileId: string) {
    const profile = await TeacherProfile.findById(teacherProfileId);
    if (!profile) {
      throw new Error('Teacher profile not found');
    }

    if (profile.userId) {
      await User.findByIdAndDelete(profile.userId);
    }
    await TeacherProfile.findByIdAndDelete(teacherProfileId);

    return { success: true, message: 'Teacher deleted successfully' };
  }

  static async toggleTeacherStatus(teacherProfileId: string) {
    const profile = await TeacherProfile.findById(teacherProfileId);
    if (!profile) {
      throw new Error('Teacher profile not found');
    }
    const user = await User.findById(profile.userId);
    if (!user) {
      throw new Error('Teacher user account not found');
    }
    user.status = user.status === 'ACTIVE' ? 'ON_LEAVE' : 'ACTIVE';
    await user.save();
    return { success: true, status: user.status };
  }

  static async getAllTeachers(departmentId?: string) {
    const filter = departmentId ? { departmentId } : {};
    const profiles = await TeacherProfile.find(filter)
      .populate('userId', 'name email role departmentRole departmentId status')
      .populate('departmentId', 'name shortCode');
    return profiles;
  }

  // ─── Complete Student CRUD ──────────────────────────────────────────────
  static async createOrUpdateStudent(data: {
    name: string;
    studentId: string;
    email?: string;
    phone?: string;
    bloodGroup?: string;
    departmentId?: string;
    deptCode?: string;
    batch?: string;
    batchNumber?: string;
    section?: string;
    currentSection?: string;
    currentSemester?: number;
    status?: string;
    tenureStatus?: 'ACTIVE' | 'EXPIRED' | 'GRADUATED';
    password?: string;
    isCR?: boolean;
  }) {
    if (!data.studentId || !data.name) {
      throw new Error('Student ID and Full Name are required');
    }

    const cleanStudentId = data.studentId.trim().toUpperCase();
    const cleanName = data.name.trim();
    const cleanPhone = (data.phone || '').trim();
    const phoneLast4 = cleanPhone.length >= 4 ? cleanPhone.slice(-4) : '0000';
    const cleanSection = (data.currentSection || data.section || 'A').trim().toUpperCase();
    const cleanBatch = (data.batchNumber || data.batch || '56').trim();
    const cleanBloodGroup = (data.bloodGroup || '').trim().toUpperCase();
    const defaultEmail = `${cleanStudentId.toLowerCase()}@students.bu.edu.bd`;
    const cleanEmail = (data.email || defaultEmail).toLowerCase().trim();

    // Check duplicate studentId
    const existingStudentProfile = await StudentProfile.findOne({
      studentId: { $regex: new RegExp(`^${cleanStudentId}$`, 'i') },
    }).populate('userId', 'name email');

    if (existingStudentProfile) {
      const user = existingStudentProfile.userId as any;
      throw new Error(
        `The Student ID "${cleanStudentId}" is already registered to ${user?.name || 'another student'}. Every student must have a unique Student ID.`
      );
    }

    // Resolve Department
    let resolvedDept: any = null;
    const deptQuery = data.departmentId || data.deptCode || 'CSE';
    if (mongoose.Types.ObjectId.isValid(deptQuery)) {
      resolvedDept = await Department.findById(deptQuery);
    }
    if (!resolvedDept) {
      resolvedDept = await Department.findOne({
        $or: [
          { shortCode: new RegExp(`^${deptQuery}$`, 'i') },
          { name: new RegExp(deptQuery, 'i') },
        ],
      });
    }
    if (!resolvedDept) {
      resolvedDept = await Department.findOne({ shortCode: 'CSE' });
    }
    const resolvedDeptId = resolvedDept._id as mongoose.Types.ObjectId;

    // Resolve or Auto-Create Batch for this department
    let batch = await Batch.findOne({
      departmentId: resolvedDeptId,
      $or: [
        { batchCode: cleanBatch },
        { batchName: new RegExp(cleanBatch, 'i') },
      ],
    });
    if (!batch) {
      batch = await Batch.create({
        departmentId: resolvedDeptId,
        batchName: `Batch ${cleanBatch}`,
        batchCode: cleanBatch,
        sections: [cleanSection],
        currentSemester: data.currentSemester || 1,
        status: 'ACTIVE',
      });
    }

    // Check unique email in User
    let user = await User.findOne({ email: cleanEmail });
    if (user) {
      const isLinkedToStudent = await StudentProfile.findOne({ userId: user._id });
      if (isLinkedToStudent) {
        throw new Error(
          `The email "${cleanEmail}" is already registered to ${user.name}. Every student must have a unique email.`
        );
      }
      user.name = cleanName;
      user.role = 'STUDENT';
      user.departmentRole = 'NONE';
      user.departmentId = resolvedDeptId;
      if (data.password) user.password = data.password;
      await user.save();
    } else {
      user = await User.create({
        name: cleanName,
        email: cleanEmail,
        password: data.password || 'student123',
        role: 'STUDENT',
        departmentRole: 'NONE',
        departmentId: resolvedDeptId,
        isFirstLogin: false,
        status: data.status === 'On Leave' || data.status === 'BANNED' ? 'BANNED' : 'ACTIVE',
      });
    }

    const currentYear = new Date().getFullYear();
    const admissionYear = currentYear - 1;
    const passingYear = admissionYear + 4;
    const tenureStatus = data.tenureStatus || (data.status === 'Expired' ? 'EXPIRED' : 'ACTIVE');

    const studentProfile = await StudentProfile.create({
      userId: user._id,
      studentId: cleanStudentId,
      phone: cleanPhone,
      phoneLast4,
      bloodGroup: cleanBloodGroup,
      departmentId: resolvedDeptId,
      admissionBatchId: batch._id,
      currentBatchId: batch._id,
      currentSection: cleanSection,
      currentSemester: data.currentSemester || 1,
      admissionYear,
      passingYear,
      tenureStatus,
      isCR: data.isCR !== undefined ? Boolean(data.isCR) : false,
    });

    const populated = await StudentProfile.findById(studentProfile._id)
      .populate('userId', 'name email status role')
      .populate('departmentId', 'name shortCode')
      .populate('currentBatchId', 'batchName batchCode currentSemester')
      .populate('admissionBatchId', 'batchName batchCode');

    return populated;
  }

  static async getAllStudents(filters?: {
    departmentId?: string;
    deptCode?: string;
    batch?: string;
    section?: string;
    search?: string;
  }) {
    const query: any = {};

    if (filters?.search && filters.search.trim()) {
      const s = filters.search.trim();
      const sRegex = new RegExp(s, 'i');
      const matchingUsers = await User.find({
        $or: [{ name: sRegex }, { email: sRegex }],
      }).select('_id');
      const userIds = matchingUsers.map(u => u._id);

      query.$or = [
        { studentId: sRegex },
        { phone: sRegex },
        { userId: { $in: userIds } },
      ];
    }

    if (filters?.departmentId || filters?.deptCode) {
      const deptVal = filters.departmentId || filters.deptCode;
      if (deptVal && deptVal !== 'ALL') {
        if (mongoose.Types.ObjectId.isValid(deptVal)) {
          query.departmentId = deptVal;
        } else {
          const dept = await Department.findOne({
            $or: [
              { shortCode: new RegExp(`^${deptVal}$`, 'i') },
              { name: new RegExp(deptVal, 'i') },
            ],
          });
          if (dept) {
            query.departmentId = dept._id;
          }
        }
      }
    }

    if (filters?.batch && filters.batch !== 'ALL') {
      const batchVal = String(filters.batch).trim();
      const cleanNum = batchVal.replace(/[^0-9]/g, '');

      // Find all matching Batch IDs
      const batchConditions: any[] = [
        { batchCode: new RegExp(`^${batchVal}$`, 'i') },
        { batchName: new RegExp(batchVal, 'i') },
      ];
      if (cleanNum) {
        batchConditions.push({ batchCode: cleanNum });
        batchConditions.push({ batchName: new RegExp(`Batch\\s*${cleanNum}`, 'i') });
      }
      if (mongoose.Types.ObjectId.isValid(batchVal)) {
        batchConditions.push({ _id: batchVal });
      }

      const matchingBatches = await Batch.find({ $or: batchConditions });
      const batchIds = matchingBatches.map(b => b._id);

      if (batchIds.length > 0) {
        query.$or = [
          { currentBatchId: { $in: batchIds } },
          { admissionBatchId: { $in: batchIds } },
        ];
      }
    }

    if (filters?.section && filters.section !== 'ALL') {
      query.currentSection = new RegExp(`^${filters.section.trim()}$`, 'i');
    }

    const profiles = await StudentProfile.find(query)
      .populate('userId', 'name email status role')
      .populate('departmentId', 'name shortCode')
      .populate('currentBatchId', 'batchName batchCode currentSemester')
      .populate('admissionBatchId', 'batchName batchCode')
      .sort({ studentId: 1 });

    return profiles;
  }

  static async updateStudent(id: string, data: any) {
    const profile = await StudentProfile.findById(id);
    if (!profile) throw new Error('Student profile not found');

    const user = await User.findById(profile.userId);
    if (user) {
      if (data.name) user.name = data.name.trim();
      if (data.email) {
        const cleanEmail = data.email.toLowerCase().trim();
        const existingEmailUser = await User.findOne({ email: cleanEmail, _id: { $ne: user._id } });
        if (existingEmailUser) {
          throw new Error(
            `The email "${cleanEmail}" is already registered to ${existingEmailUser.name}. Every student must have a unique email.`
          );
        }
        user.email = cleanEmail;
      }
      if (data.status) {
        user.status = data.status === 'On Leave' || data.status === 'BANNED' ? 'BANNED' : 'ACTIVE';
      }
      if (data.password) user.password = data.password;
      await user.save();
    }

    if (data.phone !== undefined) {
      profile.phone = data.phone.trim();
      if (profile.phone.length >= 4) {
        profile.phoneLast4 = profile.phone.slice(-4);
      }
    }
    if (data.currentSection || data.section) {
      profile.currentSection = (data.currentSection || data.section).trim().toUpperCase();
    }
    if (data.currentSemester !== undefined || data.semester !== undefined) {
      const parsedSem = Number(data.currentSemester || data.semester);
      if (!isNaN(parsedSem) && parsedSem >= 1) {
        profile.currentSemester = Math.min(12, Math.max(1, parsedSem));
      }
    }
    if (data.bloodGroup !== undefined) {
      profile.bloodGroup = data.bloodGroup.trim().toUpperCase();
    }
    if (data.status) {
      profile.tenureStatus = data.status === 'Expired' ? 'EXPIRED' : 'ACTIVE';
    }
    if (data.isCR !== undefined) {
      profile.isCR = Boolean(data.isCR);
    }

    if (data.departmentId || data.deptCode) {
      const deptVal = data.departmentId || data.deptCode;
      let d: any = null;
      if (mongoose.Types.ObjectId.isValid(deptVal)) {
        d = await Department.findById(deptVal);
      } else {
        d = await Department.findOne({ shortCode: new RegExp(`^${deptVal}$`, 'i') });
      }
      if (d) {
        profile.departmentId = d._id;
        if (user) {
          user.departmentId = d._id;
          await user.save();
        }
      }
    }

    if (data.batch || data.batchNumber) {
      const cleanBatch = (data.batch || data.batchNumber).trim();
      let b = await Batch.findOne({
        departmentId: profile.departmentId,
        $or: [{ batchCode: cleanBatch }, { batchName: new RegExp(cleanBatch, 'i') }],
      });
      if (!b) {
        b = await Batch.create({
          departmentId: profile.departmentId,
          batchName: `Batch ${cleanBatch}`,
          batchCode: cleanBatch,
          sections: [profile.currentSection || 'A'],
          currentSemester: profile.currentSemester || 1,
        });
      }
      profile.currentBatchId = b._id;
    }

    await profile.save();

    return StudentProfile.findById(id)
      .populate('userId', 'name email status role')
      .populate('departmentId', 'name shortCode')
      .populate('currentBatchId', 'batchName batchCode currentSemester')
      .populate('admissionBatchId', 'batchName batchCode');
  }

  static async deleteStudent(id: string) {
    const profile = await StudentProfile.findById(id);
    if (!profile) throw new Error('Student profile not found');

    if (profile.userId) {
      await User.findByIdAndDelete(profile.userId);
    }
    await StudentProfile.findByIdAndDelete(id);

    return { success: true, message: 'Student successfully deleted from database' };
  }

  // ─── Bulk CSV Upsert (Update Existing Same Row or Create New) ─────────────
  static async bulkUpsertStudents(payload: {
    deptCode?: string;
    departmentId?: string;
    students: Array<{
      studentId: string;
      name: string;
      email?: string;
      phone?: string;
      bloodGroup?: string;
      departmentId?: string;
      deptCode?: string;
      batch?: string;
      batchNumber?: string;
      section?: string;
      currentSection?: string;
      currentSemester?: number;
      status?: string;
      password?: string;
    }>;
  }) {
    const rawStudents = Array.isArray(payload.students) ? payload.students : [];
    if (rawStudents.length === 0) {
      return {
        success: true,
        message: 'No student records received for import.',
        total: 0,
        updatedCount: 0,
        createdCount: 0,
        errors: [],
      };
    }

    // Resolve base department
    let defaultDept: any = null;
    const baseDeptTarget = payload.departmentId || payload.deptCode || 'CSE';
    if (mongoose.Types.ObjectId.isValid(baseDeptTarget)) {
      defaultDept = await Department.findById(baseDeptTarget);
    }
    if (!defaultDept) {
      defaultDept = await Department.findOne({
        $or: [
          { shortCode: new RegExp(`^${baseDeptTarget}$`, 'i') },
          { name: new RegExp(baseDeptTarget, 'i') },
        ],
      });
    }
    if (!defaultDept) {
      defaultDept = await Department.findOne({ shortCode: 'CSE' });
    }

    let updatedCount = 0;
    let createdCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < rawStudents.length; i++) {
      const row = rawStudents[i];
      const cleanStudentId = (row.studentId || '').toString().trim().toUpperCase();
      const cleanName = (row.name || '').toString().trim();

      if (!cleanStudentId || !cleanName) {
        errors.push(`Row ${i + 1}: Skipped (Student ID and Name are required).`);
        continue;
      }

      try {
        const cleanPhone = (row.phone || '').toString().trim();
        const phoneLast4 = cleanPhone.length >= 4 ? cleanPhone.slice(-4) : '0000';
        const cleanSection = (row.currentSection || row.section || 'A').toString().trim().toUpperCase();
        const cleanBatch = (row.batchNumber || row.batch || '65').toString().trim().toUpperCase();
        const cleanBloodGroup = (row.bloodGroup || '').toString().trim().toUpperCase();
        const defaultEmail = `${cleanStudentId.toLowerCase()}@students.bu.edu.bd`;
        const cleanEmail = (row.email || defaultEmail).toString().toLowerCase().trim();
        const cleanSemester = Math.min(12, Math.max(1, Number(row.currentSemester) || 1));
        const tenureStatus = (row.status === 'Expired' || row.status === 'EXPIRED') ? 'EXPIRED' : 'ACTIVE';
        const userStatus = (row.status === 'On Leave' || row.status === 'BANNED') ? 'BANNED' : 'ACTIVE';

        // Resolve row department if different
        let rowDept = defaultDept;
        const rowDeptTarget = row.departmentId || row.deptCode;
        if (rowDeptTarget && rowDeptTarget !== defaultDept?.shortCode && rowDeptTarget !== defaultDept?._id.toString()) {
          if (mongoose.Types.ObjectId.isValid(rowDeptTarget)) {
            const found = await Department.findById(rowDeptTarget);
            if (found) rowDept = found;
          } else {
            const found = await Department.findOne({
              $or: [
                { shortCode: new RegExp(`^${rowDeptTarget}$`, 'i') },
                { name: new RegExp(rowDeptTarget, 'i') },
              ],
            });
            if (found) rowDept = found;
          }
        }
        const resolvedDeptId = rowDept ? rowDept._id : defaultDept._id;

        // Resolve or create batch
        let batch = await Batch.findOne({
          departmentId: resolvedDeptId,
          $or: [
            { batchCode: cleanBatch },
            { batchName: new RegExp(`^Batch ${cleanBatch}$`, 'i') },
          ],
        });
        if (!batch) {
          batch = await Batch.create({
            departmentId: resolvedDeptId,
            batchName: `Batch ${cleanBatch}`,
            batchCode: cleanBatch,
            sections: [cleanSection],
            currentSemester: cleanSemester,
            status: 'ACTIVE',
          });
        } else if (cleanSection && !batch.sections?.includes(cleanSection)) {
          batch.sections.push(cleanSection);
          await batch.save();
        }

        // Look for existing student profile by studentId
        let studentProfile = await StudentProfile.findOne({
          studentId: { $regex: new RegExp(`^${cleanStudentId}$`, 'i') },
        }).populate('userId');

        if (studentProfile) {
          // --- UPDATE EXISTING STUDENT (SAME ROW) ---
          const user = studentProfile.userId as any;
          if (user) {
            user.name = cleanName;
            if (cleanEmail && cleanEmail !== user.email) {
              const emailConflict = await User.findOne({ email: cleanEmail, _id: { $ne: user._id } });
              if (!emailConflict) {
                user.email = cleanEmail;
              }
            }
            user.status = userStatus;
            if (row.password && row.password.trim()) {
              user.password = row.password.trim();
            }
            await user.save();
          }

          if (cleanPhone) {
            studentProfile.phone = cleanPhone;
            studentProfile.phoneLast4 = phoneLast4;
          }
          if (cleanBloodGroup) studentProfile.bloodGroup = cleanBloodGroup;
          if (cleanSection) studentProfile.currentSection = cleanSection;
          studentProfile.currentBatchId = batch._id;
          if (!studentProfile.admissionBatchId) studentProfile.admissionBatchId = batch._id;
          studentProfile.currentSemester = cleanSemester;
          studentProfile.tenureStatus = tenureStatus;
          await studentProfile.save();

          updatedCount++;
        } else {
          // --- CREATE NEW STUDENT ---
          let user = await User.findOne({ email: cleanEmail });
          if (user) {
            user.name = cleanName;
            user.role = 'STUDENT';
            user.departmentRole = 'NONE';
            user.departmentId = resolvedDeptId;
            user.status = userStatus;
            if (row.password && row.password.trim()) {
              user.password = row.password.trim();
            }
            await user.save();
          } else {
            user = await User.create({
              name: cleanName,
              email: cleanEmail,
              password: (row.password && row.password.trim()) || 'student123',
              role: 'STUDENT',
              departmentRole: 'NONE',
              departmentId: resolvedDeptId,
              isFirstLogin: false,
              status: userStatus,
            });
          }

          const currentYear = new Date().getFullYear();
          const admissionYear = currentYear - 1;
          const passingYear = admissionYear + 4;

          await StudentProfile.create({
            userId: user._id,
            studentId: cleanStudentId,
            phone: cleanPhone,
            phoneLast4,
            bloodGroup: cleanBloodGroup,
            departmentId: resolvedDeptId,
            admissionBatchId: batch._id,
            currentBatchId: batch._id,
            currentSection: cleanSection,
            currentSemester: cleanSemester,
            admissionYear,
            passingYear,
            tenureStatus,
          });

          createdCount++;
        }
      } catch (err: any) {
        errors.push(`Row ${i + 1} (${cleanStudentId}): ${err.message}`);
      }
    }

    return {
      success: true,
      message: `Bulk processing complete! ${updatedCount} student(s) updated, ${createdCount} new student(s) enrolled.`,
      total: rawStudents.length,
      updatedCount,
      createdCount,
      errors,
    };
  }
}
