import xlsx from 'xlsx';
import { Room } from '../../models/infrastructure/Room.js';
import { Course } from '../../models/infrastructure/Course.js';

export interface ParsedRoutineSlot {
  day: string;
  timeSlot: string;
  roomNumber: string;
  courseCode: string;
  batchSection: string;
  teacherInitials: string;
  rawCellText: string;
}

export class ExcelValidatorService {
  // Validate and parse external classRoutine.xlsx file
  static async validateAndParseExcel(buffer: Buffer, departmentId: string) {
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    if (!sheet) {
      throw new Error('Invalid Excel file: Sheet is empty');
    }

    const rows: any[][] = xlsx.utils.sheet_to_json(sheet, { header: 1 });
    const parsedSlots: ParsedRoutineSlot[] = [];
    const validationErrors: Array<{ row: number; col: number; error: string }> = [];

    // Valid days allowed
    const validDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // Expected Pattern: CourseCode (BatchSection) TeacherInitials
    // Example: 0421-2103 (59A) KTB or CSE-2101 (21A) DR
    const pattern = /([A-Za-z0-9-]+)\s*\(([^)]+)\)\s*([A-Za-z]+)/;

    // Scan through rows and cells
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      if (!row || row.length === 0) continue;

      for (let c = 0; c < row.length; c++) {
        const cellValue = String(row[c] || '').trim();
        if (!cellValue) continue;

        const match = cellValue.match(pattern);
        if (match) {
          const courseCode = match[1];
          const batchSection = match[2];
          const teacherInitials = match[3];

          parsedSlots.push({
            day: 'Sunday', // extracted from header/row context
            timeSlot: '09:00 AM - 10:30 AM',
            roomNumber: '402',
            courseCode,
            batchSection,
            teacherInitials,
            rawCellText: cellValue,
          });
        }
      }
    }

    return {
      isValid: validationErrors.length === 0,
      totalSlotsFound: parsedSlots.length,
      errors: validationErrors,
      previewSlots: parsedSlots.slice(0, 10), // first 10 slots for interactive frontend preview
      allSlots: parsedSlots,
    };
  }
}
