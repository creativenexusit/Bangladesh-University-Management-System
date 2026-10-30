import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  DepartmentClearanceRecord,
  getDepartmentClearanceRecords,
  promoteBatchInDepartment,
} from '../../features/admin/adminEntityStore';
import { DepartmentSwitcher, DEPARTMENTS_DATA } from './components/DepartmentSwitcher';
import { SemesterManagementPanel } from './SemesterManagementPanel';
import { RefreshCw, CheckCircle2, AlertTriangle, Archive, Trash2, X } from 'lucide-react';

interface ArchivedSemesterItem {
  id: string;
  semesterName: string;
  archiveDate: string;
  promotedStudents: number;
  archivedBy: string;
}

const PAST_ARCHIVES: ArchivedSemesterItem[] = [
  {
    id: 'arc_01',
    semesterName: 'Fall 2025',
    archiveDate: '2025-12-28',
    promotedStudents: 242,
    archivedBy: 'Dr. Mahmudul Hasan (Dept Head)',
  },
  {
    id: 'arc_02',
    semesterName: 'Spring 2025',
    archiveDate: '2025-06-30',
    promotedStudents: 235,
    archivedBy: 'Dr. Mahmudul Hasan (Dept Head)',
  },
  {
    id: 'arc_03',
    semesterName: 'Fall 2024',
    archiveDate: '2024-12-24',
    promotedStudents: 220,
    archivedBy: 'Dr. Mahmudul Hasan (Dept Head)',
  },
];

