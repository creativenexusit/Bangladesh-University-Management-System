import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import { TeacherLayout } from './TeacherLayout';
import {
  useGetAssignmentsByTeacherQuery,
  useGetAssignmentsByDeptQuery,
  CourseAssignment,
} from '../../features/academics/academicsApi';
import { getDepartmentCourseAssignments } from '../../features/admin/adminEntityStore';
import {
  BookOpen,
  Search,
  RefreshCw,
  ChevronRight,
  X,
  ArrowRight,
} from 'lucide-react';

export interface TeacherAssignedCourseItem {
  id: string;
  courseCode: string;
  courseTitle: string;
  credits: number;
  type: 'Theory' | 'Lab' | 'Project';
  batches: {
    batchId: string;
    batchNumber: string;
    displayName: string;
    section: string;
    currentSemester: number;
  }[];
}

export const TeacherCoursesPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile } = useAppSelector(state => state.auth);

  // 1. Resolve Logged-in Teacher Department & Identity
  const teacherDeptCode = (
    profile?.departmentId?.shortCode ||
    profile?.deptCode ||
    user?.departmentCode ||
    'CSE'
  ).toUpperCase().trim();

  const teacherProfileId = (profile?._id || user?._id || (user as any)?.id || '').toString();
  const userId = (user?._id || (user as any)?.id || '').toString();
  const teacherEmail = (profile?.officialEmail || user?.email || '').trim().toLowerCase();
  const teacherName = (profile?.userId?.name || user?.name || '').trim();
  const teacherInitials = (profile?.initials || profile?.facultyCode || '').toUpperCase().trim();

  const [searchQuery, setSearchQuery] = useState('');

  // 2. Query Real Database Assignments: Teacher-specific and Department-wide
  const {
    data: teacherAssignmentsData,
    isLoading: isLoadingTeacherAssignments,
    isFetching: isFetchingTeacherAssignments,
    refetch: refetchTeacherAssignments,
  } = useGetAssignmentsByTeacherQuery(teacherProfileId, {
    skip: !teacherProfileId,
    refetchOnMountOrArgChange: true,
  });

  const {
    data: deptAssignmentsData,
    isLoading: isLoadingDeptAssignments,
    isFetching: isFetchingDeptAssignments,
    refetch: refetchDeptAssignments,
  } = useGetAssignmentsByDeptQuery(teacherDeptCode, {
    refetchOnMountOrArgChange: true,
  });

  const isRefreshing = isFetchingTeacherAssignments || isFetchingDeptAssignments;
  const handleRefresh = () => {
    refetchTeacherAssignments();
    refetchDeptAssignments();
  };

  // 3. Filter ONLY this Teacher's Assigned Courses
  const myAssignedCourses: TeacherAssignedCourseItem[] = useMemo(() => {
    const map = new Map<string, TeacherAssignedCourseItem>();

    // A. Combine raw DB assignments
    const rawList: CourseAssignment[] = [];
    if (Array.isArray(teacherAssignmentsData?.assignments)) {
      rawList.push(...teacherAssignmentsData.assignments);
    }
    if (Array.isArray(deptAssignmentsData?.assignments)) {
      deptAssignmentsData.assignments.forEach(a => {
        if (!rawList.some(r => r._id === a._id)) {
          rawList.push(a);
        }
      });
    }

    // B. Local fallback assignments from DepartmentRegistrationPage (includes inter-dept)
    const localAssignments = getDepartmentCourseAssignments();

    // Helper to add only this teacher's assigned subjects
    const addAssignedCourse = (
      code: string,
      title: string,
      credits: number,
      typeStr: string,
      batchNum: string,
      batchDisplayName: string,
      section: string,
      semNumber: number,
      isMe: boolean,
      batchId?: string
    ) => {
      // ONLY include courses assigned to this teacher!
      if (!isMe) return;

      const cleanCode = code.toUpperCase().trim();
      if (!cleanCode) return;

      const normType: 'Theory' | 'Lab' | 'Project' =
        typeStr.toUpperCase() === 'LAB'
          ? 'Lab'
          : typeStr.toUpperCase() === 'PROJECT'
            ? 'Project'
            : 'Theory';

      if (!map.has(cleanCode)) {
        map.set(cleanCode, {
          id: cleanCode,
          courseCode: cleanCode,
          courseTitle: title || cleanCode,
          credits: Number(credits) || 3.0,
          type: normType,
          batches: [],
        });
      }

      const item = map.get(cleanCode)!;
      const cleanBatch = batchNum.replace(/[^0-9]/g, '') || batchNum || '56';
      const cleanSec = (section || 'A').toUpperCase().trim();

      const exists = item.batches.some(
        b => b.batchNumber === cleanBatch && b.section === cleanSec
      );

      if (!exists) {
        item.batches.push({
          batchId: batchId || `${cleanBatch}-${cleanSec}`,
          batchNumber: cleanBatch,
          displayName: batchDisplayName || `Batch ${cleanBatch}`,
          section: cleanSec,
          currentSemester: semNumber || 1,
        });
      }
    };

    // 1. Process Live DB Assignments
    rawList.forEach((a: any) => {
      const c = a.courseId || {};
      const t = a.teacherId || {};
      const u = t.userId || {};
      const b = a.batchId || {};

      const tIdStr = (t._id || '').toString();
      const uIdStr = (u._id || '').toString();
      const tInit = (t.initials || t.facultyCode || '').toUpperCase().trim();
      const tEmail = (t.officialEmail || u.email || '').toLowerCase().trim();
      const tNameStr = (u.name || t.officialEmail || '').trim();

      // Check if this assignment belongs to the logged-in teacher
      const isMe =
        (teacherProfileId && (tIdStr === teacherProfileId || uIdStr === teacherProfileId)) ||
        (userId && (tIdStr === userId || uIdStr === userId)) ||
        Boolean(teacherEmail && tEmail && tEmail === teacherEmail) ||
        Boolean(teacherInitials && tInit && tInit === teacherInitials) ||
        Boolean(teacherName && tNameStr && tNameStr.toLowerCase().includes(teacherName.toLowerCase()));

      const bNum = b.batchCode || (b.batchName ? b.batchName.replace(/[^0-9]/g, '') : '56');

      addAssignedCourse(
        c.code || '',
        c.title || '',
        c.credits || 3.0,
        c.type || 'Theory',
        bNum,
        b.batchName || `Batch ${bNum}`,
        a.section || 'A',
        a.semesterNumber || b.currentSemester || 1,
        isMe,
        b._id
      );
    });

    // 2. Process Local Storage Fallbacks (saved from DepartmentRegistrationPage, supports inter-dept)
    localAssignments.forEach(a => {
      const isMe =
        Boolean(teacherProfileId && a.teacherId === teacherProfileId) ||
        Boolean(teacherInitials && a.teacherCode && a.teacherCode.toUpperCase() === teacherInitials) ||
        Boolean(teacherName && a.teacherName && a.teacherName.toLowerCase().includes(teacherName.toLowerCase()));

      if (isMe) {
        addAssignedCourse(
          a.courseCode,
          a.courseTitle,
          a.credits,
          a.type,
          a.batchNumber,
          `Batch ${a.batchNumber}`,
          a.section,
          a.semesterNumber,
          true
        );
      }
    });

    return Array.from(map.values());
  }, [
    teacherAssignmentsData,
    deptAssignmentsData,
    teacherDeptCode,
    teacherProfileId,
    userId,
    teacherEmail,
    teacherInitials,
    teacherName,
  ]);

  // 4. Search Filter
  const filteredCourses = useMemo(() => {
    if (!searchQuery.trim()) return myAssignedCourses;
    const q = searchQuery.toLowerCase().trim();

    return myAssignedCourses.filter(item => {
      const matchCode = item.courseCode.toLowerCase().includes(q);
      const matchTitle = item.courseTitle.toLowerCase().includes(q);
      const matchBatch = item.batches.some(
        b => b.batchNumber.includes(q) || b.section.toLowerCase().includes(q)
      );
      return matchCode || matchTitle || matchBatch;
    });
  }, [myAssignedCourses, searchQuery]);

  // Statistics for this Teacher
  const totalCoursesCount = myAssignedCourses.length;
  const totalBatchesCount = useMemo(() => {
    return myAssignedCourses.reduce((sum, c) => sum + c.batches.length, 0);
  }, [myAssignedCourses]);

  const totalTeachingCredits = useMemo(() => {
    return myAssignedCourses.reduce((sum, c) => sum + c.credits, 0);
  }, [myAssignedCourses]);

  const handleOpenBatchClass = (courseCode: string, batchNumber: string, section: string) => {
    navigate(`/teacher/courses/batch=${batchNumber}&section=${section}&code=${encodeURIComponent(courseCode)}`);
  };

  // =========================================================================
  // 1. MOBILE PHONE VIEW (< md) — HIGH QUALITY MOBILE ERGONOMICS
  // =========================================================================
  const renderMobilePhoneView = () => (
    <div className="w-full space-y-3 pb-16 animate-fadeIn">
      {/* Mobile Top Header Card */}
      <div className="bg-white rounded-lg border border-slate-200/90 p-3 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1 flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200 uppercase">
              {teacherDeptCode}
            </span>
            <h1 className="text-sm font-bold text-slate-900 tracking-tight">
              Courses
            </h1>
          </div>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-1.5 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors cursor-pointer shrink-0"
            title="Sync Courses"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#990000]' : ''}`} />
          </button>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
          <div className="p-2 rounded-md bg-slate-50/80 border border-slate-100 text-center">
            <span className="text-[9px] font-mono uppercase text-slate-400 block font-semibold">courses</span>
            <span className="font-bold text-[#990000] text-xs font-mono">{totalCoursesCount}</span>
          </div>
          <div className="p-2 rounded-md bg-slate-50/80 border border-slate-100 text-center">
            <span className="text-[9px] font-mono uppercase text-slate-400 block font-semibold">batches</span>
            <span className="font-bold text-slate-800 text-xs font-mono">{totalBatchesCount}</span>
          </div>
          <div className="p-2 rounded-md bg-slate-50/80 border border-slate-100 text-center">
            <span className="text-[9px] font-mono uppercase text-slate-400 block font-semibold">credits</span>
            <span className="font-bold text-blue-700 text-xs font-mono">{totalTeachingCredits.toFixed(1)} cr</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      {myAssignedCourses.length > 0 && (
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search code, title, batch..."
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
      )}

      {/* Mobile Course Cards List */}
      {isLoadingTeacherAssignments && isLoadingDeptAssignments ? (
        <div className="p-8 text-center bg-white rounded-lg border border-slate-200 shadow-2xs">
          <RefreshCw className="w-5 h-5 text-[#990000] animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">Loading your assigned courses...</p>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-lg border border-slate-200 text-xs text-slate-500 space-y-2 shadow-2xs">
          <div className="w-10 h-10 rounded-full bg-red-50 text-[#990000] flex items-center justify-center mx-auto mb-1 border border-red-100">
            <BookOpen className="w-5 h-5" />
          </div>
          <p className="font-bold text-slate-800 text-sm">No assigned courses found</p>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            {searchQuery
              ? `No courses matching "${searchQuery}"`
              : `You have not been assigned any courses in ${teacherDeptCode} department registration yet.`}
          </p>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="mt-2 px-3.5 py-1.5 bg-red-50 hover:bg-red-100 text-[#990000] border border-red-200 rounded text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Check Updates</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCourses.map((course, idx) => (
            <div
              key={course.id}
              className="bg-white rounded-lg border border-slate-200/90 shadow-2xs overflow-hidden transition-all"
            >
              {/* Course Card Top Header */}
              <div className="p-3 border-b border-slate-100 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-mono font-semibold text-slate-400">
                      #{idx + 1}
                    </span>
                    <span className="font-mono font-bold text-xs text-slate-900 tracking-tight">
                      {course.courseCode}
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

                  <span className="inline-flex items-baseline gap-0.5 font-mono text-xs font-bold text-[#990000] bg-red-50 border border-red-100 px-2 py-0.5 rounded shrink-0">
                    <span>{course.credits.toFixed(1)}</span>
                    <span className="text-[9px] font-semibold text-red-600 uppercase">cr</span>
                  </span>
                </div>

                <h3 className="text-xs font-semibold text-slate-800 leading-snug break-words">
                  {course.courseTitle}
                </h3>
              </div>

              {/* Assigned Batches Section */}
              <div className="p-2.5 bg-slate-50/50 space-y-1.5">
                {course.batches.length === 0 ? (
                  <div className="p-2.5 text-center text-[11px] text-slate-400 font-mono italic bg-white rounded border border-slate-200">
                    No batch allocated yet
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {course.batches.map(b => (
                      <button
                        key={`${b.batchNumber}-${b.section}`}
                        onClick={() => handleOpenBatchClass(course.courseCode, b.batchNumber, b.section)}
                        className="w-full flex items-center justify-between p-2 rounded-md bg-white hover:bg-red-50/40 active:bg-red-100/40 border border-slate-200/90 hover:border-red-200 transition-all text-left group cursor-pointer shadow-2xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded bg-red-50 border border-red-100 flex items-center justify-center font-mono font-bold text-xs text-[#990000] group-hover:bg-[#990000] group-hover:text-white transition-colors shrink-0">
                            {b.section}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-xs text-slate-900 truncate">
                                Batch {b.batchNumber}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500 font-medium shrink-0">
                                • Sec {b.section}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 font-mono block truncate">
                              Attendance • Assessment
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-[#990000] font-semibold text-xs shrink-0 pl-2">
                          <span className="text-[11px]">Open</span>
                          <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

// =========================================================================
// 2. BIG SCREEN DESKTOP VIEW (>= md)
// =========================================================================
const renderDesktopView = () => (
  <div className="w-full space-y-4 animate-fadeIn">
    {/* Top Banner Card (Clean header with department code, no dropdown) */}
    <div className="bg-white border border-slate-200 rounded p-4 shadow-2xs border-t-3 border-t-[#990000]">
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200 uppercase">
            {teacherDeptCode}
          </span>
          <h1 className="text-base font-bold text-slate-900 tracking-tight">
            Courses
          </h1>
        </div>

        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium rounded transition-colors flex items-center gap-1 cursor-pointer"
          title="Refresh from Database"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#990000]' : ''}`} />
          <span>Sync</span>
        </button>
      </div>

      {/* Desktop Quick Summary Bar (Teacher's own metrics only) */}
      <div className="grid grid-cols-3 gap-3 pt-3 text-xs">
        <div className="p-2 rounded bg-slate-50 border border-slate-100">
          <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">Assigned Courses</span>
          <span className="font-bold text-[#990000] text-sm font-mono">{totalCoursesCount}</span>
        </div>

        <div className="p-2 rounded bg-slate-50 border border-slate-100">
          <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">Assigned Sections</span>
          <span className="font-bold text-slate-800 text-sm font-mono">{totalBatchesCount}</span>
        </div>

        <div className="p-2 rounded bg-slate-50 border border-slate-100">
          <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">Teaching Credits</span>
          <span className="font-bold text-blue-700 text-sm font-mono">{totalTeachingCredits.toFixed(1)} cr</span>
        </div>
      </div>
    </div>

    {/* Search Input Bar */}
    {myAssignedCourses.length > 0 && (
      <div className="bg-white border border-slate-200 rounded p-3 flex items-center justify-between gap-3 shadow-2xs select-none">
        <div className="relative w-full max-w-xs">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search code, title, batch..."
            className="w-full pl-8 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#990000] focus:bg-white"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <span className="text-xs text-slate-400 font-mono">
          Showing {filteredCourses.length} of {totalCoursesCount} courses
        </span>
      </div>
    )}

    {/* Main Desktop Courses Table */}
    {isLoadingTeacherAssignments && isLoadingDeptAssignments ? (
      <div className="p-12 text-center bg-white rounded border border-slate-200 shadow-2xs">
        <RefreshCw className="w-6 h-6 text-[#990000] animate-spin mx-auto mb-2" />
        <p className="text-xs text-slate-500 font-medium">Loading your assigned courses from database...</p>
      </div>
    ) : filteredCourses.length === 0 ? (
      <div className="p-10 text-center bg-white rounded border border-slate-200 shadow-2xs space-y-2">
        <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
        <p className="text-sm font-semibold text-slate-800">
          {searchQuery ? 'No courses match your search' : 'No courses assigned to you yet'}
        </p>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          {searchQuery
            ? `No courses matching "${searchQuery}"`
            : `When your department coordinator registers and assigns your semester subjects in ${teacherDeptCode}, they will appear here.`}
        </p>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="mt-2 px-3 py-1 bg-red-50 hover:bg-red-100 text-[#990000] border border-red-200 rounded text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Check Updates</span>
        </button>
      </div>
    ) : (
      <div className="bg-white border border-slate-200 rounded shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/40 text-[10px] font-mono uppercase text-slate-500 tracking-wider">
                <th className="py-2.5 px-3 w-12 text-center">#</th>
                <th className="py-2.5 px-3 w-32">Course Code</th>
                <th className="py-2.5 px-3">Subject Name</th>
                <th className="py-2.5 px-3 w-24">Type</th>
                <th className="py-2.5 px-3 w-20 text-center">Credits</th>
                <th className="py-2.5 px-3">Assigned Batches & Sections</th>
                <th className="py-2.5 px-3 w-28 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCourses.map((course, idx) => (
                <tr
                  key={course.id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <td className="py-3 px-3 text-center text-[11px] text-slate-400 font-mono">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">
                    {course.courseCode}
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-800">
                    {course.courseTitle}
                  </td>
                  <td className="py-3 px-3">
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
                  <td className="py-3 px-3 text-center font-mono font-bold text-slate-800">
                    {course.credits.toFixed(1)}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {course.batches.length === 0 ? (
                        <span className="text-[11px] text-slate-400 font-mono italic">
                          Unallocated
                        </span>
                      ) : (
                        course.batches.map(b => (
                          <button
                            key={`${b.batchNumber}-${b.section}`}
                            onClick={() => handleOpenBatchClass(course.courseCode, b.batchNumber, b.section)}
                            className="px-2.5 py-1 rounded bg-slate-100 hover:bg-[#990000] hover:text-white text-slate-800 text-xs font-semibold font-mono transition-colors flex items-center gap-1 cursor-pointer"
                            title={`Open Batch ${b.batchNumber} (${b.section}) Classroom`}
                          >
                            <span>
                              Batch {b.batchNumber} ({b.section})
                            </span>
                            <ChevronRight className="w-3 h-3 opacity-60" />
                          </button>
                        ))
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center">
                    {course.batches.length > 0 ? (
                      <button
                        onClick={() =>
                          handleOpenBatchClass(
                            course.courseCode,
                            course.batches[0].batchNumber,
                            course.batches[0].section
                          )
                        }
                        className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-[#990000] border border-red-200 rounded text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>Classroom</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}
  </div>
);

return (
  <TeacherLayout>
    <div className="space-y-3">
      {/* Mobile View (< md) */}
      <div className="block md:hidden">
        {renderMobilePhoneView()}
      </div>

      {/* Big Screen Desktop View (>= md) */}
      <div className="hidden md:block">
        {renderDesktopView()}
      </div>
    </div>
  </TeacherLayout>
);
};

export default TeacherCoursesPage;
