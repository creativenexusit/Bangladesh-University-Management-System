import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { setCredentials } from '../../features/identity/authSlice';
import {
  DEPARTMENTS_DATA,
} from './components/DepartmentSwitcher';
import {
  getDepartmentBatches,
  getAdminCourses,
  getAdminTeachers,
  getAdminStudents,
  getDepartmentCourseRegistrations,
} from '../../features/admin/adminEntityStore';
import {
  Layers,
  Users,
  BookOpen,
  FileSpreadsheet,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const DepartmentDashboardPage: React.FC = () => {
  const { deptmentshort, deptCode } = useParams<{ deptmentshort?: string; deptCode?: string }>();
  const normalizedDeptCode = (deptmentshort || deptCode || 'cse').toLowerCase();
  const currentDept = DEPARTMENTS_DATA[normalizedDeptCode] || DEPARTMENTS_DATA.cse;
  const activeDept = currentDept.shortName.toUpperCase();

  const { user } = useAppSelector(state => state.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleDemoCoordinatorLogin = () => {
    dispatch(
      setCredentials({
        user: {
          _id: 'demo_coordinator',
          name: currentDept.headName || 'Coordinator',
          email: `${currentDept.code}.head@dailycampus.edu`,
          role: 'DEPT_ADMIN',
          departmentRole: 'COORDINATOR',
          departmentId: `${currentDept.code}_dept`,
          isFirstLogin: false,
        },
        tokens: {
          accessToken: 'mock_jwt_token',
          refreshToken: 'mock_refresh_token',
        },
        profile: {
          designation: currentDept.headDesignation,
          department: currentDept.name,
        },
      })
    );
  };

  const batches = getDepartmentBatches(activeDept);
  const courses = getAdminCourses().filter(c => c.deptCode.toUpperCase() === activeDept);
  const teachers = getAdminTeachers().filter(t => t.deptCode.toUpperCase() === activeDept);
  const students = getAdminStudents().filter(s => s.deptCode.toUpperCase() === activeDept);
  const registrations = getDepartmentCourseRegistrations(activeDept);

  const stats = [
    {
      label: 'Batches',
      value: batches.length,
      path: `/deptment/${currentDept.code}/batches`,
    },
    {
      label: 'Courses',
      value: courses.length,
      path: `/deptment/${currentDept.code}/courses`,
    },
    {
      label: 'Faculty Members',
      value: teachers.length,
      path: `/deptment/${currentDept.code}/faculty`,
    },
    {
      label: 'Enrolled Students',
      value: students.length,
      path: `/deptment/${currentDept.code}/roster`,
    },
    {
      label: 'Registrations',
      value: registrations.length,
      path: `/deptment/${currentDept.code}/course-registration`,
    },
  ];

  const deptModules = [
    {
      title: 'Batches',
      desc: `${batches.length} Registered Batches`,
      path: `/deptment/${currentDept.code}/batches`,
    },
    {
      title: 'Courses',
      desc: `${courses.length} Department Courses`,
      path: `/deptment/${currentDept.code}/courses`,
    },
    {
      title: 'Curriculum Plan',
      desc: 'Semester Syllabi & Credit Distribution',
      path: `/deptment/${currentDept.code}/curriculum`,
    },
    {
      title: 'Students Roster',
      desc: `${students.length} Department Students`,
      path: `/deptment/${currentDept.code}/roster`,
    },
    {
      title: 'Teachers & Faculty',
      desc: `${teachers.length} Department Teachers`,
      path: `/deptment/${currentDept.code}/faculty`,
    },
    {
      title: 'Course Registrations',
      desc: `${registrations.length} Active Course Enrollments`,
      path: `/deptment/${currentDept.code}/course-registration`,
    },
    {
      title: 'Routine Matrix',
      desc: 'Weekly Department Class Matrix',
      path: `/deptment/${currentDept.code}/routine-matrix`,
    },
    {
      title: 'Semester Reset',
      desc: 'End of Semester Clearance & Archive',
      path: `/deptment/${currentDept.code}/clearance`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Switch role banner if needed */}
      {user && user.role !== 'DEPT_ADMIN' && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-900">
          <span>
            Current session: <strong>{user.name}</strong> ({user.role}).
          </span>
          <button
            onClick={handleDemoCoordinatorLogin}
            className="px-3 py-1 bg-amber-700 hover:bg-amber-800 text-white rounded font-medium text-xs self-start sm:self-auto"
          >
            Switch to {activeDept} Coordinator
          </button>
        </div>
      )}

      {/* Top Header Matching Screenshot (| Title style) */}
      <div>
        <h1 className="text-2xl font-bold text-[#990000] tracking-tight">
          {currentDept.name} ({activeDept})
        </h1>
        <div className="h-0.5 w-12 bg-[#990000] mt-1" />
      </div>

      {/* Flat Metric Cards (Clean borders, NO shadows, NO badges, NO subtitles) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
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

      {/* Department Academic Modules */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-3">Department Academic Management</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {deptModules.map(mod => (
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

      {/* Batches Table */}
      <div className="bg-white border border-slate-200 rounded overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Current Batches</h2>
          <button
            onClick={() => navigate(`/deptment/${currentDept.code}/batches`)}
            className="text-xs text-[#990000] font-bold hover:underline"
          >
            Manage Batches &rarr;
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                <th className="py-3 px-4">Batch</th>
                <th className="py-3 px-4">Admission Session</th>
                <th className="py-3 px-4">Current Semester</th>
                <th className="py-3 px-4">Sections</th>
                <th className="py-3 px-4">Enrolled Students</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {batches.map(b => (
                <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">Batch {b.batchNumber}</td>
                  <td className="py-3 px-4 text-slate-700">{b.admissionSession}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{b.currentSemester}</td>
                  <td className="py-3 px-4 text-slate-700">{b.sections.join(', ')}</td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-800">{b.studentCount} students</td>
                  <td className="py-3 px-4 font-medium text-slate-800">{b.status}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => navigate(`/deptment/${currentDept.code}/batches`)}
                      className="text-xs font-semibold text-[#990000] hover:underline"
                    >
                      Details &rarr;
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DepartmentDashboardPage;