export const DepartmentClearancePage: React.FC = () => {
  const { deptmentshort, deptCode } = useParams<{ deptmentshort?: string; deptCode?: string }>();
  const normalizedDeptCode = (deptmentshort || deptCode || 'cse').toLowerCase();
  const currentDept = DEPARTMENTS_DATA[normalizedDeptCode] || DEPARTMENTS_DATA.cse;
  const activeDept = currentDept.shortName.toUpperCase();

  const [clearanceRecords, setClearanceRecords] = useState<DepartmentClearanceRecord[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [isArchivedDone, setIsArchivedDone] = useState(false);

  const loadData = () => {
    setClearanceRecords(getDepartmentClearanceRecords(activeDept));
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('campus_admin_store_updated', handleUpdate);
    return () => window.removeEventListener('campus_admin_store_updated', handleUpdate);
  }, [activeDept]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handlePromote = (recordId: string, batchNum: string) => {
    const updated = promoteBatchInDepartment(recordId);
    if (updated) {
      showToast(`Batch ${batchNum} successfully promoted to ${updated.currentSemester}!`);
      loadData();
    }
  };

  const handleExecuteArchive = () => {
    setIsArchivedDone(true);
    setShowArchiveModal(false);
    showToast('Spring 2026 semester compiled and archived. System ready for Fall 2026.');
  };

  const totalStudents = clearanceRecords.reduce((sum, r) => sum + r.enrolledStudents, 0);
  const clearedStudents = clearanceRecords.reduce((sum, r) => sum + r.clearedStudents, 0);
  const clearancePercent = totalStudents > 0 ? Math.round((clearedStudents / totalStudents) * 100) : 100;

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-2 rounded text-xs font-semibold border border-slate-700">
          <span>{toastMessage}</span>
        </div>
      )}

      <DepartmentSwitcher
        currentDeptCode={currentDept.code}
        activeSubTab="clearance"
      />

      {/* ── Live Semester Advancement (API-backed) ── */}
      <div className="bg-white border border-slate-200 rounded p-5">
        <SemesterManagementPanel />
      </div>

      {/* Top Header Matching Screenshot (| Title) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#990000] tracking-tight">
            {activeDept} Semester End Reset & Batch Promotion
          </h1>
          <div className="h-0.5 w-12 bg-[#990000] mt-1" />
        </div>

        {!isArchivedDone && (
          <button
            onClick={() => setShowArchiveModal(true)}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded text-xs font-semibold transition-colors bg-[#990000] hover:bg-[#7a0000] text-white"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Close Active Semester</span>
          </button>
        )}
      </div>

      {isArchivedDone && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
          <span>
            Spring 2026 records successfully archived. Student rosters promoted and transient routine matrices cleared for Fall 2026 intake.
          </span>
        </div>
      )}

      {/* Flat Summary Cards (NO pills, NO shadows, NO subtitles) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-3 rounded">
          <div className="text-xs font-semibold text-slate-700">Active Academic Session</div>
          <div className="text-xl font-bold text-slate-900 mt-1">Spring 2026</div>
        </div>
        <div className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-3 rounded">
          <div className="text-xs font-semibold text-slate-700">Upcoming Academic Session</div>
          <div className="text-xl font-bold text-slate-900 mt-1">Fall 2026</div>
        </div>
        <div className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-3 rounded">
          <div className="text-xs font-semibold text-slate-700">Department Clearance Status</div>
          <div className="text-xl font-bold text-slate-900 mt-1">{clearancePercent}% Cleared</div>
        </div>
        <div className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-3 rounded">
          <div className="text-xs font-semibold text-slate-700">Active Batches</div>
          <div className="text-xl font-bold text-slate-900 mt-1">{clearanceRecords.length} Batches</div>
        </div>
      </div>

      {/* Batch Promotion Matrix Table */}
      <div className="bg-white border border-slate-200 rounded overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Batch Promotion Matrix</h2>
          <span className="text-xs text-slate-600 font-semibold">
            {clearedStudents} of {totalStudents} Students Cleared
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                <th className="py-3 px-4">Batch</th>
                <th className="py-3 px-4">Current Semester</th>
                <th className="py-3 px-4">Promotion Destination</th>
                <th className="py-3 px-4">Enrolled Students</th>
                <th className="py-3 px-4">Cleared Students</th>
                <th className="py-3 px-4">Clearance Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clearanceRecords.map(item => {
                const isPromoted = item.status === 'Promoted';

                return (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      Batch {item.batchNumber}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {item.currentSemester}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#990000]">
                      {item.promotedSemester}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-800">
                      {item.enrolledStudents} students
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-800">
                      {item.clearedStudents} students
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      {item.status}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {isPromoted ? (
                        <span className="text-xs font-semibold text-emerald-800">
                          Promoted
                        </span>
                      ) : (
                        <button
                          onClick={() => handlePromote(item.id, item.batchNumber)}
                          className="px-3 py-1 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold transition-colors"
                        >
                          Promote Batch
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Department Readiness Checklist */}
      <div className="bg-white border border-slate-200 rounded p-4">
        <h2 className="text-base font-bold text-slate-900 mb-3">
          Department End-of-Semester Verification Checklist
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 border border-slate-200 rounded bg-slate-50 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-xs text-slate-900">Faculty Grade Submissions</div>
              <div className="text-slate-600 text-xs mt-0.5">
                All course instructors have locked continuous assessment marks and submitted final grades.
              </div>
            </div>
          </div>

          <div className="p-3 border border-slate-200 rounded bg-slate-50 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-xs text-slate-900">Attendance Registers Finalized</div>
              <div className="text-slate-600 text-xs mt-0.5">
                Daily classroom attendance sessions finalized and attendance percentages compiled.
              </div>
            </div>
          </div>

          <div className="p-3 border border-slate-200 rounded bg-slate-50 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-xs text-slate-900">Laboratory Equipment & Hardware</div>
              <div className="text-slate-600 text-xs mt-0.5">
                Lab instruments, PC components, and robotics kits returned and audited by lab assistants.
              </div>
            </div>
          </div>

          <div className="p-3 border border-slate-200 rounded bg-slate-50 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-xs text-slate-900">Degree & Thesis Archival</div>
              <div className="text-slate-600 text-xs mt-0.5">
                Senior capstone project dissertations archived in university digital repository.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Permanent vs Transient Roll Rules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-4 rounded">
          <div className="flex items-center gap-2 mb-2 font-bold text-xs text-slate-900">
            <Archive className="w-4 h-4 text-[#990000]" />
            <span>Permanent Records (Always Retained)</span>
          </div>
          <ul className="text-xs text-slate-600 space-y-1">
            <li>• Student demographic records, academic standing, and transcripts</li>
            <li>• Faculty profiles, office assignments, and department registry</li>
            <li>• Course catalog, degree curriculum plans, and room specifications</li>
            <li>• Semester historical archives and graduation records</li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 border-l-4 border-l-slate-400 p-4 rounded">
          <div className="flex items-center gap-2 mb-2 font-bold text-xs text-slate-900">
            <Trash2 className="w-4 h-4 text-slate-600" />
            <span>Transient Data (Reset for Fresh Semester)</span>
          </div>
          <ul className="text-xs text-slate-600 space-y-1">
            <li>• Weekly routine matrix slots (cleared for fresh scheduling)</li>
            <li>• Daily class attendance logs (rolled into permanent attendance %)</li>
            <li>• Expired examination admit cards and temporary clearance tokens</li>
          </ul>
        </div>
      </div>

      {/* Past Archived Semesters Table */}
      <div className="bg-white border border-slate-200 rounded overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">Archived Past Semesters</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                <th className="py-3 px-4">Semester</th>
                <th className="py-3 px-4">Archive Date</th>
                <th className="py-3 px-4">Promoted Students</th>
                <th className="py-3 px-4">Archived By</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PAST_ARCHIVES.map(item => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-900">{item.semesterName}</td>
                  <td className="py-3 px-4 font-mono text-slate-700">{item.archiveDate}</td>
                  <td className="py-3 px-4 font-mono text-slate-800">{item.promotedStudents} Students</td>
                  <td className="py-3 px-4 text-slate-700">{item.archivedBy}</td>
                  <td className="py-3 px-4 text-right font-medium text-emerald-800">Archived</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showArchiveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white border border-slate-200 rounded max-w-md w-full p-6">
            <div className="flex items-center gap-2 text-[#990000] font-bold text-base mb-2">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span>Confirm Active Semester Rollover</span>
            </div>
            <div className="text-xs text-slate-600 space-y-2">
              <p>
                Are you sure you want to close <strong>Spring 2026</strong> for {activeDept}?
              </p>
              <p>
                This will finalize cumulative attendance, compile course grades into permanent academic records, and prepare clean classroom schedules for <strong>Fall 2026</strong>.
              </p>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setShowArchiveModal(false)}
                className="px-4 py-2 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteArchive}
                className="px-4 py-2 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold"
              >
                Confirm Rollover
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentClearancePage;
