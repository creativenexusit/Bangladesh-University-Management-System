import React, { useState, useMemo } from 'react';
import { useAppSelector } from '../../app/hooks';
import {
  useGetCurriculumQuery,
  useGetDepartmentsQuery,
  Department,
} from '../../features/infrastructure/infrastructureApi';
import { cleanDeptSlug } from './studentUrlHelper';
import {
  BookOpen,
  Search,
  Calendar,
  Building2,
  RefreshCw,
  X,
  GraduationCap,
} from 'lucide-react';

export type CurriculumYear =
  | '1st Year'
  | '2nd Year'
  | '3rd Year'
  | '4th Year'
  | '5th Year'
  | '6th Year';

export interface FlatCurriculumCourse {
  id: string;
  deptCode: string;
  year: string;
  termCode: string;
  semesterTitle: string;
  semesterNumber: number;
  code: string;
  title: string;
  credit: number;
  type: 'Theory' | 'Lab' | 'Project';
  prerequisite?: string;
  syllabusOverview?: string;
}

export const CURRICULUM_YEARS: CurriculumYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  '6th Year',
];

export const StudentCurriculumPage: React.FC = () => {
  const { user, profile } = useAppSelector((state) => state.auth);

  // 1. Resolve logged-in Student's Department
  const studentDeptCode = cleanDeptSlug(
    profile?.departmentId?.shortCode ||
    profile?.deptCode ||
    user?.departmentCode ||
    (typeof user?.departmentId === 'string' ? user.departmentId : '') ||
    'CSE'
  ).toUpperCase();

  const [selectedDept, setSelectedDept] = useState<string>(studentDeptCode);
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [selectedTerm, setSelectedTerm] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // 2. Fetch live Departments from MongoDB
  const { data: deptsData } = useGetDepartmentsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const departmentList = useMemo(() => {
    const list: Department[] =
      deptsData?.departments ||
      (deptsData as any)?.data ||
      (Array.isArray(deptsData) ? (deptsData as Department[]) : []);

    if (list && list.length > 0) {
      return list.map((d) => ({
        code: (d.shortCode || d.code || 'CSE').toUpperCase().trim(),
        name: d.name,
      }));
    }

    return [
      { code: 'CSE', name: 'Computer Science & Engineering' },
      { code: 'EEE', name: 'Electrical & Electronic Engineering' },
      { code: 'BBA', name: 'Business Administration' },
      { code: 'ARCH', name: 'Architecture' },
      { code: 'LAW', name: 'Law' },
      { code: 'PHARM', name: 'Pharmacy' },
      { code: 'ENG', name: 'English' },
    ];
  }, [deptsData]);

  // Active query department code
  const activeDept = selectedDept || studentDeptCode || 'CSE';

  // 3. Fetch Curriculum directly from database
  const {
    data: curriculumData,
    isLoading,
    isFetching,
    refetch,
  } = useGetCurriculumQuery(activeDept, {
    refetchOnMountOrArgChange: true,
  });

  const curriculum = curriculumData?.curriculum;

  // Flatten courses from structure
  const allCourses: FlatCurriculumCourse[] = useMemo(() => {
    if (!curriculum?.structure || !Array.isArray(curriculum.structure)) return [];
    const list: FlatCurriculumCourse[] = [];

    curriculum.structure.forEach((sem: any) => {
      if (Array.isArray(sem.courses)) {
        sem.courses.forEach((c: any) => {
          const typeStr = (c.type || 'THEORY').toUpperCase();
          list.push({
            id: c._id || c.code,
            deptCode: activeDept,
            year: sem.year || '1st Year',
            termCode: sem.semesterTerm || '1.1',
            semesterTitle: sem.semesterTitle || `Term ${sem.semesterTerm}`,
            semesterNumber: sem.semesterNumber || 1,
            code: c.code,
            title: c.title,
            credit: Number(c.credit) || 3.0,
            type: typeStr === 'LAB' ? 'Lab' : typeStr === 'PROJECT' ? 'Project' : 'Theory',
            prerequisite: c.prerequisite || '',
            syllabusOverview: c.syllabusOverview || '',
          });
        });
      }
    });

    return list;
  }, [curriculum, activeDept]);

  // Compute curriculum statistics
  const stats = useMemo(() => {
    const totalCredits = allCourses.reduce((sum, c) => sum + c.credit, 0);
    const theoryCount = allCourses.filter((c) => c.type === 'Theory').length;
    const labCount = allCourses.filter((c) => c.type === 'Lab').length;
    const projectCount = allCourses.filter((c) => c.type === 'Project').length;

    const termsSet = new Set<string>();
    allCourses.forEach((c) => termsSet.add(c.termCode));

    return {
      totalCredits,
      totalCourses: allCourses.length,
      theoryCount,
      labCount: labCount + projectCount,
      termsCount: termsSet.size,
    };
  }, [allCourses]);

  // Filtered courses
  const filteredCourses = useMemo(() => {
    let list = allCourses;

    if (selectedYear !== 'ALL') {
      list = list.filter((c) => c.year === selectedYear);
    }

    if (selectedTerm !== 'ALL') {
      list = list.filter((c) => c.termCode === selectedTerm);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.code.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          (c.prerequisite && c.prerequisite.toLowerCase().includes(q))
      );
    }

    return list;
  }, [allCourses, selectedYear, selectedTerm, searchQuery]);

  // Group by term
  const coursesByTerm = useMemo(() => {
    const groups = new Map<
      string,
      {
        termCode: string;
        year: string;
        semesterTitle: string;
        courses: FlatCurriculumCourse[];
      }
    >();

    filteredCourses.forEach((course) => {
      const key = course.termCode;
      if (!groups.has(key)) {
        groups.set(key, {
          termCode: course.termCode,
          year: course.year,
          semesterTitle: course.semesterTitle,
          courses: [],
        });
      }
      groups.get(key)!.courses.push(course);
    });

    return Array.from(groups.values()).sort((a, b) =>
      a.termCode.localeCompare(b.termCode, undefined, { numeric: true })
    );
  }, [filteredCourses]);

  // =========================================================================
  // 1. MOBILE VIEW (< md)
  // =========================================================================
  const renderMobileView = () => (
    <div className="w-full space-y-3 pb-8">
      {/* Mobile Top Header Card */}
      <div className="bg-white rounded-lg border border-slate-200/90 p-3 shadow-2xs space-y-2.5 border-t-2 border-t-[#990000]">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1 flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200 uppercase">
              {activeDept}
            </span>
            <h1 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#990000]" />
              Curriculum & Syllabus
            </h1>
          </div>

          <div className="flex items-center gap-1.5">
            {departmentList.length > 1 && (
              <select
                value={activeDept}
                onChange={(e) => {
                  setSelectedDept(e.target.value);
                  setSelectedTerm('ALL');
                }}
                className="py-1 px-2 bg-slate-50 border border-slate-200 rounded text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#990000] cursor-pointer"
              >
                {departmentList.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.code}
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="p-1.5 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors cursor-pointer shrink-0"
              title="Sync Curriculum"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin text-[#990000]' : ''}`}
              />
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
          <div className="p-2 rounded-md bg-slate-50/80 border border-slate-100 text-center">
            <span className="text-[9px] font-mono uppercase text-slate-400 block font-semibold">
              credits
            </span>
            <span className="font-bold text-[#990000] text-xs font-mono">
              {stats.totalCredits.toFixed(1)} cr
            </span>
          </div>
          <div className="p-2 rounded-md bg-slate-50/80 border border-slate-100 text-center">
            <span className="text-[9px] font-mono uppercase text-slate-400 block font-semibold">
              courses
            </span>
            <span className="font-bold text-slate-800 text-xs font-mono">
              {stats.totalCourses}
            </span>
          </div>
          <div className="p-2 rounded-md bg-slate-50/80 border border-slate-100 text-center">
            <span className="text-[9px] font-mono uppercase text-slate-400 block font-semibold">
              terms
            </span>
            <span className="font-bold text-slate-800 text-xs font-mono">
              {stats.termsCount}
            </span>
          </div>
        </div>
      </div>

      {/* Search Input on Mobile */}
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search course code or title..."
          className="w-full pl-8 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#990000] shadow-2xs"
        />
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Year Filter Chips (Scrollable) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar select-none text-xs">
        <button
          onClick={() => {
            setSelectedYear('ALL');
            setSelectedTerm('ALL');
          }}
          className={`px-2.5 py-1.5 rounded-md text-xs whitespace-nowrap transition-colors font-medium cursor-pointer ${selectedYear === 'ALL'
              ? 'bg-[#990000] text-white font-bold shadow-2xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
        >
          All
        </button>

        {CURRICULUM_YEARS.slice(0, 4).map((year) => (
          <button
            key={year}
            onClick={() => {
              setSelectedYear(year);
              setSelectedTerm('ALL');
            }}
            className={`px-2.5 py-1.5 rounded-md text-xs whitespace-nowrap transition-colors font-medium cursor-pointer ${selectedYear === year
                ? 'bg-[#990000] text-white font-bold shadow-2xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
          >
            {year.replace(/year/i, 'y')}
          </button>
        ))}
      </div>

      {/* Mobile Course Cards List */}
      {isLoading ? (
        <div className="p-8 text-center bg-white rounded-lg border border-slate-200">
          <RefreshCw className="w-5 h-5 text-[#990000] animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">Loading department curriculum...</p>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="p-6 text-center bg-white rounded-lg border border-slate-200 text-xs text-slate-500">
          No courses found matching your filter.
        </div>
      ) : (
        <div className="space-y-3.5">
          {coursesByTerm.map((group) => {
            const termCredits = group.courses.reduce((sum, c) => sum + c.credit, 0);

            return (
              <div key={group.termCode} className="space-y-1.5">
                {/* Term Section Header */}
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-3.5 rounded-full bg-[#990000]" />
                    <span className="font-bold text-xs text-slate-900 font-mono tracking-tight">
                      Term {group.termCode}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      • {group.year.replace(/year/i, 'y')}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-[#990000] bg-red-50 border border-red-200/60 px-2 py-0.5 rounded-full">
                    {termCredits.toFixed(1)} cr • {group.courses.length} courses
                  </span>
                </div>

                {/* Grouped Courses List */}
                <div className="bg-white rounded-lg border border-slate-200/90 shadow-2xs divide-y divide-slate-100 overflow-hidden">
                  {group.courses.map((course, idx) => (
                    <div
                      key={course.id}
                      className="p-3 hover:bg-slate-50/60 active:bg-slate-50 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono font-semibold text-slate-400">
                            #{idx + 1}
                          </span>
                          <span className="font-mono font-bold text-xs text-slate-900 tracking-tight">
                            {course.code}
                          </span>
                          <span
                            className={`text-[9px] font-semibold px-1.5 py-0.2 rounded uppercase font-mono ${course.type === 'Lab'
                                ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                : course.type === 'Project'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                              }`}
                          >
                            {course.type}
                          </span>
                        </div>

                        <h3 className="text-xs font-medium text-slate-800 leading-snug break-words">
                          {course.title}
                        </h3>

                        {course.prerequisite && (
                          <p className="text-[10px] text-slate-400">
                            Prerequisite: <span className="font-medium text-slate-600">{course.prerequisite}</span>
                          </p>
                        )}
                      </div>

                      {/* Right Credit Badge */}
                      <div className="shrink-0 text-right">
                        <span className="inline-flex items-baseline gap-0.5 font-mono text-xs font-bold text-[#990000] bg-red-50 border border-red-200/80 px-2 py-1 rounded">
                          <span>{course.credit.toFixed(1)}</span>
                          <span className="text-[9px] font-semibold text-red-600 uppercase">cr</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // =========================================================================
  // 2. DESKTOP VIEW (>= md)
  // =========================================================================
  const renderDesktopView = () => (
    <div className="w-full space-y-3.5">
      {/* Top Banner Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs border-t-2 border-t-[#990000]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200 uppercase">
              {activeDept}
            </span>
            <h1 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#990000]" />
              Degree Curriculum & Syllabus Structure
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Department Filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded border border-slate-200 text-xs">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={activeDept}
                onChange={(e) => {
                  setSelectedDept(e.target.value);
                  setSelectedTerm('ALL');
                }}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                {departmentList.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.code}
                  </option>
                ))}
              </select>
            </div>

            {activeDept !== studentDeptCode && (
              <button
                onClick={() => setSelectedDept(studentDeptCode)}
                className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-[#990000] border border-red-200 text-xs font-semibold rounded transition-colors cursor-pointer"
                title="Reset to your department"
              >
                My Dept
              </button>
            )}

            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium rounded transition-colors flex items-center gap-1 cursor-pointer"
              title="Refresh from Database"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          </div>
        </div>

        {/* Quick Summary Bar */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 pt-3 text-xs">
          <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
            <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">
              Total Degree Credits
            </span>
            <span className="font-bold text-[#990000] text-sm font-mono">
              {stats.totalCredits.toFixed(1)} cr
            </span>
          </div>

          <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
            <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">
              Total Courses
            </span>
            <span className="font-bold text-slate-800 text-sm font-mono">
              {stats.totalCourses}
            </span>
          </div>

          <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
            <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">
              Theory Courses
            </span>
            <span className="font-bold text-blue-700 text-sm font-mono">
              {stats.theoryCount}
            </span>
          </div>

          <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
            <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">
              Lab Practicals
            </span>
            <span className="font-bold text-purple-700 text-sm font-mono">
              {stats.labCount}
            </span>
          </div>

          <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
            <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">
              Academic Terms
            </span>
            <span className="font-bold text-slate-800 text-sm font-mono">
              {stats.termsCount} terms
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-2.5 px-3 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs select-none">
        {/* Year Selector Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto text-xs">
          <button
            onClick={() => {
              setSelectedYear('ALL');
              setSelectedTerm('ALL');
            }}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${selectedYear === 'ALL'
                ? 'bg-[#990000] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
          >
            All Years
          </button>

          {CURRICULUM_YEARS.slice(0, 4).map((year) => (
            <button
              key={year}
              onClick={() => {
                setSelectedYear(year);
                setSelectedTerm('ALL');
              }}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${selectedYear === year
                  ? 'bg-[#990000] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
            >
              {year}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search code or title..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#990000] focus:bg-white"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Main Desktop Curriculum Table */}
      {isLoading ? (
        <div className="p-12 text-center bg-white rounded-lg border border-slate-200 shadow-2xs">
          <RefreshCw className="w-6 h-6 text-[#990000] animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">
            Loading {activeDept} curriculum from database...
          </p>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-lg border border-slate-200 shadow-2xs text-xs text-slate-500">
          No courses found matching your filter criteria.
        </div>
      ) : (
        <div className="space-y-4">
          {coursesByTerm.map((group) => {
            const termCredits = group.courses.reduce((sum, c) => sum + c.credit, 0);

            return (
              <div
                key={group.termCode}
                className="bg-white border border-slate-200 rounded-lg shadow-2xs overflow-hidden"
              >
                {/* Term Header */}
                <div className="bg-slate-50/80 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#990000]" />
                    <span className="font-bold text-xs text-slate-800">
                      {group.year} • Term {group.termCode}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      ({group.courses.length} courses)
                    </span>
                  </div>

                  <span className="text-xs font-mono font-bold text-[#990000] bg-red-50 px-2 py-0.5 rounded border border-red-200">
                    Term Credits: {termCredits.toFixed(1)}
                  </span>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/40 text-[10px] font-mono uppercase text-slate-500 tracking-wider">
                        <th className="py-2.5 px-3 w-12 text-center">#</th>
                        <th className="py-2.5 px-3 w-32">Course Code</th>
                        <th className="py-2.5 px-3">Subject Name</th>
                        <th className="py-2.5 px-3 w-28">Type</th>
                        <th className="py-2.5 px-3 w-36">Prerequisite</th>
                        <th className="py-2.5 px-3 w-24 text-center">Credits</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {group.courses.map((course, idx) => (
                        <tr
                          key={course.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="py-2.5 px-3 text-center text-[11px] text-slate-400 font-mono">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                            {course.code}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-slate-800">
                            {course.title}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`text-[9px] font-semibold px-1.5 py-0.2 rounded uppercase font-mono ${course.type === 'Lab'
                                  ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                  : course.type === 'Project'
                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                                }`}
                            >
                              {course.type}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-[11px] text-slate-500 font-mono">
                            {course.prerequisite || '—'}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-800">
                            {course.credit.toFixed(1)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-3">
      {/* Mobile View (< md) */}
      <div className="block md:hidden">{renderMobileView()}</div>

      {/* Desktop View (>= md) */}
      <div className="hidden md:block">{renderDesktopView()}</div>
    </div>
  );
};

export default StudentCurriculumPage;
