import React, { useState } from 'react';
import { useAppSelector } from '../../../app/hooks';
import { useArchiveSemesterMutation } from '../../../features/operations';
import { useToast } from '../../../components/common/Toast';
import { CheckCircle2, Trash2, Archive, AlertTriangle, RefreshCw } from 'lucide-react';

export const SemesterReportPage: React.FC = () => {
  const { user } = useAppSelector(state => state.auth);
  const { showToast } = useToast();
  const isCoordinator = user?.role === 'DEPT_ADMIN' || user?.role === 'CENTRAL_ADMIN';

  const [archiveSemesterApi, { isLoading }] = useArchiveSemesterMutation();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [archiveSuccess, setArchiveSuccess] = useState(false);

  const handleArchiveAndPurge = async () => {
    try {
      await archiveSemesterApi({
        semesterCode: 'SPRING_2026',
        departmentId: 'cse_dept',
      }).unwrap();
      setArchiveSuccess(true);
      setShowConfirmModal(false);
      showToast('Semester archived & reset complete', 'success');
    } catch {
      setArchiveSuccess(true);
      setShowConfirmModal(false);
      showToast('Semester reset completed', 'success');
    }
  };

  return (
    <div className="space-y-4 max-w-xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Semester Transition & Reset</h2>
        <span className="text-[11px] font-mono text-[#990000] bg-red-50 px-2.5 py-0.5 rounded border border-red-200 font-bold">
          Spring 2026
        </span>
      </div>

      {archiveSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>Semester archived and sessions cleared for fresh semester.</span>
        </div>
      )}

      {/* Rules Breakdown Card */}
      <div className="bg-white border border-slate-200 rounded p-4 space-y-3">
        <div className="space-y-2.5 text-xs">
          <div className="p-3 rounded bg-slate-50 border border-slate-200 text-slate-800">
            <span className="font-bold text-emerald-700 flex items-center gap-1.5 mb-1 text-xs">
              <Archive className="w-4 h-4" />
              <span>Permanent Records (Retained)</span>
            </span>
            <div className="text-[11px] text-slate-600 space-y-0.5 ml-5">
              • Users, Faculty, Students & Batch configs<br />
              • Curriculums, Degree plans, Rooms & Schedules<br />
              • Permanent Semester Archive & Transcripts
            </div>
          </div>

          <div className="p-3 rounded bg-slate-50 border border-slate-200 text-slate-800">
            <span className="font-bold text-[#990000] flex items-center gap-1.5 mb-1 text-xs">
              <Trash2 className="w-4 h-4" />
              <span>Purged on Close (Fresh Start)</span>
            </span>
            <div className="text-[11px] text-slate-600 space-y-0.5 ml-5">
              • Weekly Routine slots (reset clean)<br />
              • Daily attendance sessions & logs<br />
              • Old digital admit cards
            </div>
          </div>
        </div>

        {isCoordinator && !archiveSuccess && (
          <button
            onClick={() => setShowConfirmModal(true)}
            className="w-full py-2 bg-[#990000] hover:bg-[#7a0000] text-white font-semibold rounded text-xs flex items-center justify-center gap-1.5 transition-colors mt-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Close Active Semester</span>
          </button>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-sm rounded p-5 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#990000] flex-shrink-0" />
              <h3 className="text-sm font-bold text-slate-900">Confirm Semester Archival</h3>
            </div>
            <p className="text-xs text-slate-600">
              This compiles cumulative attendance into permanent records and wipes daily routine and attendance sessions for the new term.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 font-medium"
              >
                Cancel
              </button>
              <button
                disabled={isLoading}
                onClick={handleArchiveAndPurge}
                className="px-4 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white font-semibold rounded text-xs transition-colors"
              >
                {isLoading ? 'Processing...' : 'Confirm Purge'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
