import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import {
  useGetBatchesByDeptQuery,
  useGetSemesterConfigQuery,
  useAdvanceSemesterMutation,
  useGetStudentSemesterStatusQuery,
} from '../../features/infrastructure/infrastructureApi';
import {
  ArrowUpCircle,
  Users,
  BookOpen,
  AlertTriangle,
  ChevronRight,
  Loader2,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

const SEMESTER_LABELS: Record<number, string> = {
  1: '1st Semester',
  2: '2nd Semester',
  3: '3rd Semester',
  4: '4th Semester',
  5: '5th Semester',
  6: '6th Semester',
  7: '7th Semester',
  8: '8th Semester',
  9: '9th Semester',
  10: '10th Semester',
  11: '11th Semester',
  12: '12th Semester',
};

interface SemesterManagementPanelProps {
  /** If provided, auto-select this department ID */
  departmentId?: string;
}

export const SemesterManagementPanel: React.FC<SemesterManagementPanelProps> = ({
  departmentId: propDeptId,
}) => {
  const auth = useAppSelector((state) => state.auth);
  const deptId = propDeptId || (auth.user?.departmentId as string) || '';

  const { data: batchData, isLoading: batchLoading, refetch: refetchBatches } = useGetBatchesByDeptQuery(deptId, {
    skip: !deptId,
  });
  const { data: configData } = useGetSemesterConfigQuery(deptId, {
    skip: !deptId,
  });

  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [confirmAdvance, setConfirmAdvance] = useState(false);
  const [advanceResult, setAdvanceResult] = useState<string | null>(null);

  const [advanceSemester, { isLoading: isAdvancing }] = useAdvanceSemesterMutation();

  const { data: studentStatusData, refetch: refetchStudents } = useGetStudentSemesterStatusQuery(
    selectedBatchId,
    { skip: !selectedBatchId }
  );

  const selectedBatch = batchData?.batches?.find((b) => b._id === selectedBatchId);
  const config = configData?.config;
  const students = studentStatusData?.students || [];

  const handleAdvance = async () => {
    if (!deptId || !selectedBatchId) return;
    try {
      const result = await advanceSemester({ departmentId: deptId, batchId: selectedBatchId }).unwrap();
      setAdvanceResult(
        `✅ Semester advanced to ${result.data.newSemester} for ${result.data.updatedStudentsCount} students in ${result.data.batchCode}`
      );
      setConfirmAdvance(false);
      refetchBatches();
      refetchStudents();
    } catch (err: any) {
      setAdvanceResult(`❌ Failed: ${err?.data?.message || 'Unknown error'}`);
      setConfirmAdvance(false);
    }
  };

  if (!deptId) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded p-4 text-sm text-amber-700">
        <AlertTriangle className="inline w-4 h-4 mr-2" />
        Department ID not found in your session. Please log in as a Department Admin.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Semester Management</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Advance student semesters batch-by-batch. This updates all active students in the batch.
          </p>
        </div>
        {config && (
          <div className="text-right">
            <div className="text-xs text-slate-500">Department Active Semester</div>
            <div className="text-xl font-bold text-[#990000]">
              {SEMESTER_LABELS[config.currentActiveSemester] || `Sem ${config.currentActiveSemester}`}
            </div>
            <div className="text-[11px] text-slate-400">{config.academicYear} • {config.systemType.replace('_', '-')}</div>
          </div>
        )}
      </div>

      {/* Batch Selector */}
      <div className="bg-white border border-slate-200 rounded p-4 space-y-3">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
          Select Batch to Advance
        </label>

        {batchLoading ? (
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading batches...
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {(batchData?.batches || []).map((batch) => (
              <button
                key={batch._id}
                onClick={() => { setSelectedBatchId(batch._id); setAdvanceResult(null); setConfirmAdvance(false); }}
                className={`p-3 rounded border text-left transition-all ${
                  selectedBatchId === batch._id
                    ? 'border-[#990000] bg-red-50 ring-1 ring-[#990000]'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="font-bold text-sm text-slate-900">{batch.batchCode}</div>
                <div className="text-xs text-slate-500">{batch.batchName}</div>
                <div className={`text-[11px] font-semibold mt-1 ${batch.status === 'ACTIVE' ? 'text-emerald-600' : 'text-slate-400'}`}>
                  {batch.status} • {SEMESTER_LABELS[batch.currentSemester] || `Sem ${batch.currentSemester}`}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Batch Action */}
      {selectedBatch && (
        <div className="bg-white border border-slate-200 rounded p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-slate-900">
                {selectedBatch.batchCode} — {selectedBatch.batchName}
              </div>
              <div className="text-xs text-slate-500">
                Current: <strong>{SEMESTER_LABELS[selectedBatch.currentSemester] || `Sem ${selectedBatch.currentSemester}`}</strong>
                {' → '}
                Next: <strong className="text-[#990000]">
                  {SEMESTER_LABELS[selectedBatch.currentSemester + 1] || `Sem ${selectedBatch.currentSemester + 1}`}
                </strong>
              </div>
            </div>

            {!confirmAdvance ? (
              <button
                onClick={() => setConfirmAdvance(true)}
                disabled={selectedBatch.status !== 'ACTIVE'}
                className="flex items-center gap-2 px-4 py-2 bg-[#990000] text-white rounded text-sm font-semibold hover:bg-[#7a0000] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ArrowUpCircle className="w-4 h-4" />
                Advance Semester
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setConfirmAdvance(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAdvance}
                  disabled={isAdvancing}
                  className="flex items-center gap-2 px-4 py-1.5 bg-red-700 text-white rounded text-sm font-semibold hover:bg-red-800 disabled:opacity-60"
                >
                  {isAdvancing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  {isAdvancing ? 'Advancing...' : 'Confirm Advance'}
                </button>
              </div>
            )}
          </div>

          {/* Confirmation warning */}
          {confirmAdvance && (
            <div className="bg-amber-50 border border-amber-200 rounded p-3 text-xs text-amber-800">
              <AlertTriangle className="inline w-3.5 h-3.5 mr-1.5" />
              This will advance <strong>ALL active students</strong> in{' '}
              <strong>{selectedBatch.batchCode}</strong> from{' '}
              <strong>{SEMESTER_LABELS[selectedBatch.currentSemester]}</strong> to{' '}
              <strong>{SEMESTER_LABELS[selectedBatch.currentSemester + 1]}</strong>.
              This action cannot be undone automatically.
            </div>
          )}

          {/* Result Message */}
          {advanceResult && (
            <div className={`rounded p-3 text-sm font-medium ${
              advanceResult.startsWith('✅')
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {advanceResult}
            </div>
          )}

          {/* Student list */}
          {students.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Students in Batch ({students.length})
                </div>
                <button
                  onClick={() => refetchStudents()}
                  className="text-xs text-slate-500 hover:text-slate-700 flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Refresh
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto border border-slate-200 rounded">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold text-slate-600">Student ID</th>
                      <th className="px-3 py-2 text-left font-semibold text-slate-600">Name</th>
                      <th className="px-3 py-2 text-center font-semibold text-slate-600">Section</th>
                      <th className="px-3 py-2 text-center font-semibold text-slate-600">Semester</th>
                      <th className="px-3 py-2 text-center font-semibold text-slate-600">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.map((s: any) => (
                      <tr key={s._id} className="hover:bg-slate-50">
                        <td className="px-3 py-1.5 font-mono text-slate-700">{s.studentId}</td>
                        <td className="px-3 py-1.5 text-slate-800">{s.userId?.name || '—'}</td>
                        <td className="px-3 py-1.5 text-center text-slate-600">{s.currentSection}</td>
                        <td className="px-3 py-1.5 text-center font-semibold text-[#990000]">{s.currentSemester}</td>
                        <td className="px-3 py-1.5 text-center">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            s.tenureStatus === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {s.tenureStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SemesterManagementPanel;
