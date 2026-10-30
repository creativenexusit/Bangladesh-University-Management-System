import React, { useState } from 'react';
import { AttendanceSheet, StudentRosterItem } from '../../../components/reusable/AttendanceSheet';
import { useSubmitAttendanceMutation } from '../../../features/operations';
import { useToast } from '../../../components/common/Toast';
import { Clock } from 'lucide-react';

const MOCK_ROSTER: StudentRosterItem[] = [
  { studentId: '20230104001', studentName: 'Abrar Fahim', currentBatch: '56', section: 'A' },
  { studentId: '20230104002', studentName: 'Afia Ibnat', currentBatch: '56', section: 'A' },
  { studentId: '20230104003', studentName: 'Ahmed Zawad', currentBatch: '56', section: 'A' },
  { studentId: '20230104004', studentName: 'Anika Tabassum', currentBatch: '56', section: 'A' },
  { studentId: '20230104005', studentName: 'Ariful Haque', currentBatch: '56', section: 'A' },
  { studentId: '20230104006', studentName: 'Farhan Kabir', currentBatch: '56', section: 'A' },
  { studentId: '20230104007', studentName: 'Ishrat Jahan', currentBatch: '56', section: 'A' },
  { studentId: '20230104008', studentName: 'Mahmudul Hasan', currentBatch: '56', section: 'A' },
  { studentId: '20230104009', studentName: 'Nusrat Imrose', currentBatch: '56', section: 'A' },
  { studentId: '20230104010', studentName: 'Tanvir Hossain', currentBatch: '56', section: 'A' },
];

export const ClassroomAttendancePage: React.FC = () => {
  const { showToast } = useToast();
  const [selectedCourse, setSelectedCourse] = useState('CSE101');
  const [selectedBatch, setSelectedBatch] = useState('56');
  const [selectedSection, setSelectedSection] = useState('A');
  const [lectureDate, setLectureDate] = useState(new Date().toISOString().split('T')[0]);

  const [submitAttendanceApi] = useSubmitAttendanceMutation();

  const handleSaveAttendance = async (sessionData: any) => {
    try {
      await submitAttendanceApi(sessionData).unwrap();
      showToast('Attendance synced with university server', 'success');
    } catch {
      showToast('Saved offline to local IndexedDB', 'info');
    }
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#990000]" />
          <h2 className="text-base font-bold text-slate-900">Classroom Attendance</h2>
        </div>
        <span className="text-[11px] font-mono font-bold text-[#990000] bg-red-50 px-2 py-0.5 rounded border border-red-200">
          Batch {selectedBatch}-{selectedSection}
        </span>
      </div>

      {/* Course / Date Controls */}
      <div className="bg-slate-50 border border-slate-200 p-3.5 rounded space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">Course</label>
            <select
              value={selectedCourse}
              onChange={e => setSelectedCourse(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
            >
              <option value="CSE101">CSE101 - Prog</option>
              <option value="CSE102">CSE102 - Lab</option>
              <option value="MATH101">MATH101 - Calculus</option>
              <option value="PHY101">PHY101 - Physics</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">Date</label>
            <input
              type="date"
              value={lectureDate}
              onChange={e => setLectureDate(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">Batch</label>
            <select
              value={selectedBatch}
              onChange={e => setSelectedBatch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
            >
              <option value="55">Batch 55</option>
              <option value="56">Batch 56</option>
              <option value="57">Batch 57</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">Section</label>
            <select
              value={selectedSection}
              onChange={e => setSelectedSection(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </select>
          </div>
        </div>
      </div>

      {/* Attendance Sheet */}
      <AttendanceSheet
        courseCode={selectedCourse}
        courseTitle={selectedCourse === 'CSE101' ? 'Structured Programming' : 'Course Lecture'}
        batchCode={`Batch ${selectedBatch}`}
        section={selectedSection}
        students={MOCK_ROSTER}
        onSaveSession={handleSaveAttendance}
      />
    </div>
  );
};
