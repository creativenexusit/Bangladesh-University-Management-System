import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import { DepartmentSwitcher } from './components/DepartmentSwitcher';
import {
  useGetDepartmentsQuery,
  useGetCurriculumQuery,
  useAddCurriculumCourseMutation,
  useUpdateCurriculumCourseMutation,
  useDeleteCurriculumCourseMutation,
  Department,
} from '../../features/infrastructure/infrastructureApi';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  BookOpen,
  Layers,
  GraduationCap,
  Calendar,
  CheckCircle2,
  AlertCircle,
  FileText,
  Filter,
  Check,
  Building,
  RefreshCw,
} from 'lucide-react';

export type CurriculumYear =
  | '1st Year'
  | '2nd Year'
  | '3rd Year'
  | '4th Year'
  | '5th Year'
  | '6th Year';

export interface DepartmentCurriculumCourse {
  id: string;
  deptCode: string;
  year?: CurriculumYear;
  termCode?: string;
  semesterNumber: number;
  semesterName: string;
  courseCode: string;
  courseTitle: string;
  credits: number;
  type: 'Theory' | 'Lab' | 'Project';
}

export const CURRICULUM_YEARS: CurriculumYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  '6th Year',
];

export const YEAR_TERMS_MAP: Record<CurriculumYear, string[]> = {
  '1st Year': ['1.1', '1.2', '1.3'],
  '2nd Year': ['2.1', '2.2', '2.3'],
  '3rd Year': ['3.1', '3.2', '3.3'],
  '4th Year': ['4.1', '4.2', '4.3'],
  '5th Year': ['5.1', '5.2', '5.3'],
  '6th Year': ['6.1', '6.2', '6.3'],
};

export const ALL_TERMS: string[] = [
  '1.1', '1.2', '1.3',
  '2.1', '2.2', '2.3',
  '3.1', '3.2', '3.3',
  '4.1', '4.2', '4.3',
  '5.1', '5.2', '5.3',
  '6.1', '6.2', '6.3',
];

