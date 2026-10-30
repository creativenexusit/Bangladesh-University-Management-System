import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Batch } from '../../models/infrastructure/Batch.js';
import { Course } from '../../models/infrastructure/Course.js';
import { Department } from '../../models/infrastructure/Department.js';
import { StudentProfile } from '../../models/identity/StudentProfile.js';

export class BatchCourseController {
  // Get all batches with optional department query and live student counts
  static async getAllBatches(req: Request, res: Response): Promise<void> {
    try {
      const { departmentId, deptCode } = req.query;
      const query: any = {};
      const deptVal = departmentId || deptCode;
      if (deptVal && deptVal !== 'ALL') {
        if (mongoose.Types.ObjectId.isValid(deptVal as string)) {
          query.departmentId = deptVal;
        } else {
          const dept = await Department.findOne({ shortCode: new RegExp(`^${deptVal}$`, 'i') });
          if (dept) query.departmentId = dept._id;
        }
      }
      const batches = await Batch.find(query)
        .populate('departmentId', 'name shortCode')
        .sort({ batchCode: 1, 'sections.0': 1 });

      // Aggregate student counts per batch
      const batchIds = batches.map((b) => b._id);
      const studentCounts = await StudentProfile.aggregate([
        {
          $match: {
            $or: [
              { currentBatchId: { $in: batchIds } },
              { admissionBatchId: { $in: batchIds } },
            ],
          },
        },
        {
          $group: {
            _id: { $ifNull: ['$currentBatchId', '$admissionBatchId'] },
            count: { $sum: 1 },
          },
        },
      ]);

      const countMap = new Map<string, number>();
      studentCounts.forEach((sc: any) => {
        if (sc._id) countMap.set(sc._id.toString(), sc.count);
      });

      const batchesWithCount = batches.map((b) => {
        const bObj = b.toObject();
        return {
          ...bObj,
          studentCount: countMap.get(b._id.toString()) || 0,
        };
      });

      res.status(200).json({ success: true, count: batchesWithCount.length, batches: batchesWithCount });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Batch methods by department ID or shortCode
  static async getBatchesByDept(req: Request, res: Response): Promise<void> {
    try {
      let deptId = req.params.departmentId;
      if (!mongoose.Types.ObjectId.isValid(deptId)) {
        const d = await Department.findOne({ shortCode: new RegExp(`^${deptId}$`, 'i') });
        if (d) deptId = d._id.toString();
      }
      const batches = await Batch.find({ departmentId: deptId })
        .populate('departmentId', 'name shortCode')
        .sort({ batchCode: 1, 'sections.0': 1 });

      const batchIds = batches.map((b) => b._id);
      const studentCounts = await StudentProfile.aggregate([
        {
          $match: {
            $or: [
              { currentBatchId: { $in: batchIds } },
              { admissionBatchId: { $in: batchIds } },
            ],
          },
        },
        {
          $group: {
            _id: { $ifNull: ['$currentBatchId', '$admissionBatchId'] },
            count: { $sum: 1 },
          },
        },
      ]);

      const countMap = new Map<string, number>();
      studentCounts.forEach((sc: any) => {
        if (sc._id) countMap.set(sc._id.toString(), sc.count);
      });

      const batchesWithCount = batches.map((b) => {
        const bObj = b.toObject();
        return {
          ...bObj,
          studentCount: countMap.get(b._id.toString()) || 0,
        };
      });

      res.status(200).json({ success: true, count: batchesWithCount.length, batches: batchesWithCount });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Create Batch
  static async createBatch(req: Request, res: Response): Promise<void> {
    try {
      const { departmentId, deptCode, batchCode, batchName, sections, currentSemester, status } = req.body;
      const deptTarget = departmentId || deptCode || 'ARCH';
      let resolvedDeptId: any = null;

      if (mongoose.Types.ObjectId.isValid(deptTarget)) {
        resolvedDeptId = deptTarget;
      } else {
        const dept = await Department.findOne({
          $or: [
            { shortCode: new RegExp(`^${deptTarget}$`, 'i') },
            { name: new RegExp(deptTarget, 'i') },
          ],
        });
        if (dept) resolvedDeptId = dept._id;
      }

      if (!resolvedDeptId) {
        res.status(400).json({ success: false, message: 'Invalid or missing department' });
        return;
      }

      const cleanCode = (batchCode || '').toString().trim().toUpperCase();
      if (!cleanCode) {
        res.status(400).json({ success: false, message: 'Batch number/code is required' });
        return;
      }

      let cleanSections: string[] = ['A'];
      if (Array.isArray(sections)) {
        cleanSections = sections.map((s: any) => String(s).trim().toUpperCase()).filter(Boolean);
      } else if (typeof sections === 'string' && sections.trim()) {
        cleanSections = sections.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
      }
      if (cleanSections.length === 0) cleanSections = ['A'];

      // Check uniqueness in same department:
      // The same batch can exist multiple times if the section is different!
      // Only reject if the SAME batch code and overlapping section already exists in this department.
      const existing = await Batch.findOne({
        departmentId: resolvedDeptId,
        batchCode: cleanCode,
        sections: { $in: cleanSections },
      });
      if (existing) {
        const conflict = cleanSections.find((s) => existing.sections?.includes(s)) || cleanSections[0];
        res.status(400).json({
          success: false,
          message: `Batch "${cleanCode}" with Section "${conflict}" already exists in this department.`,
        });
        return;
      }

      const cleanName = (batchName || `Batch ${cleanCode}`).trim();

      // Semester 1 to 12
      const semNum = Math.min(12, Math.max(1, Number(currentSemester) || 1));
      const VALID_STATUSES = ['ACTIVE', 'INACTIVE', 'GRADUATED'];
      const batchStatus = status && VALID_STATUSES.includes(status.toUpperCase()) ? status.toUpperCase() : 'ACTIVE';

      const batch = await Batch.create({
        departmentId: resolvedDeptId,
        batchName: cleanName,
        batchCode: cleanCode,
        sections: cleanSections,
        currentSemester: semNum,
        status: batchStatus,
      });

      const populated = await Batch.findById(batch._id).populate('departmentId', 'name shortCode');
      res.status(201).json({
        success: true,
        message: `Batch ${cleanCode} created successfully`,
        batch: { ...populated?.toObject(), studentCount: 0 },
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Update Batch
  static async updateBatch(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { batchCode, batchName, sections, currentSemester, status, departmentId, deptCode } = req.body;

      const batch = await Batch.findById(id);
      if (!batch) {
        res.status(404).json({ success: false, message: 'Batch not found' });
        return;
      }

      if (departmentId || deptCode) {
        const deptTarget = departmentId || deptCode;
        if (mongoose.Types.ObjectId.isValid(deptTarget)) {
          batch.departmentId = deptTarget;
        } else {
          const dept = await Department.findOne({
            $or: [
              { shortCode: new RegExp(`^${deptTarget}$`, 'i') },
              { name: new RegExp(deptTarget, 'i') },
            ],
          });
          if (dept) batch.departmentId = dept._id as any;
        }
      }

      if (batchCode || sections !== undefined) {
        const targetCode = batchCode ? batchCode.toString().trim().toUpperCase() : batch.batchCode;
        let cleanSections: string[] = batch.sections;
        if (sections !== undefined) {
          if (Array.isArray(sections)) {
            cleanSections = sections.map((s: any) => String(s).trim().toUpperCase()).filter(Boolean);
          } else if (typeof sections === 'string' && sections.trim()) {
            cleanSections = sections.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
          }
          if (cleanSections.length === 0) cleanSections = ['A'];
        }

        // Check uniqueness in same department:
        // Allow same batch if section is different!
        const duplicate = await Batch.findOne({
          departmentId: batch.departmentId,
          batchCode: targetCode,
          sections: { $in: cleanSections },
          _id: { $ne: batch._id },
        });
        if (duplicate) {
          const conflict = cleanSections.find((s) => duplicate.sections?.includes(s)) || cleanSections[0];
          res.status(400).json({
            success: false,
            message: `Batch "${targetCode}" with Section "${conflict}" already exists in this department.`,
          });
          return;
        }
        if (batchCode) batch.batchCode = targetCode;
        if (sections !== undefined) batch.sections = cleanSections;
      }

      if (batchName) batch.batchName = batchName.trim();

      if (currentSemester !== undefined) {
        batch.currentSemester = Math.min(12, Math.max(1, Number(currentSemester) || 1));
      }

      if (status !== undefined) {
        const VALID_STATUSES = ['ACTIVE', 'INACTIVE', 'GRADUATED'];
        const upper = status.toUpperCase();
        if (VALID_STATUSES.includes(upper)) {
          batch.status = upper as any;
        }
      }

      await batch.save();

      const populated = await Batch.findById(batch._id).populate('departmentId', 'name shortCode');
      const studentCount = await StudentProfile.countDocuments({
        $or: [{ currentBatchId: batch._id }, { admissionBatchId: batch._id }],
      });

      res.status(200).json({
        success: true,
        message: `Batch ${batch.batchCode} updated successfully`,
        batch: { ...populated?.toObject(), studentCount },
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Delete Batch
  static async deleteBatch(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const batch = await Batch.findById(id);
      if (!batch) {
        res.status(404).json({ success: false, message: 'Batch not found' });
        return;
      }

      // Check if there are active students enrolled in this batch
      const studentCount = await StudentProfile.countDocuments({
        $or: [{ currentBatchId: batch._id }, { admissionBatchId: batch._id }],
      });
      if (studentCount > 0) {
        res.status(400).json({
          success: false,
          message: `Cannot delete Batch ${batch.batchCode} because ${studentCount} student(s) are currently enrolled in it. Please reassign or remove students first.`,
        });
        return;
      }

      await Batch.findByIdAndDelete(id);
      res.status(200).json({ success: true, message: `Batch ${batch.batchCode} deleted successfully` });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Course methods
  static async getAllCourses(req: Request, res: Response): Promise<void> {
    try {
      const { departmentId, deptCode } = req.query;
      const query: any = {};
      const deptVal = departmentId || deptCode;
      if (deptVal && deptVal !== 'ALL') {
        if (mongoose.Types.ObjectId.isValid(deptVal as string)) {
          query.departmentId = deptVal;
        } else {
          const dept = await Department.findOne({ shortCode: new RegExp(`^${deptVal}$`, 'i') });
          if (dept) query.departmentId = dept._id;
        }
      }
      const courses = await Course.find(query)
        .populate('departmentId', 'name shortCode')
        .sort({ code: 1 });
      res.status(200).json({ success: true, count: courses.length, courses });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async getCoursesByDept(req: Request, res: Response): Promise<void> {
    try {
      const deptParam = req.params.departmentId;
      let targetDeptId: any = deptParam;

      if (!mongoose.Types.ObjectId.isValid(deptParam)) {
        const dept = await Department.findOne({
          shortCode: { $regex: new RegExp(`^${deptParam}$`, 'i') },
        });
        if (dept) {
          targetDeptId = dept._id;
        } else {
          res.status(200).json({ success: true, count: 0, courses: [] });
          return;
        }
      }

      const courses = await Course.find({ departmentId: targetDeptId }).sort({ code: 1 });
      res.status(200).json({ success: true, count: courses.length, courses });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async createCourse(req: Request, res: Response): Promise<void> {
    try {
      let { departmentId, code, title, credits, type, semester, termCode, status } = req.body;

      if (departmentId && !mongoose.Types.ObjectId.isValid(departmentId)) {
        const dept = await Department.findOne({
          shortCode: { $regex: new RegExp(`^${departmentId}$`, 'i') },
        });
        if (dept) {
          departmentId = dept._id;
        }
      }

      const course = await Course.create({
        departmentId,
        code: code?.toUpperCase()?.trim(),
        title: title?.trim(),
        credits: Number(credits) || 3.0,
        type: type ? String(type).toUpperCase() : 'THEORY',
        semester: semester || '',
        termCode: termCode || '',
        status: status || 'Active',
      });

      res.status(201).json({ success: true, course });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async updateCourse(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updates = { ...req.body };
      if (updates.code) updates.code = updates.code.toUpperCase().trim();
      if (updates.credits) updates.credits = Number(updates.credits);
      if (updates.type) updates.type = String(updates.type).toUpperCase();

      const course = await Course.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
      if (!course) {
        res.status(404).json({ success: false, message: 'Course not found' });
        return;
      }

      res.status(200).json({ success: true, course });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async deleteCourse(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const course = await Course.findByIdAndDelete(id);
      if (!course) {
        res.status(404).json({ success: false, message: 'Course not found' });
        return;
      }

      res.status(200).json({ success: true, message: `Course ${course.code} deleted successfully` });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}

