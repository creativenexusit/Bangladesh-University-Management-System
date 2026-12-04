import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { setCredentials } from '../../features/identity/authSlice';
import {
  getAdminDepartments,
  getAdminTeachers,
  getAdminRooms,
  getAdminStudents,
  getAdminClassRoutines,
  getAdminExamRoutines,
  getAdminBusSchedules,
} from '../../features/admin/adminEntityStore';
import {
  useGetDepartmentsQuery,
  useGetAllBatchesQuery,
  useGetRoomsQuery,
} from '../../features/infrastructure/infrastructureApi';
import {
  useGetStudentsQuery,
  useGetTeachersQuery,
} from '../../features/identity/identityApi';
import {
  Building,
  Users,
  DoorOpen,
  BookOpen,
  Server,
  ArrowRight,
  Layers,
  GraduationCap,
} from 'lucide-react';

export const CentralAdminDashboardPage: React.FC = () => {
  const { user } = useAppSelector(state => state.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // Live queries from MongoDB Atlas
  const { data: deptsData } = useGetDepartmentsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const { data: batchesData } = useGetAllBatchesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const { data: studentsData } = useGetStudentsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const { data: roomsData } = useGetRoomsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const { data: teachersData } = useGetTeachersQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const handleDemoAdminLogin = () => {
    dispatch(
      setCredentials({
        user: {
          _id: 'central_super_admin',
          name: 'Central Super Admin',
          email: 'admin@dailycampus.edu',
          role: 'CENTRAL_ADMIN',
          departmentRole: 'NONE',
          departmentId: null,
          isFirstLogin: false,
        },
        tokens: {
          accessToken: 'central_admin_token',
          refreshToken: 'central_admin_refresh_token',
        },
        profile: {
          designation: 'University System Administrator',
        },
      })
    );
  };

  const departments = getAdminDepartments();
  const teachers = getAdminTeachers();
  const rooms = getAdminRooms();
  const classRoutines = getAdminClassRoutines();
  const examRoutines = getAdminExamRoutines();
  const busSchedules = getAdminBusSchedules();

  // Calculate live counts
  const liveDeptCount =
    deptsData?.departments?.length ??
    (deptsData as any)?.data?.length ??
    departments.length;

  const liveBatchCount = batchesData?.batches?.length ?? 0;

  const liveStudentCount =
    studentsData?.students?.length ??
    (studentsData as any)?.data?.length ??
    getAdminStudents().length;

  const liveRoomCount =
    roomsData?.rooms?.length ??
    rooms.length;

  const liveTeacherCount =
    teachersData?.teachers?.length ??
    teachers.length;

  // Real live departments list
  const displayDepartments = useMemo(() => {
    if (deptsData?.departments && deptsData.departments.length > 0) {
      return deptsData.departments.map((d: any) => ({
        code: d.shortCode || d.code || '',
        name: d.name,
        headName: d.headName || 'Head of Department',
        facultyCount: d.facultyCount ?? 12,
        roomsCount: d.roomsCount ?? 6,
        status: d.status || 'Active',
      }));
    }
    return departments;
  }, [deptsData, departments]);

  const stats = [
    {
      label: 'Departments',
      value: liveDeptCount,
      path: '/admin/departments',
      icon: Building,
    },
    {
      label: 'Batches',
      value: liveBatchCount,
      path: '/admin/batches',
      icon: Layers,
    },
    {
      label: 'Students',
      value: liveStudentCount,
      path: '/admin/students',
      icon: GraduationCap,
    },
    {
      label: 'Rooms',
      value: liveRoomCount,
      path: '/admin/rooms',
      icon: DoorOpen,
    },
    {
      label: 'Faculty',
      value: liveTeacherCount,
      path: '/admin/teachers',
      icon: Users,
    },
    {
      label: 'Routines',
      value: classRoutines.length,
      path: '/admin/class-routines',
      icon: BookOpen,
    },
    {
      label: 'Exams',
      value: examRoutines.length,
      path: '/admin/exam-routines',
      icon: BookOpen,
    },
    {
      label: 'Buses',
      value: busSchedules.length,
      path: '/admin/bus-schedules',
      icon: Server,
    },
  ];

  const adminModules = [
    {
      title: 'Admin & Docs',
      count: 'Offices & Guides',
      path: '/admin/administration',
    },
    {
      title: 'Departments',
      count: `${liveDeptCount} Depts`,
      path: '/admin/departments',
    },
    {
      title: 'Batches',
      count: `${liveBatchCount} Active`,
      path: '/admin/batches',
    },
    {
      title: 'Students',
      count: `${liveStudentCount} Enrolled`,
      path: '/admin/students',
    },
    {
      title: 'Rooms & Labs',
      count: `${liveRoomCount} Rooms`,
      path: '/admin/rooms',
    },
    {
      title: 'Faculty',
      count: `${liveTeacherCount} Members`,
      path: '/admin/teachers',
    },
    {
      title: 'Class Routine',
      count: `${classRoutines.length} Slots`,
      path: '/admin/class-routines',
    },
    {
      title: 'Exam Routine',
      count: `${examRoutines.length} Exams`,
      path: '/admin/exam-routines',
    },
    {
      title: 'Bus Routes',
      count: `${busSchedules.length} Routes`,
      path: '/admin/bus-schedules',
    },
    {
      title: 'System',
      count: 'Nodes & Config',
      path: '/admin/system',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Switch role alert if not central admin */}
      {user && user.role !== 'CENTRAL_ADMIN' && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-900">
          <span>
            Current session: <strong>{user.name}</strong> ({user.role}).
          </span>
          <button
            onClick={handleDemoAdminLogin}
            className="px-3 py-1 bg-amber-700 hover:bg-amber-800 text-white rounded font-medium text-xs self-start sm:self-auto cursor-pointer"
          >
            Switch to Central Admin
          </button>
        </div>
      )}

      {/* Top Header Matching Screenshot (| Title style) */}
      <div>
        <h1 className="text-2xl font-bold text-[#990000] tracking-tight">Overview</h1>
        <div className="h-0.5 w-12 bg-[#990000] mt-1" />
      </div>

      {/* Flat Metric Cards (3 per row on phone, 4 on tablet/desktop) */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3">
        {stats.map(item => (
          <div
            key={item.label}
            onClick={() => navigate(item.path)}
            className="bg-white border border-slate-200 p-2.5 sm:p-3.5 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors min-w-0"
          >
            <div className="text-[11px] sm:text-xs font-semibold text-slate-700 truncate">
              {item.label}
            </div>
            <div className="text-lg sm:text-2xl font-bold text-slate-900 mt-0.5 sm:mt-1">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Navigation Modules (3 per row on phone & desktop) */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-3">Administrative Modules</h2>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {adminModules.map(mod => (
            <div
              key={mod.title}
              onClick={() => navigate(mod.path)}
              className="bg-white border border-slate-200 p-2.5 sm:p-4 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-between gap-1.5 min-w-0"
            >
              <div className="min-w-0">
                <h3 className="text-[11px] sm:text-sm font-bold text-slate-900 truncate">
                  {mod.title}
                </h3>
                <div className="text-[10px] sm:text-xs text-slate-600 mt-0.5 truncate">
                  {mod.count}
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 shrink-0 hidden sm:block" />
            </div>
          ))}
        </div>
      </div>

      {/* Academic Departments Overview Table */}
      <div className="bg-white border border-slate-200 rounded overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Academic Departments</h2>
          <button
            onClick={() => navigate('/admin/departments')}
            className="text-xs text-[#990000] font-bold hover:underline cursor-pointer"
          >
            View All &rarr;
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Department Name</th>
                <th className="py-3 px-4">Department Head</th>
                <th className="py-3 px-4">Faculty</th>
                <th className="py-3 px-4">Rooms</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayDepartments.map(dept => (
                <tr key={dept.code} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">{dept.code}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{dept.name}</td>
                  <td className="py-3 px-4 text-slate-700">{dept.headName}</td>
                  <td className="py-3 px-4 font-mono text-slate-800">{dept.facultyCount}</td>
                  <td className="py-3 px-4 font-mono text-slate-800">{dept.roomsCount}</td>
                  <td className="py-3 px-4 text-slate-800 font-medium">{dept.status}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => navigate(`/deptment/${dept.code.toLowerCase()}`)}
                      className="text-xs font-semibold text-[#990000] hover:underline cursor-pointer"
                    >
                      Portal &rarr;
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

export default CentralAdminDashboardPage;
