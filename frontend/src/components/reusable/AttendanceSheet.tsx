import React, { useState } from 'react';
import { UserCheck, UserX, Save, CheckCircle2 } from 'lucide-react';
import { useSyncAttendanceSessionMutation, setSyncFailure, setPendingCount } from '../../features/operations';
import { localDB } from '../../services/db';
import { useDispatch } from 'react-redux';

export interface StudentAttendanceItem {
  studentProfileId?: string;
  studentId: string;
  name?: string;
  studentName?: string;
  currentSection?: string;
  currentBatch?: string;
  section?: string;
}

export type StudentRosterItem = StudentAttendanceItem;

export interface AttendanceSheetProps {
  courseAssignmentId?: string;
  courseCode?: string;
  courseTitle?: string;
  batchCode?: string;
  section?: string;
  slotTitle?: string;
  students: StudentAttendanceItem[];
  teacherId?: string;
  onSuccess?: () => void;
  onSaveSession?: (sessionData: any) => Promise<void> | void;
}

export const AttendanceSheet: React.FC<AttendanceSheetProps> = ({
  courseAssignmentId = 'assignment_1',
  courseCode,
  courseTitle,
  batchCode,
  section,
  slotTitle,
  students,
  teacherId = 'teacher_1',
  onSuccess,
  onSaveSession,
}) => {
  const dispatch = useDispatch();
  const [absentIds, setAbsentIds] = useState<Set<string>>(new Set());
  const [topic, setTopic] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const [syncSession] = useSyncAttendanceSessionMutation();

  const toggleStatus = (studentIdRoll: string) => {
    setAbsentIds((prev) => {
      const next = new Set(prev);
      if (next.has(studentIdRoll)) {
        next.delete(studentIdRoll);
      } else {
        next.add(studentIdRoll);
      }
      return next;
    });
  };

  const handleSaveAttendance = async () => {
    setIsSaving(true);
    const sessionUUID = `DC-SYNC-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const absentArray = Array.from(absentIds);

    const sessionData = {
      sessionUUID,
      courseAssignmentId,
      date: new Date().toISOString(),
      slot: slotTitle,
      topic: topic || 'Class Lecture',
      absentStudentIds: absentArray,
      totalStudents: students.length,
      takenByTeacherId: teacherId,
    };

    try {
      await localDB.attendanceQueue.put({
        uuid: sessionUUID,
        courseAssignmentId,
        date: sessionData.date,
        slot: slotTitle || '08:30-10:00',
        topic: sessionData.topic,
        absentStudentIds: absentArray,
        totalStudents: students.length,
        takenByTeacherId: teacherId,
        status: 'PENDING',
        retryCount: 0,
        createdAt: Date.now(),
      });

      if (navigator.onLine) {
        await syncSession(sessionData).unwrap();
        await localDB.attendanceQueue.update(sessionUUID, { status: 'SYNCED' });
      } else {
        const currentPending = await localDB.attendanceQueue.where({ status: 'PENDING' }).count();
        dispatch(setPendingCount(currentPending));
      }

      setIsSaved(true);
      if (onSaveSession) {
        await onSaveSession(sessionData);
      }
      if (onSuccess) onSuccess();
    } catch (err: any) {
      const currentPending = await localDB.attendanceQueue.where({ status: 'PENDING' }).count();
      dispatch(setPendingCount(currentPending));
      dispatch(setSyncFailure(err?.data?.message || 'Attendance saved offline in browser queue.'));
      setIsSaved(true);
    } finally {
      setIsSaving(false);
    }
  };

  const presentCount = students.length - absentIds.size;

  if (isSaved) {
    return (
      <div className="p-6 text-center bg-emerald-50 border border-emerald-200 rounded">
        <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
        <h3 className="text-sm font-bold text-emerald-900">Attendance Recorded Successfully</h3>
        <p className="text-xs text-emerald-700 mt-1">
          Present: {presentCount} • Absent: {absentIds.size}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Attendance Stats Header */}
      <div className="flex items-center justify-between p-3 bg-slate-50 rounded border border-slate-200">
        <div>
          <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">Lecture Slot</span>
          <span className="text-xs font-bold text-slate-900">{slotTitle || '08:30 - 10:00 AM'}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <span className="text-[10px] text-emerald-700 block font-bold uppercase">Present</span>
            <span className="text-sm font-bold text-emerald-700">{presentCount}</span>
          </div>
          <div className="text-center">
            <span className="text-[10px] text-[#990000] block font-bold uppercase">Absent</span>
            <span className="text-sm font-bold text-[#990000]">{absentIds.size}</span>
          </div>
        </div>
      </div>

      {/* Topic input */}
      <div>
        <input
          type="text"
          placeholder="Lecture topic / remarks (optional)..."
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#990000]"
        />
      </div>

      <div className="text-[11px] text-slate-500 flex items-center justify-between px-1">
        <span>Roster ({students.length} students):</span>
        <span className="text-[#990000] font-semibold">Tap student to toggle Absent</span>
      </div>

      {/* Student List Grid */}
      <div className="grid grid-cols-1 gap-1.5 max-h-[380px] overflow-y-auto no-scrollbar pr-0.5">
        {students.map((student) => {
          const isAbsent = absentIds.has(student.studentId);

          return (
            <div
              key={student.studentProfileId || student.studentId}
              onClick={() => toggleStatus(student.studentId)}
              className={`p-2.5 rounded border flex items-center justify-between cursor-pointer transition-colors ${
                isAbsent
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-6 h-6 rounded flex items-center justify-center font-mono font-bold text-xs ${
                    isAbsent
                      ? 'bg-red-100 text-[#990000]'
                      : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {isAbsent ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                </div>
                <div>
                  <span className="font-mono text-xs font-bold text-slate-900 block">
                    {student.studentId}
                  </span>
                  <span className="text-[11px] text-slate-500 line-clamp-1">{student.name || student.studentName}</span>
                </div>
              </div>

              <div
                className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                  isAbsent
                    ? 'bg-red-100 text-[#990000] border-red-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                {isAbsent ? 'ABSENT' : 'PRESENT'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Save Button */}
      <button
        onClick={handleSaveAttendance}
        disabled={isSaving}
        className="w-full py-2 bg-[#990000] hover:bg-[#7a0000] text-white rounded font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
      >
        <Save className="w-4 h-4" />
        <span>{isSaving ? 'Saving...' : 'Save & Sync Attendance'}</span>
      </button>
    </div>
  );
};
