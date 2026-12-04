import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Department } from '../../models/infrastructure/Department.js';
import { SemesterConfig } from '../../models/infrastructure/SemesterConfig.js';
import { StudentProfile } from '../../models/identity/StudentProfile.js';
import { TeacherProfile } from '../../models/identity/TeacherProfile.js';
import { Batch } from '../../models/infrastructure/Batch.js';
import { Room } from '../../models/infrastructure/Room.js';

const findDeptByIdOrCode = async (identifier: string) => {
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    const doc = await Department.findById(identifier);
    if (doc) return doc;
  }
  const cleanCode = identifier.replace(/^dept_/i, '').trim().toUpperCase();
  return await Department.findOne({ shortCode: cleanCode });
};

export class DepartmentController {
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const [departments, studentCounts, teacherCounts, batchCounts, roomCounts] = await Promise.all([
        Department.find().sort({ name: 1 }).lean(),
        StudentProfile.aggregate([{ $group: { _id: '$departmentId', count: { $sum: 1 } } }]),
        TeacherProfile.aggregate([{ $group: { _id: '$departmentId', count: { $sum: 1 } } }]),
        Batch.aggregate([{ $group: { _id: '$departmentId', count: { $sum: 1 } } }]),
        Room.aggregate([{ $group: { _id: '$departmentId', count: { $sum: 1 } } }]),
      ]);

      const toMap = (rows: { _id: any; count: number }[]) => {
        const m = new Map<string, number>();
        rows.forEach((r) => {
          if (r._id) m.set(r._id.toString(), r.count);
        });
        return m;
      };

      const sMap = toMap(studentCounts);
      const tMap = toMap(teacherCounts);
      const bMap = toMap(batchCounts);
      const rMap = toMap(roomCounts);

      const enriched = departments.map((dept: any) => {
        const idStr = dept._id.toString();
        return {
          ...dept,
          studentsCount: sMap.get(idStr) ?? 0,
          facultyCount: tMap.get(idStr) ?? 0,
          batchesCount: bMap.get(idStr) ?? 0,
          roomsCount: rMap.get(idStr) ?? 0,
        };
      });

      res.status(200).json({ success: true, count: enriched.length, departments: enriched });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const {
        name,
        shortCode,
        code,
        officeRoom,
        officeLocation,
        headName,
        headContact,
        email,
        headEmail,
        description,
        building,
        status,
        studentsCount,
        facultyCount,
        roomsCount,
        batchesCount,
        systemType,
      } = req.body;

      const resolvedCode = (shortCode || code || '').trim().toUpperCase();
      const resolvedOffice = officeRoom || officeLocation || '';
      const resolvedEmail = email || headEmail || '';

      if (!name || !resolvedCode) {
        res.status(400).json({ success: false, message: 'Department name and code are required' });
        return;
      }

      // Check if shortCode already exists
      const existing = await Department.findOne({ shortCode: resolvedCode });
      if (existing) {
        res.status(400).json({ success: false, message: `Department with code ${resolvedCode} already exists` });
        return;
      }

      const dept = await Department.create({
        name: name.trim(),
        shortCode: resolvedCode,
        officeRoom: resolvedOffice,
        headName: headName || '',
        headContact: headContact || '',
        email: resolvedEmail,
        building: building || '',
        status: status || 'Active',
        studentsCount: Number(studentsCount) || 0,
        facultyCount: Number(facultyCount) || 0,
        roomsCount: Number(roomsCount) || 0,
        batchesCount: Number(batchesCount) || 0,
      });

      // Automatically configure SemesterConfig (Bi-Semester or Tri-Semester)
      await SemesterConfig.findOneAndUpdate(
        { departmentId: dept._id },
        {
          departmentId: dept._id,
          systemType: systemType || 'BI_SEMESTER',
          totalSemesters: systemType === 'TRI_SEMESTER' ? 12 : 8,
          currentActiveSemester: 1,
        },
        { upsert: true, new: true }
      );

      res.status(201).json({ success: true, department: dept });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const dept = await findDeptByIdOrCode(req.params.id);
      if (!dept) {
        res.status(404).json({ success: false, message: 'Department not found' });
        return;
      }
      const config = await SemesterConfig.findOne({ departmentId: dept._id });
      res.status(200).json({ success: true, department: dept, config });
    } catch (err: any) {
      res.status(404).json({ success: false, message: err.message });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const {
        name,
        shortCode,
        code,
        officeRoom,
        officeLocation,
        headName,
        headContact,
        email,
        headEmail,
        description,
        building,
        status,
        studentsCount,
        facultyCount,
        roomsCount,
        batchesCount,
        systemType,
      } = req.body;

      const dept = await findDeptByIdOrCode(id);
      if (!dept) {
        res.status(404).json({ success: false, message: 'Department not found' });
        return;
      }

      const resolvedCode = (shortCode || code || dept.shortCode).trim().toUpperCase();

      // Check unique shortCode conflict with other departments
      if (resolvedCode !== dept.shortCode) {
        const conflict = await Department.findOne({ shortCode: resolvedCode, _id: { $ne: dept._id } });
        if (conflict) {
          res.status(400).json({ success: false, message: `Department code ${resolvedCode} is already taken` });
          return;
        }
      }

      if (name !== undefined) dept.name = name.trim();
      dept.shortCode = resolvedCode;
      if (officeRoom !== undefined || officeLocation !== undefined) {
        dept.officeRoom = officeRoom !== undefined ? officeRoom : officeLocation;
      }
      if (headName !== undefined) dept.headName = headName;
      if (headContact !== undefined) dept.headContact = headContact;
      if (email !== undefined || headEmail !== undefined) {
        dept.email = email !== undefined ? email : headEmail;
      }
      if (description !== undefined) dept.description = description;
      if (building !== undefined) dept.building = building;
      if (status !== undefined) dept.status = status;
      if (studentsCount !== undefined) dept.studentsCount = Number(studentsCount);
      if (facultyCount !== undefined) dept.facultyCount = Number(facultyCount);
      if (roomsCount !== undefined) dept.roomsCount = Number(roomsCount);
      if (batchesCount !== undefined) dept.batchesCount = Number(batchesCount);

      await dept.save();

      // Update semester config system type if provided
      if (systemType) {
        await SemesterConfig.findOneAndUpdate(
          { departmentId: dept._id },
          {
            systemType,
            totalSemesters: systemType === 'TRI_SEMESTER' ? 12 : 8,
          },
          { upsert: true }
        );
      }

      res.status(200).json({ success: true, department: dept });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const dept = await findDeptByIdOrCode(id);
      if (!dept) {
        res.status(404).json({ success: false, message: 'Department not found' });
        return;
      }

      await Department.findByIdAndDelete(dept._id);
      await SemesterConfig.deleteMany({ departmentId: dept._id });

      res.status(200).json({ success: true, message: `Department ${dept.shortCode} deleted successfully` });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
