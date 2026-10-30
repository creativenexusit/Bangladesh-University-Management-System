import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import {
  ArrowRight,
  Clock,
  FileSpreadsheet,
  Calendar,
  BookOpen,
  Smartphone,
  ExternalLink,
} from 'lucide-react';

export const TeacherDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile } = useAppSelector(state => state.auth);

  const teacherName = user?.name || 'Prof. Rafiqul Islam';
  const designation = profile?.designation || 'Associate Professor';
  const departmentName = profile?.department || 'Computer Science & Engineering';
  const facultyId = profile?.facultyId || 'FAC-CSE-012';

  const stats = [
    { label: 'Assigned Courses', value: '3 Courses', path: '/teacher/courses' },
    { label: 'Assigned Sections', value: '5 Sections', path: '/teacher/courses' },
    { label: 'Weekly Routine Slots', value: '4 Slots', path: '/teacher/routine' },
    { label: 'Enrolled Students', value: '148 Students', path: '/teacher/attendance' },
  ];

  const todayClasses = [
    {
      time: '09:00 AM - 10:30 AM',
      courseCode: 'CSE-311',
      courseTitle: 'Database Management Systems',
      batch: 'Batch 56',
      section: 'A',
      room: 'Room-101 (Block A)',
      students: 42,
    },
    {
      time: '10:45 AM - 01:00 PM',
      courseCode: 'CSE-312',
      courseTitle: 'Database Systems Laboratory',
      batch: 'Batch 56',
      section: 'B',
      room: 'Lab-301 (Block A)',
      students: 43,
    },
    {
      time: '01:30 PM - 03:00 PM',
      courseCode: 'CSE-323',
      courseTitle: 'Operating Systems & Architecture',
      batch: 'Batch 57',
      section: 'A',
      room: 'Room-102 (Block A)',
      students: 38,
    },
  ];

  const teacherModules = [
    {
      title: 'My Classes & Courses',
      desc: '3 Assigned Courses across 5 Sections',
      path: '/teacher/courses',
    },
    {
      title: 'Semester Attendance & Marks',
      desc: 'Excel-style attendance roll & continuous assessment',
      path: '/teacher/attendance',
    },
    {
      title: 'Teaching Routine',
      desc: 'Weekly classroom slot timetable',
      path: '/teacher/routine',
    },
    {
      title: 'Course Syllabus',
      desc: 'Department curriculum and learning modules',
      path: '/teacher/curriculum',
    },
  ];

  const handleSwitchToApp = () => {
    localStorage.setItem('dailycampus_teacher_mode', 'app');
    navigate('/teacher?mode=app');
  };

  return (
    <div className="space-y-6">
      {/* Top Header Matching Screenshot (| Title style) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#990000] tracking-tight">
            Faculty Dashboard
          </h1>
          <div className="h-0.5 w-12 bg-[#990000] mt-1" />
        </div>

        {/* Mode Toggle Button */}
        <button
          onClick={handleSwitchToApp}
          className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors self-start sm:self-auto"
        >
          <Smartphone className="w-3.5 h-3.5 text-slate-500" />
          <span>Switch to Mobile App View</span>
        </button>
      </div>

      {/* Flat Faculty Identity Banner */}
      <div className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-4 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-base font-bold text-slate-900">
            {teacherName}
          </div>
          <div className="text-xs text-slate-700 font-medium mt-0.5">
            {designation} • Department of {departmentName}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            Faculty ID: {facultyId} • Office: Room-405, Block A • Session: Spring 2026
          </div>
        </div>

        <div className="text-xs text-slate-600 self-start sm:self-auto bg-slate-50 border border-slate-200 p-2.5 rounded">
          <div className="font-semibold text-slate-800">Attendance Status: Up to date</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Offline-first PWA sync active</div>
        </div>
      </div>

      {/* Flat Metric Cards (Clean borders, NO shadows, NO badges, NO subtitles) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map(item => (
          <div
            key={item.label}
            onClick={() => navigate(item.path)}
            className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-3.5 rounded cursor-pointer hover:bg-slate-50 transition-colors"
          >
            <div className="text-xs font-semibold text-slate-700">{item.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Today's Teaching Schedule Table */}
      <div className="bg-white border border-slate-200 rounded overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Today's Class Schedule</h2>
          <button
            onClick={() => navigate('/teacher/routine')}
            className="text-xs text-[#990000] font-bold hover:underline"
          >
            Full Routine &rarr;
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                <th className="py-3 px-4">Time Slot</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Batch / Section</th>
                <th className="py-3 px-4">Allocated Room</th>
                <th className="py-3 px-4">Enrolled</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {todayClasses.map(cls => (
                <tr key={cls.time} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-[#990000]">{cls.time}</td>
                  <td className="py-3 px-4">
                    <span className="font-mono font-bold text-slate-900">{cls.courseCode}</span>
                    <div className="text-slate-600">{cls.courseTitle}</div>
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800">
                    {cls.batch} (Sec {cls.section})
                  </td>
                  <td className="py-3 px-4 text-slate-700">{cls.room}</td>
                  <td className="py-3 px-4 font-mono text-slate-800">{cls.students} students</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() =>
                          navigate(`/teacher/courses/batch=${cls.batch.replace('Batch ', '')}&section=${cls.section}`)
                        }
                        className="px-2.5 py-1 bg-[#990000] hover:bg-[#7a0000] text-white rounded font-semibold text-xs transition-colors"
                      >
                        Take Attendance
                      </button>
                      <button
                        onClick={() =>
                          navigate(`/teacher/courses/batch=${cls.batch.replace('Batch ', '')}&section=${cls.section}`)
                        }
                        className="px-2.5 py-1 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded font-semibold text-xs transition-colors"
                      >
                        Semester Sheet
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Academic Management Modules */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-3">Faculty Academic Modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {teacherModules.map(mod => (
            <div
              key={mod.title}
              onClick={() => navigate(mod.path)}
              className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-4 rounded hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-between"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900">{mod.title}</h3>
                <div className="text-xs text-slate-600 mt-0.5">{mod.desc}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </div>
          ))}
        </div>
      </div>

      {/* Continuous Assessment & Marks Summary */}
      <div className="bg-white border border-slate-200 rounded overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Continuous Assessment Roster</h2>
          <button
            onClick={() => navigate('/teacher/attendance')}
            className="text-xs text-[#990000] font-bold hover:underline"
          >
            Enter Marks &rarr;
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Batch</th>
                <th className="py-3 px-4">Section</th>
                <th className="py-3 px-4">Class Test 1</th>
                <th className="py-3 px-4">Class Test 2</th>
                <th className="py-3 px-4">Assignment 1</th>
                <th className="py-3 px-4">Attendance Rate</th>
                <th className="py-3 px-4 text-right">Spreadsheet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="py-3 px-4 font-mono font-bold text-slate-900">CSE-311</td>
                <td className="py-3 px-4 text-slate-800">Batch 56</td>
                <td className="py-3 px-4 text-slate-800">A</td>
                <td className="py-3 px-4 text-emerald-800 font-semibold">Entered (20 Marks)</td>
                <td className="py-3 px-4 text-emerald-800 font-semibold">Entered (20 Marks)</td>
                <td className="py-3 px-4 text-slate-600">Pending</td>
                <td className="py-3 px-4 font-mono font-bold text-slate-900">92.4%</td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => navigate('/teacher/courses/batch=56&section=A')}
                    className="text-xs font-semibold text-[#990000] hover:underline"
                  >
                    Open Sheet &rarr;
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="py-3 px-4 font-mono font-bold text-slate-900">CSE-312</td>
                <td className="py-3 px-4 text-slate-800">Batch 56</td>
                <td className="py-3 px-4 text-slate-800">B</td>
                <td className="py-3 px-4 text-emerald-800 font-semibold">Entered (25 Marks)</td>
                <td className="py-3 px-4 text-slate-600">Scheduled</td>
                <td className="py-3 px-4 text-emerald-800 font-semibold">Entered (15 Marks)</td>
                <td className="py-3 px-4 font-mono font-bold text-slate-900">89.1%</td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => navigate('/teacher/courses/batch=56&section=B')}
                    className="text-xs font-semibold text-[#990000] hover:underline"
                  >
                    Open Sheet &rarr;
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="py-3 px-4 font-mono font-bold text-slate-900">CSE-323</td>
                <td className="py-3 px-4 text-slate-800">Batch 57</td>
                <td className="py-3 px-4 text-slate-800">A</td>
                <td className="py-3 px-4 text-slate-600">Pending</td>
                <td className="py-3 px-4 text-slate-600">Pending</td>
                <td className="py-3 px-4 text-slate-600">Pending</td>
                <td className="py-3 px-4 font-mono font-bold text-slate-900">94.8%</td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => navigate('/teacher/courses/batch=57&section=A')}
                    className="text-xs font-semibold text-[#990000] hover:underline"
                  >
                    Open Sheet &rarr;
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboardPage;