export const DepartmentCurriculumPage: React.FC = () => {
  const { deptmentshort, deptCode } = useParams<{ deptmentshort?: string; deptCode?: string }>();
  const navigate = useNavigate();
  const { user } = useAppSelector(state => state.auth);
  const isCentralAdmin = user?.role === 'CENTRAL_ADMIN';

  // 1. Dynamic Departments Query from MongoDB Atlas
  const { data: deptsData } = useGetDepartmentsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const departmentList: { code: string; name: string }[] = useMemo(() => {
    const list: Department[] =
      deptsData?.departments ||
      (deptsData as any)?.data ||
      (Array.isArray(deptsData) ? (deptsData as Department[]) : []);

    if (list && list.length > 0) {
      return list.map(d => ({
        code: (d.shortCode || d.code || 'CSE').toUpperCase().trim(),
        name: d.name,
      }));
    }

    return [
      { code: 'CSE', name: 'Computer Science & Engineering' },
      { code: 'ARCH', name: 'Architecture' },
      { code: 'BBA', name: 'Business Administration' },
      { code: 'EEE', name: 'Electrical & Electronic Engineering' },
      { code: 'LAW', name: 'Law' },
      { code: 'PHARM', name: 'Pharmacy' },
      { code: 'ENG', name: 'English' },
      { code: 'ECO', name: 'Economics' },
      { code: 'MATH', name: 'Mathematics' },
      { code: 'SOC', name: 'Department of Sociology' },
    ];
  }, [deptsData]);

  // URL-driven Department Context (e.g. /deptment/cse/curriculum -> 'CSE')
  const urlDept = (deptmentshort || deptCode || '').toUpperCase().trim();
  const [selectedDept, setSelectedDept] = useState<string>(urlDept || 'ALL');

  // Update selectedDept if URL param changes
  useEffect(() => {
    if (urlDept) {
      setSelectedDept(urlDept);
    }
  }, [urlDept]);

  // Target department parameter for backend query
  const activeDeptQueryParam = (urlDept || selectedDept || 'ALL').toUpperCase();

  // 2. Direct Live Backend Query from MongoDB Atlas
  const {
    data: curriculumData,
    isLoading: isCurriculumLoading,
    isFetching: isCurriculumFetching,
    refetch: refetchCurriculum,
  } = useGetCurriculumQuery(activeDeptQueryParam, {
    refetchOnMountOrArgChange: true,
  });

  // Direct Backend Mutations
  const [addCourseApi, { isLoading: isAdding }] = useAddCurriculumCourseMutation();
  const [updateCourseApi, { isLoading: isUpdating }] = useUpdateCurriculumCourseMutation();
  const [deleteCourseApi, { isLoading: isDeleting }] = useDeleteCurriculumCourseMutation();

  // Transform backend structure into unified course list
  const courses: DepartmentCurriculumCourse[] = useMemo(() => {
    if (!curriculumData?.curriculum?.structure) return [];
    const list: DepartmentCurriculumCourse[] = [];

    curriculumData.curriculum.structure.forEach(sem => {
      if (Array.isArray(sem.courses)) {
        sem.courses.forEach(c => {
          const itemDeptCode = (c as any).deptCode || activeDeptQueryParam;
          list.push({
            id: c._id || c.code,
            deptCode: itemDeptCode,
            year: sem.year as CurriculumYear,
            termCode: sem.semesterTerm,
            semesterNumber: sem.semesterNumber,
            semesterName: sem.semesterTitle,
            courseCode: c.code,
            courseTitle: c.title,
            credits: Number(c.credit) || 3.0,
            type: c.type === 'LAB' ? 'Lab' : c.type === 'PROJECT' ? 'Project' : 'Theory',
          });
        });
      }
    });

    return list;
  }, [curriculumData, activeDeptQueryParam]);

  // State for Filters
  const [selectedYear, setSelectedYear] = useState<CurriculumYear | 'ALL'>('ALL');
  const [selectedTerm, setSelectedTerm] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DepartmentCurriculumCourse | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  // Form State
  const [formDeptCode, setFormDeptCode] = useState<string>('CSE');
  const [formYear, setFormYear] = useState<CurriculumYear>('1st Year');
  const [formTermCode, setFormTermCode] = useState<string>('1.1');
  const [formCode, setFormCode] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formCredits, setFormCredits] = useState<number>(3.0);
  const [formType, setFormType] = useState<DepartmentCurriculumCourse['type']>('Theory');

  // Available Terms in Modal based on selected formYear
  const formAvailableTerms: string[] = useMemo(() => {
    return YEAR_TERMS_MAP[formYear] || ['1.1', '1.2', '1.3'];
  }, [formYear]);

  // Ensure formTermCode stays valid when formYear changes
  useEffect(() => {
    if (formAvailableTerms.length > 0 && !formAvailableTerms.includes(formTermCode)) {
      setFormTermCode(formAvailableTerms[0]);
    }
  }, [formAvailableTerms, formTermCode]);

  const showToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => (prev?.message === message ? null : prev));
    }, 4000);
  };

  // Filtered Courses based on Search, Dept, Year, and Term
  const filteredCourses = useMemo(() => {
    return courses.filter(c => {
      const targetDept = selectedDept.trim().toUpperCase();
      const courseDept = (c.deptCode || '').trim().toUpperCase();
      const coursePrefix = (c.courseCode || '').split('-')[0].trim().toUpperCase();

      // Strict department matching: only courses of the selected department appear (no mix-ups)
      const matchesDept =
        selectedDept === 'ALL' ||
        (courseDept === targetDept && (coursePrefix === targetDept || !coursePrefix));
      const matchesYear = selectedYear === 'ALL' || c.year === selectedYear;
      const matchesTerm = selectedTerm === 'ALL' || c.termCode === selectedTerm;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        q === '' ||
        c.courseCode.toLowerCase().includes(q) ||
        c.courseTitle.toLowerCase().includes(q) ||
        (c.termCode && c.termCode.toLowerCase().includes(q));

      return matchesDept && matchesYear && matchesTerm && matchesSearch;
    });
  }, [courses, selectedDept, selectedYear, selectedTerm, searchQuery]);

  const handleOpenCreateModal = (defaultYear?: CurriculumYear, defaultTerm?: string) => {
    setEditingItem(null);
    const yr = defaultYear || (selectedYear === 'ALL' ? '1st Year' : selectedYear);
    setFormYear(yr);
    const terms = YEAR_TERMS_MAP[yr] || ['1.1', '1.2', '1.3'];
    setFormTermCode(defaultTerm || (selectedTerm !== 'ALL' && terms.includes(selectedTerm) ? selectedTerm : terms[0]));
    const dept = selectedDept === 'ALL' ? (urlDept || 'CSE') : selectedDept;
    setFormDeptCode(dept);
    setFormCode(`${dept}-`);
    setFormTitle('');
    setFormCredits(3.0);
    setFormType('Theory');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: DepartmentCurriculumCourse) => {
    setEditingItem(item);
    setFormDeptCode(item.deptCode || 'CSE');
    setFormYear(item.year || '1st Year');
    setFormTermCode(item.termCode || '1.1');
    setFormCode(item.courseCode);
    setFormTitle(item.courseTitle);
    setFormCredits(item.credits);
    setFormType(item.type);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCode.trim() || !formTitle.trim()) {
      showToast('Please fill out Course Code and Title.', 'warning');
      return;
    }

    const cleanCode = formCode.trim().toUpperCase();

    try {
      if (editingItem) {
        await updateCourseApi({
          departmentId: formDeptCode.toUpperCase(),
          courseId: editingItem.id,
          year: formYear,
          termCode: formTermCode,
          courseCode: cleanCode,
          courseTitle: formTitle.trim(),
          credits: Number(formCredits),
          type: formType,
        }).unwrap();
        showToast(`Course ${cleanCode} updated successfully in backend.`, 'success');
      } else {
        await addCourseApi({
          departmentId: formDeptCode.toUpperCase(),
          year: formYear,
          termCode: formTermCode,
          courseCode: cleanCode,
          courseTitle: formTitle.trim(),
          credits: Number(formCredits),
          type: formType,
        }).unwrap();
        showToast(`Course ${cleanCode} added to ${formYear} Term ${formTermCode} in backend.`, 'success');
      }

      setIsModalOpen(false);
      refetchCurriculum();
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Failed to save course', 'error');
    }
  };

  const handleDelete = async (id: string, code: string) => {
    try {
      await deleteCourseApi({
        departmentId: activeDeptQueryParam,
        courseId: id,
      }).unwrap();
      setDeleteConfirmId(null);
      showToast(`Course ${code} permanently deleted from database.`, 'success');
      refetchCurriculum();
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Failed to delete course', 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[9999] max-w-md bg-white text-slate-800 p-4 rounded-xl shadow-2xl border text-xs font-medium flex items-start gap-3 transition-all animate-in fade-in slide-in-from-bottom-3 duration-200 ${toast.type === 'error'
            ? 'border-red-300 ring-2 ring-red-100'
            : toast.type === 'warning'
              ? 'border-amber-300 ring-2 ring-amber-100'
              : 'border-emerald-300 ring-2 ring-emerald-100'
            }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{toast.message}</span>
        </div>
      )}

      {/* Department Switcher for Central Admin on Department Routes */}
      {urlDept && isCentralAdmin && (
        <DepartmentSwitcher
          currentDeptCode={urlDept.toLowerCase()}
          activeSubTab="curriculum"
        />
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#8E040D] tracking-tight">
              {selectedDept === 'ALL' ? 'University-Wide' : selectedDept} Academic Curriculum & Syllabi
            </h1>
          </div>
          <div className="h-0.5 w-12 bg-[#8E040D] mt-1" />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Department Selector (Only for Central Admin or when in Admin View) */}
          {(!urlDept || isCentralAdmin) && (
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
              <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <label className="text-xs font-bold text-slate-600 shrink-0">Dept:</label>
              <select
                value={selectedDept}
                onChange={e => {
                  const newDept = e.target.value;
                  setSelectedDept(newDept);
                }}
                className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
              >
                {!urlDept && <option value="ALL">All Departments</option>}
                {departmentList.map(d => (
                  <option key={d.code} value={d.code}>
                    {d.code}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={() => refetchCurriculum()}
            className="flex items-center justify-center p-2 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors shadow-2xs cursor-pointer"
            title="Refresh Live Data from Backend"
          >
            <RefreshCw className={`w-4 h-4 ${isCurriculumFetching ? 'animate-spin text-[#8E040D]' : ''}`} />
          </button>

          <button
            onClick={() => handleOpenCreateModal()}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors bg-[#8E040D] hover:bg-[#720209] text-white shadow-2xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Course</span>
          </button>
        </div>
      </div>

      {/* Filter Bar: Search, Year Tabs, and Term Selector */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs space-y-3">
        {/* Search row */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search curriculum by course code, title, or term..."
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#8E040D] focus:bg-white bg-slate-50 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-600 shrink-0">Filter Term:</label>
            <select
              value={selectedTerm}
              onChange={e => setSelectedTerm(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#8E040D] cursor-pointer"
            >
              <option value="ALL">All Terms</option>
              {(selectedYear === 'ALL' ? ALL_TERMS : YEAR_TERMS_MAP[selectedYear]).map(t => (
                <option key={t} value={t}>
                  Term {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 6 Academic Year Tabs */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-bold text-slate-500 mr-1 shrink-0">Academic Year:</span>
          <button
            onClick={() => {
              setSelectedYear('ALL');
              setSelectedTerm('ALL');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${selectedYear === 'ALL'
              ? 'bg-[#8E040D] text-white shadow-2xs'
              : 'text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
          >
            All Years (1st - 6th)
          </button>
          {CURRICULUM_YEARS.map(yr => (
            <button
              key={yr}
              onClick={() => {
                setSelectedYear(yr);
                setSelectedTerm('ALL');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${selectedYear === yr
                ? 'bg-[#8E040D] text-white shadow-2xs'
                : 'text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
            >
              {yr}
            </button>
          ))}
        </div>

        {/* Quick Term Sub-Pills when a specific Year is selected */}
        {selectedYear !== 'ALL' && (
          <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-bold text-slate-500 mr-1 shrink-0">
              {selectedYear} Terms:
            </span>
            <button
              onClick={() => setSelectedTerm('ALL')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${selectedTerm === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
            >
              All {selectedYear}
            </button>
            {YEAR_TERMS_MAP[selectedYear].map(term => (
              <button
                key={term}
                onClick={() => setSelectedTerm(term)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${selectedTerm === term
                  ? 'bg-[#8E040D] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
              >
                Term {term}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Curriculum Table */}
      {isCurriculumLoading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-2xs">
          <RefreshCw className="w-8 h-8 text-[#8E040D] animate-spin mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-800">Loading curriculum from database...</div>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-2xs">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <div className="text-base font-bold text-slate-800">No curriculum courses found</div>
          <div className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchQuery || selectedYear !== 'ALL' || selectedTerm !== 'ALL'
              ? 'Try adjusting your search criteria or selecting another academic year.'
              : 'Add courses to the syllabus matrix using the "Add Course" button above.'}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-bold">
                  <th className="py-3 px-4">Year & Term</th>
                  {selectedDept === 'ALL' && <th className="py-3 px-4">Dept</th>}
                  <th className="py-3 px-4">Course Code</th>
                  <th className="py-3 px-4">Course Title</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 font-mono">Credits</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCourses.map(course => (
                  <tr key={course.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-red-50 text-[#8E040D] border border-red-200">
                          Term {course.termCode || '1.1'}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-600">
                          {course.year || '1st Year'}
                        </span>
                      </div>
                    </td>
                    {selectedDept === 'ALL' && (
                      <td className="py-3 px-4 font-mono font-bold text-[#8E040D]">
                        {course.deptCode}
                      </td>
                    )}
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {course.courseCode}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {course.courseTitle}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${course.type === 'Theory'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : course.type === 'Lab'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-purple-50 text-purple-700 border-purple-200'
                          }`}
                      >
                        {course.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {course.credits.toFixed(1)} Cr
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEditModal(course)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Edit Course"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(course.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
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
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-xl p-5 max-w-sm w-full shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Confirm Course Removal</h3>
            <div className="text-xs text-slate-600 mt-2 leading-relaxed">
              Are you sure you want to remove this course from the degree curriculum plan? This action cannot be undone.
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const target = courses.find(c => c.id === deleteConfirmId);
                  if (target) handleDelete(target.id, target.courseCode);
                }}
                disabled={isDeleting}
                className="px-3.5 py-1.5 bg-[#8E040D] hover:bg-[#720209] text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-2xs disabled:opacity-60"
              >
                {isDeleting ? 'Deleting...' : 'Delete Course'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Course Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-5 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-5 bg-[#8E040D] rounded-xs" />
                <h2 className="text-base font-bold text-slate-900">
                  {editingItem ? `Edit Course (${editingItem.courseCode})` : 'Add Course to Curriculum'}
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
              <div className={`grid grid-cols-1 ${isCentralAdmin ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-3`}>
                {/* Department Select (Only for Central Admin) */}
                {isCentralAdmin && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Department *</label>
                    <select
                      value={formDeptCode}
                      onChange={e => setFormDeptCode(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#8E040D] cursor-pointer"
                    >
                      {departmentList.map(d => (
                        <option key={d.code} value={d.code}>
                          {d.code}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Academic Year */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Academic Year *</label>
                  <select
                    value={formYear}
                    onChange={e => setFormYear(e.target.value as CurriculumYear)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#8E040D] cursor-pointer"
                  >
                    {CURRICULUM_YEARS.map(yr => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Target Term (Cascading from Year) */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Term *</label>
                  <select
                    value={formTermCode}
                    onChange={e => setFormTermCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#8E040D] cursor-pointer"
                  >
                    {formAvailableTerms.map(t => (
                      <option key={t} value={t}>
                        Term {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Course Code */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Course Code *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={e => setFormCode(e.target.value.toUpperCase())}
                    placeholder="e.g. CSE-101"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#8E040D] focus:bg-white"
                  />
                </div>

                {/* Course Title */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Course Title *</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={e => setFormTitle(e.target.value)}
                    placeholder="e.g. Structured Programming Language"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#8E040D] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Credit Hours */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Credit Hours *</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="12.0"
                    required
                    value={formCredits}
                    onChange={e => setFormCredits(parseFloat(e.target.value) || 3.0)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#8E040D] focus:bg-white"
                  />
                </div>

                {/* Course Type */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Course Type *</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as DepartmentCurriculumCourse['type'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#8E040D] cursor-pointer"
                  >
                    <option value="Theory">Theory</option>
                    <option value="Lab">Lab / Practical</option>
                    <option value="Project">Project / Thesis</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAdding || isUpdating}
                  className="px-4 py-2 bg-[#8E040D] hover:bg-[#720209] text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-2xs disabled:opacity-60"
                >
                  {isAdding || isUpdating ? 'Saving...' : editingItem ? 'Save Changes' : 'Add Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentCurriculumPage;
