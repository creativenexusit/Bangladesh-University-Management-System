import { Request, Response } from 'express';
import { ExamRoutineService } from '../../services/examination/examRoutineService.js';
import path from 'path';
import fs from 'fs';
import xlsx from 'xlsx';

export class ExamRoutineController {
  /** GET /api/examination/routine/all */
  static async getAllExamRoutines(req: Request, res: Response): Promise<void> {
    try {
      const { deptCode, departmentId, term, sessionType, batch, status } = req.query;
      const exams = await ExamRoutineService.getAllExamRoutines({
        deptCode: deptCode as string,
        departmentId: departmentId as string,
        term: term as string,
        sessionType: sessionType as string,
        batch: batch as string,
        status: status as string,
      });
      res.status(200).json({ success: true, count: exams.length, exams });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /** POST /api/examination/routine/slot — Create or update exam slot */
  static async upsertExamSlot(req: Request, res: Response): Promise<void> {
    try {
      const exam = await ExamRoutineService.upsertExamSlot(req.body);
      res.status(200).json({ success: true, message: 'Exam slot saved successfully', exam });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  /** DELETE /api/examination/routine/slot/:examRoutineId */
  static async deleteExamSlot(req: Request, res: Response): Promise<void> {
    try {
      await ExamRoutineService.deleteExamSlot(req.params.examRoutineId);
      res.status(200).json({ success: true, message: 'Exam slot deleted' });
    } catch (err: any) {
      res.status(404).json({ success: false, message: err.message });
    }
  }

  /** GET /api/examination/routine/dept/:departmentId */
  static async getDepartmentExamSchedule(req: Request, res: Response): Promise<void> {
    try {
      const { semesterNumber, batch, batchId, status, term, sessionType } = req.query;
      const exams = await ExamRoutineService.getDepartmentExamSchedule(
        req.params.departmentId,
        {
          semesterNumber: semesterNumber ? Number(semesterNumber) : undefined,
          batch: batch as string | undefined,
          batchId: batchId as string | undefined,
          status: status as string | undefined,
          term: term as string | undefined,
          sessionType: sessionType as string | undefined,
        }
      );
      res.status(200).json({ success: true, count: exams.length, exams });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /api/examination/routine/student */
  static async getStudentExamSchedule(req: Request, res: Response): Promise<void> {
    try {
      const { batch, batchId, section, deptCode } = req.query;
      const targetBatch = (batch as string) || (batchId as string) || '';
      if (!targetBatch) {
        res.status(400).json({ success: false, message: 'batch is required' });
        return;
      }
      const exams = await ExamRoutineService.getStudentExamSchedule(
        targetBatch,
        section as string,
        deptCode as string
      );
      res.status(200).json({ success: true, count: exams.length, exams });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /api/examination/routine/teacher/:teacherProfileId */
  static async getTeacherExamSchedule(req: Request, res: Response): Promise<void> {
    try {
      const exams = await ExamRoutineService.getTeacherExamSchedule(req.params.teacherProfileId);
      res.status(200).json({ success: true, count: exams.length, exams });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /** POST /api/examination/routine/publish */
  static async bulkPublish(req: Request, res: Response): Promise<void> {
    try {
      const { departmentCode, term, sessionType } = req.body;
      const result = await ExamRoutineService.bulkPublish(
        departmentCode || 'CSE',
        term,
        sessionType
      );
      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /** POST /api/examination/routine/seed-excel */
  static async seedExcel(req: Request, res: Response): Promise<void> {
    try {
      const xlsxPath = path.resolve(process.cwd(), '..', 'MidTerm-Routine-Fall26.xlsx');
      const altPath = path.resolve(process.cwd(), 'MidTerm-Routine-Fall26.xlsx');
      const filePath = fs.existsSync(xlsxPath) ? xlsxPath : (fs.existsSync(altPath) ? altPath : null);

      if (!filePath) {
        res.status(404).json({ success: false, message: 'MidTerm-Routine-Fall26.xlsx file not found on server' });
        return;
      }

      const XLSX = xlsx;
      const wb = XLSX.readFile(filePath);
      const parsedItems: any[] = [];

      wb.SheetNames.forEach((sheetName: string, sheetIdx: number) => {
        const ws = wb.Sheets[sheetName];
        const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });
        if (!rows || rows.length < 6) return;

        const dateStr = sheetName.trim();
        const dayLine = (rows[2] && rows[2].find((c: any) => c && typeof c === 'string' && (c.includes('Day') || c.includes('Date')))) || '';
        const dayMatch = dayLine.match(/Day\s*(\d+)/i);
        const dayNum = dayMatch ? `Day ${dayMatch[1].padStart(2, '0')}` : `Day ${String(sheetIdx + 1).padStart(2, '0')}`;
        const dowMatch = dayLine.match(/(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)/i);
        const dow = dowMatch ? dowMatch[1] : '';

        let examDateObj = new Date();
        const dateParts = dateStr.split('.');
        if (dateParts.length === 3) {
          examDateObj = new Date(Number(dateParts[2]), Number(dateParts[1]) - 1, Number(dateParts[0]));
        }

        const r5 = rows[5] || [];
        const slotCols: { col: number; timeSlot: string; program: string }[] = [];
        for (let c = 0; c < r5.length; c++) {
          if (r5[c] && typeof r5[c] === 'string' && r5[c].toLowerCase().includes('course')) {
            const timeSlot = (rows[4] && rows[4][c]) || (rows[4] && rows[4][c - 1]) || (rows[4] && rows[4][c + 1]) || '10:00 AM - 11:30 AM';
            const program = (rows[3] && rows[3][c]) || (rows[3] && rows[3][c - 1]) || (rows[3] && rows[3][c + 1]) || 'Day Program';
            slotCols.push({ col: c, timeSlot: String(timeSlot).trim(), program: String(program).trim() });
          }
        }

        let lastRoomBySlot: Record<number, string> = {};
        for (let r = 6; r < rows.length; r++) {
          const row = rows[r];
          if (!row) continue;
          slotCols.forEach((sc) => {
            const course = row[sc.col];
            if (course && String(course).trim() && !String(course).toLowerCase().includes('empty')) {
              const batch = row[sc.col + 1] ? String(row[sc.col + 1]).trim() : '';
              const invigilators = row[sc.col + 2] ? String(row[sc.col + 2]).trim() : '';
              let room = row[sc.col + 3] ? String(row[sc.col + 3]).trim() : '';
              if (room) {
                lastRoomBySlot[sc.col] = room;
              } else {
                room = lastRoomBySlot[sc.col] || '';
              }
              const studentCount = row[sc.col + 4] ? Number(row[sc.col + 4]) : 30;
              const invigList = invigilators.split(',').map((s) => s.trim()).filter(Boolean);
              const primaryInvig = invigList[0] || '';
              const coInvigs = invigList.slice(1).join(', ');

              parsedItems.push({
                departmentCode: 'CSE',
                institution: 'BU',
                examTitle: 'Mid Term Exam Routine, Fall 2026',
                term: 'Fall 2026',
                academicYear: '2026-2027',
                academicSystem: 'Trimester',
                sessionType: 'Midterm',
                examType: 'MIDTERM',
                dayNumber: dayNum,
                examDate: examDateObj,
                examDateStr: dateStr,
                dayOfWeek: dow,
                programType: sc.program,
                timeSlot: sc.timeSlot,
                batch: batch,
                section: 'A',
                courseCode: String(course).trim(),
                courseTitle: String(course).trim(),
                roomCode: room,
                invigilator: primaryInvig,
                coInvigilators: coInvigs,
                studentCount: studentCount || 30,
                colorTag: '#00c000',
                status: 'PUBLISHED',
              });
            }
          });
        }
      });

      const result = await ExamRoutineService.bulkSeedFromList(parsedItems);
      res.status(200).json({ success: true, message: `Successfully seeded ${result.count} exam slots from Excel`, count: result.count });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
export default ExamRoutineController;

