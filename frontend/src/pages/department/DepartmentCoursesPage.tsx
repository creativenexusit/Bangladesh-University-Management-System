import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import { DepartmentSwitcher } from './components/DepartmentSwitcher';
import {
  useGetAllCoursesQuery,
  useGetDepartmentsQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
  Department,
  Course,
} from '../../features/infrastructure/infrastructureApi';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  LayoutGrid,
  Table as TableIcon,
  BookOpen,
  Layers,
  GraduationCap,
  Filter,
  CheckCircle2,
  RefreshCw,
  Building,
} from 'lucide-react';

const SEMESTERS_LIST = [
  'All Semesters',
  '1st Semester',
  '2nd Semester',
  '3rd Semester',
  '4th Semester',
  '5th Semester',
  '6th Semester',
  '7th Semester',
  '8th Semester',
  '9th Semester',
  '10th Semester',
  '11th Semester',
  '12th Semester',
];

export interface CourseDisplayItem {
  id: string;
  courseCode: string;
  title: string;
  credits: number;
  type: 'Theory' | 'Lab';
  department: string;
  deptCode: string;
  semester: string;
  status: 'Active' | 'Inactive';
}

export const DepartmentCoursesPage: React.FC = () => {
  const { deptmentshort, deptCode } = useParams<{ deptmentshort?: string; deptCode?: string }>();
  const { user } = useAppSelector((state) => state.auth);
  const isCentralAdmin = user?.role === 'CENTRAL_ADMIN';

  // Live Departments from MongoDB Atlas
  const { data: deptsData, refetch: refetchDepts } = useGetDepartmentsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const liveDepartments: Department[] = useMemo(() => {
    return (
      deptsData?.departments ||
      (deptsData as any)?.data ||
      (Array.isArray(deptsData) ? (deptsData as Department[]) : [])
    );
  }, [deptsData]);

  // Route-driven or filter-driven department state
  const routeDept = (deptmentshort || deptCode || '').toUpperCase().trim();
  const [selectedDept, setSelectedDept] = useState<string>(routeDept || 'ALL');

  useEffect(() => {
    if (routeDept) {
      setSelectedDept(routeDept);
    }
  }, [routeDept]);

  // Live Query from MongoDB Atlas
  const queryParams = useMemo(() => {
    if (selectedDept === 'ALL') return undefined;
    return { deptCode: selectedDept };
  }, [selectedDept]);

  const {
    data: dbCoursesData,
    isLoading: isDbLoading,
    isFetching: isDbFetching,
    refetch: refetchDbCourses,
  } = useGetAllCoursesQuery(queryParams, {
    refetchOnMountOrArgChange: true,
  });

  const [createCourseApi, { isLoading: isCreating }] = useCreateCourseMutation();
  const [updateCourseApi, { isLoading: isUpdating }] = useUpdateCourseMutation();
  const [deleteCourseApi, { isLoading: isDeleting }] = useDeleteCourseMutation();

  const [courses, setCourses] = useState<CourseDisplayItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('All Semesters');
  const [selectedType, setSelectedType] = useState<'All' | 'Theory' | 'Lab'>('All');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseDisplayItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State
  const [formDeptCode, setFormDeptCode] = useState('CSE');
  const [formCode, setFormCode] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formCredits, setFormCredits] = useState<number>(3.0);
  const [formType, setFormType] = useState<'Theory' | 'Lab'>('Theory');
  const [formSemester, setFormSemester] = useState('1st Semester');
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronize courses state with live MongoDB response
  useEffect(() => {
    const rawList: any[] = dbCoursesData?.courses || [];
    if (rawList && Array.isArray(rawList)) {
      const mapped: CourseDisplayItem[] = rawList.map((c: any) => {
        const dObj = c.departmentId || {};
        const dCode = (
          dObj.shortCode ||
          dObj.code ||
          (typeof c.departmentId === 'string' ? c.departmentId : selectedDept !== 'ALL' ? selectedDept : 'CSE')
        ).toUpperCase();
        const dName =
          dObj.name || (dCode === 'CSE' ? 'Computer Science & Engineering' : `${dCode} Department`);

        return {
          id: c._id,
          courseCode: c.code,
          title: c.title,
          credits: Number(c.credits) || 3.0,
          type: (c.type?.toUpperCase() === 'LAB' ? 'Lab' : 'Theory') as 'Theory' | 'Lab',
          department: dName,
          deptCode: dCode,
          semester: c.semester || '1st Semester',
          status: (c.status as any) || 'Active',
        };
      });

      setCourses(mapped);
    }
  }, [dbCoursesData, selectedDept]);

  // Filtered Courses
  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.courseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.semester.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.department.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSemester =
        selectedSemester === 'All Semesters' ||
        c.semester.toLowerCase().trim() === selectedSemester.toLowerCase().trim();

      const matchesType =
        selectedType === 'All' || c.type.toLowerCase() === selectedType.toLowerCase();

      return matchesSearch && matchesSemester && matchesType;
    });
  }, [courses, searchQuery, selectedSemester, selectedType]);

  // Statistics Summary
  const stats = useMemo(() => {
    const total = filteredCourses.length;
    const totalCredits = filteredCourses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0);
    const theoryCount = filteredCourses.filter((c) => c.type === 'Theory').length;
    const labCount = filteredCourses.filter((c) => c.type === 'Lab').length;
    return { total, totalCredits, theoryCount, labCount };
  }, [filteredCourses]);

  const handleOpenCreateModal = () => {
    setEditingCourse(null);
    const defaultDept = selectedDept !== 'ALL' ? selectedDept : liveDepartments[0]?.shortCode || 'CSE';
    setFormDeptCode(defaultDept);
    setFormCode(`${defaultDept}-`);
    setFormTitle('');
    setFormCredits(3.0);
    setFormType('Theory');
    setFormSemester('1st Semester');
    setFormStatus('Active');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (course: CourseDisplayItem) => {
    setEditingCourse(course);
    setFormDeptCode(course.deptCode || 'CSE');
    setFormCode(course.courseCode);
    setFormTitle(course.title);
    setFormCredits(course.credits);
    setFormType(course.type);
    setFormSemester(course.semester || '1st Semester');
    setFormStatus(course.status);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCode.trim() || !formTitle.trim()) {
      alert('Please fill out Course Code and Title.');
      return;
    }

    const payload = {
      code: formCode.trim().toUpperCase(),
      title: formTitle.trim(),
      credits: Number(formCredits),
      type: formType.toUpperCase(),
      departmentId: formDeptCode,
      semester: formSemester.trim(),
      status: formStatus,
    };

    try {
      if (editingCourse) {
        await updateCourseApi({
          id: editingCourse.id,
          ...payload,
        }).unwrap();
        showToast('Course updated successfully in database.');
      } else {
        await createCourseApi(payload).unwrap();
        showToast('New course created successfully in database.');
      }
      refetchDbCourses();
      setIsModalOpen(false);
    } catch (err: any) {
      alert(err?.data?.message || err.message || 'Failed to save course');
    }
  };

  const handleDelete = async (id: string, code: string) => {
    try {
      await deleteCourseApi(id).unwrap();
      refetchDbCourses();
      showToast(`Course ${code} deleted from database.`);
    } catch (err: any) {
      alert(err?.data?.message || err.message || 'Failed to delete course');
    }
    setDeleteConfirmId(null);
  };

  return (
    <div className="space-y-4">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded text-xs font-semibold border border-slate-700 shadow-lg animate-in fade-in slide-in-from-top-2">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Department Switcher for Central Admin on Department Routes */}
      {routeDept && isCentralAdmin && (
        <DepartmentSwitcher
          currentDeptCode={routeDept.toLowerCase()}
          activeSubTab="courses"
        />
      )}

      {/* Top Header Matching DailyCampus Design (| Title) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-[#8E040D] tracking-tight">
              {selectedDept === 'ALL' ? 'University Academic Courses' : `${selectedDept} Department Courses`}
            </h1>
            <span className="bg-red-50 text-[#8E040D] border border-red-200 text-[11px] font-bold px-2 py-0.5 rounded-full">
              {stats.total} Courses
            </span>
          </div>
          <div className="h-0.5 w-12 bg-[#8E040D] mt-1" />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              refetchDbCourses();
              refetchDepts();
            }}
            className="p-2 border border-slate-200 bg-white rounded text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh database catalog"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isDbFetching || isDbLoading ? 'animate-spin text-[#8E040D]' : ''}`}
            />
          </button>

          <div className="flex items-center bg-white border border-slate-200 rounded p-0.5 shadow-xs">
            <button
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'table' ? 'bg-[#8E040D] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Table View"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'cards' ? 'bg-[#8E040D] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors bg-[#8E040D] hover:bg-[#72030A] text-white shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Course</span>
          </button>
        </div>
      </div>

      {/* Overview Statistics Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-md bg-red-50 text-[#8E040D] flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Total Courses</div>
            <div className="text-lg font-bold text-slate-900">{stats.total}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-md bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Total Credits</div>
            <div className="text-lg font-bold text-slate-900">{stats.totalCredits.toFixed(1)}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-md bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Theory Courses</div>
            <div className="text-lg font-bold text-slate-900">{stats.theoryCount}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-md bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Lab / Practical</div>
            <div className="text-lg font-bold text-slate-900">{stats.labCount}</div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-3 shadow-xs">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Department Filter */}
          {!routeDept ? (
            <div className="flex items-center gap-1.5 border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50 min-w-[200px]">
              <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer w-full"
              >
                <option value="ALL">All Departments</option>
                {liveDepartments.map((d) => (
                  <option key={d._id} value={d.shortCode}>
                    {d.shortCode} - {d.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs font-bold text-slate-800 shrink-0">
              <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{routeDept} Department</span>
            </div>
          )}

          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses by code (e.g. CSE-1101), title, or semester..."
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded text-xs focus:outline-none focus:border-[#8E040D] focus:ring-1 focus:ring-[#8E040D]"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                {SEMESTERS_LIST.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 border border-slate-200 rounded px-2.5 py-1.5 bg-slate-50">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as any)}
                className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="All">All Types</option>
                <option value="Theory">Theory Only</option>
                <option value="Lab">Lab Only</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Course List */}
      {isDbLoading ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center shadow-xs">
          <RefreshCw className="w-6 h-6 text-[#8E040D] animate-spin mx-auto mb-2" />
          <div className="text-xs font-semibold text-slate-700">Loading courses from MongoDB Atlas database...</div>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center shadow-xs">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <div className="text-base font-bold text-slate-800">No courses found</div>
          <div className="text-xs text-slate-500 mt-1">
            Try adjusting your search query, department, or semester filter.
          </div>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Course Title</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Credits</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Semester</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCourses.map((course) => (
                  <tr key={course.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{course.courseCode}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{course.title}</td>
                    <td className="py-3 px-4 text-slate-600 font-mono text-[11px] font-semibold">{course.deptCode}</td>
                    <td className="py-3 px-4 text-slate-700 font-semibold">{course.credits.toFixed(1)}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          course.type === 'Lab'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {course.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">{course.semester}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {course.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEditModal(course)}
                          className="p-1.5 rounded text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Edit Course"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(course.id)}
                          className="p-1.5 rounded text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Course"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex justify-between items-center">
            <span>Showing {filteredCourses.length} courses</span>
            <span className="font-medium text-slate-700">
              Total Credits: {filteredCourses.reduce((sum, c) => sum + c.credits, 0).toFixed(1)}
            </span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCourses.map((course, idx) => (
            <div
              key={course.id || idx}
              className="bg-white border border-slate-200 border-l-4 border-l-[#8E040D] p-4 rounded-lg flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    {course.courseCode}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] font-bold text-slate-600 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">
                      {course.deptCode}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        course.type === 'Lab'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {course.type}
                    </span>
                  </div>
                </div>
                <h3 className="text-sm font-bold text-slate-900 mt-2 line-clamp-2">{course.title}</h3>
                <div className="text-xs text-slate-600 mt-2 flex items-center gap-2">
                  <span className="font-semibold text-slate-800">{course.credits} Credits</span>
                  <span>•</span>
                  <span className="text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">
                    {course.semester}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {course.status}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEditModal(course)}
                    className="px-2.5 py-1 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteConfirmId(course.id)}
                    className="px-2.5 py-1 border border-red-200 text-red-700 rounded text-xs font-semibold hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white border border-slate-200 rounded-lg p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Confirm Course Removal</h3>
            <div className="text-xs text-slate-600 mt-2">
              Are you sure you want to remove this course from the official database?
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const target = courses.find((c) => c.id === deleteConfirmId);
                  if (target) handleDelete(target.id, target.courseCode);
                }}
                disabled={isDeleting}
                className="px-3 py-1.5 bg-[#8E040D] hover:bg-[#72030A] text-white rounded text-xs font-semibold cursor-pointer"
              >
                {isDeleting ? 'Deleting...' : 'Delete Course'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Course Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                {editingCourse ? 'Edit Course Details' : 'Add Course to Database'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Academic Department *</label>
                <select
                  value={formDeptCode}
                  onChange={(e) => {
                    const code = e.target.value;
                    setFormDeptCode(code);
                    if (!editingCourse) {
                      setFormCode(`${code}-`);
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#8E040D] bg-white cursor-pointer font-medium"
                >
                  {liveDepartments.map((d) => (
                    <option key={d._id} value={d.shortCode}>
                      {d.shortCode} - {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Course Code *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="e.g. CSE-1101"
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#8E040D]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Course Title *</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Data Structures & Algorithms"
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#8E040D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Credits</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="6.0"
                    value={formCredits}
                    onChange={(e) => setFormCredits(parseFloat(e.target.value) || 3.0)}
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#8E040D]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as 'Theory' | 'Lab')}
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#8E040D] bg-white cursor-pointer"
                  >
                    <option value="Theory">Theory</option>
                    <option value="Lab">Lab</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Semester</label>
                  <select
                    value={formSemester}
                    onChange={(e) => setFormSemester(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#8E040D] bg-white cursor-pointer"
                  >
                    {SEMESTERS_LIST.filter((s) => s !== 'All Semesters').map((sem) => (
                      <option key={sem} value={sem}>
                        {sem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#8E040D] bg-white cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-2 border border-slate-200 rounded font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="px-4 py-2 bg-[#8E040D] hover:bg-[#72030A] text-white font-semibold rounded shadow-xs cursor-pointer"
                >
                  {isCreating || isUpdating ? 'Saving to Database...' : editingCourse ? 'Save Changes' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentCoursesPage;
