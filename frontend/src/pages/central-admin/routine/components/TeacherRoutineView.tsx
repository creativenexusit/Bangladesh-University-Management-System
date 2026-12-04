import React, { useMemo } from 'react';
import {
  Users,
  Download,
  Printer,
  Copy,
  Calendar,
} from 'lucide-react';
import { ClassRoutineItem, TeacherFacultyItem } from '../types';
import { DAYS } from '../constants';
import { exportTeacherCSV, downloadExcelTable, copyTableToClipboard } from '../utils';

interface TeacherRoutineViewProps {
  selectedTeacherId: string;
  setSelectedTeacherId: (id: string) => void;
  activeSemester: string;
  campusTeachers: TeacherFacultyItem[];
  allTeachersInRoutine: { id: string; name: string; code: string; dept: string }[];
  routines: ClassRoutineItem[];
  onNotify: (msg: string) => void;
}

export const TeacherRoutineView: React.FC<TeacherRoutineViewProps> = ({
  selectedTeacherId,
  setSelectedTeacherId,
  activeSemester,
  campusTeachers,
  allTeachersInRoutine,
  routines,
  onNotify,
}) => {
  const selectedTeacherObj = useMemo(() => {
    return (
      campusTeachers.find(
        t =>
          (t.facultyCode && t.facultyCode.toUpperCase() === selectedTeacherId.toUpperCase()) ||
          t.name.toLowerCase() === selectedTeacherId.toLowerCase()
      ) ||
      allTeachersInRoutine.find(
        t =>
          t.code.toUpperCase() === selectedTeacherId.toUpperCase() ||
          t.name.toLowerCase() === selectedTeacherId.toLowerCase()
      )
    );
  }, [campusTeachers, allTeachersInRoutine, selectedTeacherId]);

  const teacherSheetTitle = useMemo(() => {
    const dept = selectedTeacherObj
      ? (selectedTeacherObj as any).department || (selectedTeacherObj as any).dept || 'CSE'
      : 'CSE';
    const code = selectedTeacherObj
      ? (selectedTeacherObj as any).facultyCode || (selectedTeacherObj as any).code || selectedTeacherId
      : selectedTeacherId;
    return `${dept} - teacher - ${code}`;
  }, [selectedTeacherObj, selectedTeacherId]);

  const teacherRoutineItems = useMemo(() => {
    return routines.filter(r => {
      const matchCode =
        r.teacherCode && r.teacherCode.toUpperCase() === selectedTeacherId.toUpperCase();
      const matchName =
        r.teacherName && r.teacherName.toLowerCase() === selectedTeacherId.toLowerCase();
      const objCode = (selectedTeacherObj as any)?.code || (selectedTeacherObj as any)?.facultyCode;
      const matchObj =
        selectedTeacherObj &&
        ((r.teacherCode &&
          objCode &&
          r.teacherCode.toUpperCase() === objCode.toUpperCase()) ||
          r.teacherName.toLowerCase() === selectedTeacherObj.name.toLowerCase());
      return matchCode || matchName || matchObj;
    });
  }, [routines, selectedTeacherId, selectedTeacherObj]);

  const tableContainerId = 'teacher-routine-table-container';

  return (
    <div className="space-y-4">
      {/* Teacher Selector Bar */}
      <div className="bg-white border border-slate-200 rounded p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#990000]" />
            <span className="font-bold text-sm text-slate-800">Select Faculty / Teacher:</span>
          </div>

          <select
            value={selectedTeacherId}
            onChange={e => setSelectedTeacherId(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded text-xs font-bold text-slate-800 bg-white focus:outline-none focus:border-[#990000]"
          >
            {campusTeachers.map(t => (
              <option key={t.id || t.facultyCode} value={t.facultyCode || t.name}>
                {t.name} ({t.facultyCode || t.deptCode})
              </option>
            ))}
            {allTeachersInRoutine.map(t => (
              <option key={t.id} value={t.code || t.name}>
                {t.name} ({t.code || t.dept})
              </option>
            ))}
          </select>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => copyTableToClipboard(tableContainerId, onNotify)}
            className="flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            title="Copy Table to Clipboard (Paste to Excel)"
          >
            <Copy className="w-3.5 h-3.5 text-slate-500" />
            <span>Copy</span>
          </button>

          <button
            onClick={() => downloadExcelTable(tableContainerId, teacherSheetTitle, onNotify)}
            className="flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            title="Download as Excel (.xls)"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>Excel</span>
          </button>

          <button
            onClick={() => exportTeacherCSV(teacherSheetTitle, teacherRoutineItems)}
            className="flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            title="Export as CSV"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>CSV</span>
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            title="Print Routine"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Printable Routine Table Container */}
      <div id={tableContainerId} className="bg-white border-2 border-black rounded shadow-sm p-4 sm:p-6 print:border-none print:p-0">
        {/* Official Header */}
        <div className="text-center pb-4 border-b border-black mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-black tracking-tight font-serif uppercase">
            {teacherSheetTitle}
          </h2>
          <div className="text-xs font-mono font-bold text-slate-700 mt-1">
            Weekly Teaching Schedule • {activeSemester}
          </div>
        </div>

        {/* Weekly Table View */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-black text-xs">
            <thead>
              <tr className="bg-slate-100 text-black font-extrabold border-b border-black">
                <th className="py-2.5 px-3 border-r border-black w-28 text-left">Day</th>
                <th className="py-2.5 px-3 border-r border-black w-32 text-left">Course Code</th>
                <th className="py-2.5 px-3 border-r border-black text-left">Course Title</th>
                <th className="py-2.5 px-3 border-r border-black w-36 text-center">Batch & Sec</th>
                <th className="py-2.5 px-3 border-r border-black w-24 text-center">Start Time</th>
                <th className="py-2.5 px-3 border-r border-black w-24 text-center">End Time</th>
                <th className="py-2.5 px-3 border-black w-28 text-center">Room</th>
              </tr>
            </thead>
            <tbody>
              {teacherRoutineItems.length > 0 ? (
                DAYS.map(day => {
                  const dayItems = teacherRoutineItems.filter(r => r.dayOfWeek.toLowerCase() === day.toLowerCase());
                  if (dayItems.length === 0) return null;

                  return dayItems.map((item, idx) => (
                    <tr key={item.id} className="border-b border-black/40 hover:bg-slate-50">
                      {idx === 0 ? (
                        <td
                          rowSpan={dayItems.length}
                          className="py-2 px-3 border-r border-black font-extrabold text-black bg-slate-50 align-top"
                        >
                          {day}
                        </td>
                      ) : null}
                      <td className="py-2 px-3 border-r border-black font-bold text-black font-mono">
                        {item.courseCode}
                      </td>
                      <td className="py-2 px-3 border-r border-black text-slate-900 font-medium">
                        {item.courseTitle}
                      </td>
                      <td className="py-2 px-3 border-r border-black text-center font-bold text-black">
                        Batch {item.batch} {item.section ? `(${item.section})` : ''}
                      </td>
                      <td className="py-2 px-3 border-r border-black text-center font-mono">
                        {item.startTime}
                      </td>
                      <td className="py-2 px-3 border-r border-black text-center font-mono">
                        {item.endTime}
                      </td>
                      <td className="py-2 px-3 border-black text-center font-bold text-black font-mono">
                        {item.roomCode}
                      </td>
                    </tr>
                  ));
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Calendar className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-500" />
                    <p className="font-semibold text-slate-600">No classes assigned to this faculty member yet.</p>
                    <p className="text-xs text-slate-400 mt-1">Switch to Master Sheet to assign classes.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
