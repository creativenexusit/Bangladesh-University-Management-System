import React, { useMemo } from 'react';
import {
  GraduationCap,
  Download,
  Printer,
  Copy,
  Calendar,
} from 'lucide-react';
import { ClassRoutineItem } from '../types';
import { DAYS } from '../constants';
import { exportBatchCSV, downloadExcelTable, copyTableToClipboard } from '../utils';

interface BatchRoutineViewProps {
  selectedBatchDept: string;
  setSelectedBatchDept: (dept: string) => void;
  selectedBatch: string;
  setSelectedBatch: (batch: string) => void;
  selectedBatchSection: string;
  setSelectedBatchSection: (sec: string) => void;
  activeSemester: string;
  allBatches: string[];
  routines: ClassRoutineItem[];
  onNotify: (msg: string) => void;
}

export const BatchRoutineView: React.FC<BatchRoutineViewProps> = ({
  selectedBatchDept,
  setSelectedBatchDept,
  selectedBatch,
  setSelectedBatch,
  selectedBatchSection,
  setSelectedBatchSection,
  activeSemester,
  allBatches,
  routines,
  onNotify,
}) => {
  const batchRoutineItems = useMemo(() => {
    return routines.filter(r => {
      const matchBatch = r.batch.trim().toLowerCase() === selectedBatch.trim().toLowerCase();
      const matchSec =
        selectedBatchSection === 'ALL' ||
        !r.section ||
        r.section.trim().toUpperCase() === selectedBatchSection.toUpperCase();
      const matchDept =
        selectedBatchDept === 'ALL' ||
        r.deptCode.trim().toUpperCase() === selectedBatchDept.toUpperCase();
      return matchBatch && matchSec && matchDept;
    });
  }, [routines, selectedBatch, selectedBatchSection, selectedBatchDept]);

  const batchSheetTitle = useMemo(() => {
    const sec = selectedBatchSection !== 'ALL' ? `(${selectedBatchSection})` : '';
    return `${selectedBatchDept} - Batch - ${selectedBatch} ${sec}`.trim();
  }, [selectedBatchDept, selectedBatch, selectedBatchSection]);

  const tableContainerId = 'batch-routine-table-container';

  return (
    <div className="space-y-4">
      {/* Batch Selector Bar */}
      <div className="bg-white border border-slate-200 rounded p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#990000]" />
            <span className="font-bold text-sm text-slate-800">Select Batch:</span>
          </div>

          {/* Dept Dropdown */}
          <select
            value={selectedBatchDept}
            onChange={e => setSelectedBatchDept(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded text-xs font-bold text-slate-800 bg-white focus:outline-none focus:border-[#990000]"
          >
            <option value="CSE">CSE</option>
            <option value="PHARMACY">Pharmacy</option>
            <option value="EEE">EEE</option>
            <option value="ENG">English</option>
            <option value="ECO">Economics</option>
            <option value="BBA">BBA</option>
            <option value="LAW">Law</option>
            <option value="ALL">All Departments</option>
          </select>

          {/* Batch Selector */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {allBatches.length > 0 ? (
              allBatches.map(b => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setSelectedBatch(b)}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                    selectedBatch === b
                      ? 'bg-[#990000] text-white shadow-2xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  Batch {b}
                </button>
              ))
            ) : (
              <input
                type="text"
                value={selectedBatch}
                onChange={e => setSelectedBatch(e.target.value)}
                placeholder="Batch (e.g. 75)"
                className="w-24 px-2 py-1 text-xs border border-slate-300 rounded font-bold"
              />
            )}
          </div>

          {/* Section Filter */}
          <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
            <span className="text-xs text-slate-500 font-semibold">Sec:</span>
            {['ALL', 'A', 'B', 'C'].map(sec => (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedBatchSection(sec)}
                className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                  selectedBatchSection === sec
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons: Copy, Excel, CSV, Print */}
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
            onClick={() => downloadExcelTable(tableContainerId, batchSheetTitle, onNotify)}
            className="flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            title="Download as Excel (.xls)"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>Excel</span>
          </button>

          <button
            onClick={() => exportBatchCSV(batchSheetTitle, batchRoutineItems)}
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
            {batchSheetTitle}
          </h2>
          <div className="text-xs font-mono font-bold text-slate-700 mt-1">
            Weekly Class Schedule • {activeSemester}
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
                <th className="py-2.5 px-3 border-r border-black w-48 text-left">Teacher</th>
                <th className="py-2.5 px-3 border-r border-black w-24 text-center">Start Time</th>
                <th className="py-2.5 px-3 border-r border-black w-24 text-center">End Time</th>
                <th className="py-2.5 px-3 border-black w-28 text-center">Room</th>
              </tr>
            </thead>
            <tbody>
              {batchRoutineItems.length > 0 ? (
                DAYS.map(day => {
                  const dayItems = batchRoutineItems.filter(r => r.dayOfWeek.toLowerCase() === day.toLowerCase());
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
                      <td className="py-2 px-3 border-r border-black font-semibold text-black">
                        {item.teacherName} {item.teacherCode ? `(${item.teacherCode})` : ''}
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
                    <p className="font-semibold text-slate-600">No classes assigned to this batch yet.</p>
                    <p className="text-xs text-slate-400 mt-1">Switch to Master Sheet to assign classes to this batch.</p>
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
