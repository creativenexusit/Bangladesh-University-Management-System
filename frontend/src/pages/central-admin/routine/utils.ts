import { ClassRoutineItem, TimeSlotConfig } from '../../../features/admin/adminEntityStore';
import { RoutineRoomRow } from './types';
import { DAYS, norm } from './constants';

// Export Master Spreadsheet to CSV
export const exportMasterCSV = (
  activeSemester: string,
  selectedDay: string,
  timeSlots: TimeSlotConfig[],
  allSheetRooms: RoutineRoomRow[],
  routineCellMap: Map<string, ClassRoutineItem>
) => {
  const headers = [
    'Floor',
    'Room No',
    ...timeSlots.slice(0, 4).map(s => s.label),
    'BREAK',
    ...timeSlots.slice(4).map(s => s.label),
  ];
  const rows: string[][] = [];

  allSheetRooms.forEach(room => {
    const rowData = [room.floor, room.roomCode];

    // First 4 slots
    timeSlots.slice(0, 4).forEach(slot => {
      const item = routineCellMap.get(`${norm(room.roomCode)}_${slot.id}`);
      if (item) {
        const sec = item.section ? `(${item.section})` : '';
        rowData.push(`"${item.courseCode} ${item.batch}${sec} ${item.teacherCode || item.teacherName}"`);
      } else {
        rowData.push('""');
      }
    });

    // Break column
    rowData.push('"BREAK"');

    // Remaining slots (slot 5-8)
    timeSlots.slice(4).forEach(slot => {
      const item = routineCellMap.get(`${norm(room.roomCode)}_${slot.id}`);
      if (item) {
        const sec = item.section ? `(${item.section})` : '';
        rowData.push(`"${item.courseCode} ${item.batch}${sec} ${item.teacherCode || item.teacherName}"`);
      } else {
        rowData.push('""');
      }
    });

    rows.push(rowData);
  });

  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [`"Class Routine of ${activeSemester} (${selectedDay})"`, headers.join(','), ...rows.map(e => e.join(','))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Class_Routine_${activeSemester.replace(/[\s-]+/g, '_')}_${selectedDay}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Export Batch Routine to CSV
export const exportBatchCSV = (title: string, batchItems: ClassRoutineItem[]) => {
  const headers = ['Day', 'Course code', 'course title', 'Teacher', 'Time start', 'Time end', 'Room'];
  const rows: string[][] = [];

  DAYS.forEach(day => {
    const dayClasses = batchItems.filter(r => r.dayOfWeek.toLowerCase() === day.toLowerCase());
    if (dayClasses.length > 0) {
      dayClasses.forEach(item => {
        rows.push([
          day,
          item.courseCode,
          `"${item.courseTitle.replace(/"/g, '""')}"`,
          `"${item.teacherName} (${item.teacherCode || ''})"`,
          item.startTime,
          item.endTime,
          item.roomCode,
        ]);
      });
    }
  });

  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [`"${title}"`, '', headers.join(','), ...rows.map(e => e.join(','))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `${title.replace(/[\s-]+/g, '_')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Export Teacher Routine to CSV
export const exportTeacherCSV = (title: string, teacherItems: ClassRoutineItem[]) => {
  const headers = ['Day', 'Course code', 'course title', 'Batch & Sec', 'Time start', 'Time end', 'Room'];
  const rows: string[][] = [];

  DAYS.forEach(day => {
    const dayClasses = teacherItems.filter(r => r.dayOfWeek.toLowerCase() === day.toLowerCase());
    if (dayClasses.length > 0) {
      dayClasses.forEach(item => {
        rows.push([
          day,
          item.courseCode,
          `"${item.courseTitle.replace(/"/g, '""')}"`,
          `"Batch ${item.batch} (${item.section || ''})"`,
          item.startTime,
          item.endTime,
          item.roomCode,
        ]);
      });
    }
  });

  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [`"${title}"`, '', headers.join(','), ...rows.map(e => e.join(','))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `${title.replace(/[\s-]+/g, '_')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Copy table to clipboard
export const copyTableToClipboard = (tableContainerId: string, onNotify?: (msg: string) => void) => {
  const el = document.getElementById(tableContainerId);
  if (!el) return;
  const range = document.createRange();
  range.selectNode(el);
  const selection = window.getSelection();
  if (selection) {
    selection.removeAllRanges();
    selection.addRange(range);
    try {
      document.execCommand('copy');
      selection.removeAllRanges();
      onNotify?.('Table copied to clipboard! You can paste directly into Excel or Google Sheets.');
    } catch {
      onNotify?.('Unable to copy table.');
    }
  }
};

// Download table as Excel (.xls)
export const downloadExcelTable = (tableContainerId: string, filename: string, onNotify?: (msg: string) => void) => {
  const el = document.getElementById(tableContainerId);
  if (!el) return;

  const clone = el.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('button, .no-print').forEach(node => node.remove());

  const excelHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8">
      <!--[if gte mso 9]>
      <xml>
        <x:ExcelWorkbook>
          <x:ExcelWorksheets>
            <x:ExcelWorksheet>
              <x:Name>Routine</x:Name>
              <x:WorksheetOptions>
                <x:DisplayGridlines/>
              </x:WorksheetOptions>
            </x:ExcelWorksheet>
          </x:ExcelWorksheets>
        </x:ExcelWorkbook>
      </xml>
      <![endif]-->
      <style>
        body { font-family: Calibri, 'Segoe UI', Arial, sans-serif; margin: 15px; }
        h2 { text-align: center; font-size: 15pt; font-weight: bold; margin: 10px 0 15px 0; }
        table { border-collapse: collapse; width: 100%; border: 1px solid #000; }
        th { border: 1px solid #000; padding: 6px 12px; font-weight: bold; background-color: #f8fafc; font-size: 10.5pt; text-align: left; }
        td { border: 1px solid #000; padding: 6px 12px; font-size: 10pt; vertical-align: middle; }
      </style>
    </head>
    <body>
      ${clone.innerHTML}
    </body>
    </html>
  `;
  const blob = new Blob([excelHtml], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.xls`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  onNotify?.('Routine table downloaded as Excel (.xls)');
};

