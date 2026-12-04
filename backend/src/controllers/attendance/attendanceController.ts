import { Request, Response } from 'express';
import { OfflineSyncService } from '../../services/attendance/offlineSyncService.js';
import { AuthenticatedRequest } from '../../middlewares/authMiddleware.js';
import { CourseAttendanceSheet } from '../../models/attendance/CourseAttendanceSheet.js';

export class AttendanceController {
  // Ingest offline attendance session (idempotent with UUID)
  static async syncAttendanceSession(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const teacherId = req.user?._id.toString() || req.body.takenByTeacherId;
      const result = await OfflineSyncService.ingestSession({
        ...req.body,
        takenByTeacherId: teacherId,
      });

      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Get student attendance percentage in a course
  static async getStudentAttendance(req: Request, res: Response): Promise<void> {
    try {
      const { courseAssignmentId, studentRoll } = req.query;
      if (!courseAssignmentId || !studentRoll) {
        res.status(400).json({ success: false, message: 'courseAssignmentId and studentRoll required' });
        return;
      }
      const stats = await OfflineSyncService.getStudentAttendancePercentage(
        courseAssignmentId as string,
        studentRoll as string
      );
      res.status(200).json({ success: true, stats });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get all attendance sessions for a course
  static async getCourseSessions(req: Request, res: Response): Promise<void> {
    try {
      const sessions = await OfflineSyncService.getCourseSessions(req.params.courseAssignmentId);
      res.status(200).json({ success: true, count: sessions.length, sessions });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get real course attendance and marks sheet from Database
  static async getCourseSheet(req: Request, res: Response): Promise<void> {
    try {
      const { deptCode, courseCode, batch, section, courseAssignmentId } = req.query;
      const cleanDept = String(deptCode || 'CSE').trim().toUpperCase();
      const codeStr = String(courseCode || '').trim();
      const cleanCode = codeStr.replace(/[\s-]+/g, '').toUpperCase();
      const batchStr = String(batch || '').trim().replace(/\D/g, '');
      const secStr = String(section || 'A').trim().toUpperCase();

      let sheet = null;
      if (courseAssignmentId) {
        sheet = await CourseAttendanceSheet.findOne({ courseAssignmentId });
      }

      if (!sheet && codeStr) {
        sheet = await CourseAttendanceSheet.findOne({
          deptCode: cleanDept,
          courseCode: { $regex: new RegExp(`^${codeStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
          batch: { $regex: new RegExp(`^${batchStr}$`, 'i') },
          section: { $regex: new RegExp(`^${secStr}$`, 'i') },
        });

        if (!sheet && cleanCode) {
          const allSheets = await CourseAttendanceSheet.find({ deptCode: cleanDept });
          sheet = allSheets.find(s => {
            const sClean = s.courseCode.replace(/[\s-]+/g, '').toUpperCase();
            const sBatch = s.batch.replace(/\D/g, '');
            const sSec = s.section.toUpperCase();
            return sClean === cleanCode && (!batchStr || sBatch === batchStr) && (!secStr || sSec === secStr);
          }) || null;
        }
      }

      if (!sheet) {
        res.status(200).json({
          success: true,
          sheet: {
            deptCode: cleanDept,
            courseCode: codeStr,
            batch: batchStr,
            section: secStr,
            lectureDates: [],
            records: {},
            maxMarksMap: {},
            activeAssessmentIds: ['ct1'],
            notices: [],
          },
        });
        return;
      }

      // Consolidate all dates from lectureDates AND student records so every date shows as a column
      const dateSet = new Set<string>(sheet.lectureDates || []);
      const records = sheet.records || {};
      Object.values(records).forEach((r: any) => {
        if (r?.attendanceByDate && typeof r.attendanceByDate === 'object') {
          Object.keys(r.attendanceByDate).forEach((d) => {
            if (typeof d === 'string' && d.trim()) dateSet.add(d.trim());
          });
        }
      });
      const consolidatedDates = Array.from(dateSet).sort();

      const responseSheet = sheet.toObject();
      responseSheet.lectureDates = consolidatedDates;

      res.status(200).json({ success: true, sheet: responseSheet });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Save real course attendance and marks sheet directly to Database
  static async saveCourseSheet(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const {
        courseAssignmentId,
        deptCode,
        courseCode,
        batch,
        section,
        lectureDates = [],
        records = {},
        maxMarksMap = {},
        activeAssessmentIds = ['ct1'],
        notices = [],
      } = req.body;

      const cleanDept = String(deptCode || 'CSE').trim().toUpperCase();
      const codeStr = String(courseCode || '').trim().toUpperCase();
      const batchStr = String(batch || '').trim();
      const secStr = String(section || 'A').trim().toUpperCase();

      if (!codeStr || !batchStr) {
        res.status(400).json({ success: false, message: 'courseCode and batch are required' });
        return;
      }

      // Consolidate dates from lectureDates and all student records
      const dateSet = new Set<string>(Array.isArray(lectureDates) ? lectureDates : []);
      if (typeof records === 'object' && records !== null) {
        Object.values(records).forEach((r: any) => {
          if (r?.attendanceByDate && typeof r.attendanceByDate === 'object') {
            Object.keys(r.attendanceByDate).forEach((d) => {
              if (typeof d === 'string' && d.trim()) dateSet.add(d.trim());
            });
          }
        });
      }
      const finalLectureDates = Array.from(dateSet).sort();

      const updateData: any = {
        deptCode: cleanDept,
        courseCode: codeStr,
        batch: batchStr,
        section: secStr,
        lectureDates: finalLectureDates,
        records: typeof records === 'object' ? records : {},
        maxMarksMap: typeof maxMarksMap === 'object' ? maxMarksMap : {},
        activeAssessmentIds: Array.isArray(activeAssessmentIds) ? activeAssessmentIds : ['ct1'],
        notices: Array.isArray(notices) ? notices : [],
        lastUpdatedBy: req.user?._id,
      };

      if (courseAssignmentId) {
        updateData.courseAssignmentId = courseAssignmentId;
      }

      const sheet = await CourseAttendanceSheet.findOneAndUpdate(
        {
          deptCode: cleanDept,
          courseCode: codeStr,
          batch: batchStr,
          section: secStr,
        },
        updateData,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      res.status(200).json({
        success: true,
        message: 'Course attendance & marks sheet saved to database',
        sheet,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get student specific attendance & marks from Database
  static async getStudentSheet(req: Request, res: Response): Promise<void> {
    try {
      const { deptCode, courseCode, batch, section, studentRoll, studentProfileId } = req.query;
      const cleanDept = String(deptCode || 'CSE').trim().toUpperCase();
      const codeStr = String(courseCode || '').trim();
      const cleanCode = codeStr.replace(/[\s-]+/g, '').toUpperCase();
      const numCode = codeStr.replace(/\D/g, '');
      const batchStr = String(batch || '').trim().replace(/\D/g, '');
      const secStr = String(section || 'A').trim().toUpperCase();

      const candidateIds: string[] = [
        String(studentRoll || '').trim(),
        String(studentProfileId || '').trim(),
        studentRoll ? String(studentRoll).replace(/\D/g, '') : '',
      ].filter(Boolean);

      const allSheets = await CourseAttendanceSheet.find({ deptCode: cleanDept });

      // 1. Try exact course + batch + section
      let sheet = allSheets.find(s => {
        const sClean = s.courseCode.replace(/[\s-]+/g, '').toUpperCase();
        const sBatch = s.batch.replace(/\D/g, '');
        const sSec = s.section.toUpperCase();
        const sNum = s.courseCode.replace(/\D/g, '');
        const matchCourse = sClean === cleanCode || (numCode.length >= 3 && sNum === numCode);
        return matchCourse && (!batchStr || sBatch === batchStr) && (!secStr || sSec === secStr);
      });

      // 2. If not found, check if student is recorded in any sheet for this courseCode
      if (!sheet && candidateIds.length > 0) {
        sheet = allSheets.find(s => {
          const sClean = s.courseCode.replace(/[\s-]+/g, '').toUpperCase();
          const sNum = s.courseCode.replace(/\D/g, '');
          const matchCourse = sClean === cleanCode || (numCode.length >= 3 && sNum === numCode);
          if (!matchCourse) return false;
          const records = s.records || {};
          return candidateIds.some(cid => Boolean(records[cid]));
        });
      }

      // 3. Fallback: match by course code in department
      if (!sheet) {
        sheet = allSheets.find(s => {
          const sClean = s.courseCode.replace(/[\s-]+/g, '').toUpperCase();
          const sNum = s.courseCode.replace(/\D/g, '');
          return sClean === cleanCode || (numCode.length >= 3 && sNum === numCode);
        });
      }

      if (!sheet) {
        res.status(200).json({
          success: true,
          found: false,
          dates: [],
          studentRecord: null,
          maxMarksMap: {},
          activeAssessmentIds: ['ct1'],
          notices: [],
        });
        return;
      }

      let studentRecord: any = null;
      const records = sheet.records || {};
      for (const id of candidateIds) {
        if (id && records[id]) {
          studentRecord = records[id];
          break;
        }
      }

      if (!studentRecord) {
        for (const [k, v] of Object.entries(records)) {
          if (candidateIds.some(cid => k.trim() === cid || k.replace(/\D/g, '') === cid)) {
            studentRecord = v;
            break;
          }
        }
      }

      // Consolidate dates from lectureDates AND student's own attendanceByDate
      const dateSet = new Set<string>(sheet.lectureDates || []);
      if (studentRecord?.attendanceByDate) {
        Object.keys(studentRecord.attendanceByDate).forEach((d) => {
          if (typeof d === 'string' && d.trim()) dateSet.add(d.trim());
        });
      }
      const consolidatedDates = Array.from(dateSet).sort();

      res.status(200).json({
        success: true,
        found: true,
        dates: consolidatedDates,
        studentRecord,
        maxMarksMap: sheet.maxMarksMap || {},
        activeAssessmentIds: (sheet as any).activeAssessmentIds || ['ct1'],
        notices: (sheet as any).notices || [],
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
  // Get all course attendance and assessment sheets for a student from MongoDB Atlas
  static async getStudentAllCourseSheets(req: Request, res: Response): Promise<void> {
    try {
      const { studentRoll, studentProfileId, deptCode } = req.query;
      const cleanDept = String(deptCode || 'CSE').trim().toUpperCase();
      const candidateIds: string[] = [
        String(studentRoll || '').trim(),
        String(studentProfileId || '').trim(),
        studentRoll ? String(studentRoll).replace(/\D/g, '') : '',
      ].filter(Boolean);

      const allSheets = await CourseAttendanceSheet.find(
        cleanDept ? { deptCode: cleanDept } : {}
      );

      const courseMap: Record<string, any> = {};

      allSheets.forEach(sheet => {
        const code = sheet.courseCode;
        const cleanCode = code.replace(/[\s-]+/g, '').toUpperCase();
        let studentRecord: any = null;
        const records = sheet.records || {};
        for (const id of candidateIds) {
          if (id && records[id]) {
            studentRecord = records[id];
            break;
          }
        }
        if (!studentRecord) {
          for (const [k, v] of Object.entries(records)) {
            if (candidateIds.some(cid => k.trim() === cid || k.replace(/\D/g, '') === cid)) {
              studentRecord = v;
              break;
            }
          }
        }

        const dateSet = new Set<string>(sheet.lectureDates || []);
        if (studentRecord?.attendanceByDate) {
          Object.keys(studentRecord.attendanceByDate).forEach(d => {
            if (typeof d === 'string' && d.trim()) dateSet.add(d.trim());
          });
        }

        const item = {
          courseCode: code,
          batch: sheet.batch,
          section: sheet.section,
          dates: Array.from(dateSet).sort(),
          studentRecord,
          maxMarksMap: sheet.maxMarksMap || {},
          activeAssessmentIds: (sheet as any).activeAssessmentIds || ['ct1'],
          notices: (sheet as any).notices || [],
        };

        courseMap[code] = item;
        courseMap[cleanCode] = item;
      });

      res.status(200).json({ success: true, courseMap });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
