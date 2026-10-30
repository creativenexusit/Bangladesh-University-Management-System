import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Sparkles, ChevronRight, User, GraduationCap, CheckCircle2 } from 'lucide-react';
import { useGetMyEnrolledCoursesQuery } from '../../../features/academics/academicsApi';
import { useAppSelector } from '../../../app/hooks';

import { getDepartmentCourseAssignments } from '../../../features/admin/adminEntityStore';

interface StudentEnrolledCoursesCardProps {
  onSelectCourse?: (courseCode: string) => void;
}

export const StudentEnrolledCoursesCard: React.FC<StudentEnrolledCoursesCardProps> = ({
  onSelectCourse,
}) => {
  const navigate = useNavigate();
  const { user, profile } = useAppSelector((state) => state.auth);

  // Fetch registered courses from MongoDB (both regular + retake/recourse)
  const { data: enrolledData, isLoading } = useGetMyEnrolledCoursesQuery(undefined, {
    skip: !user,
  });

  const deptCode = profile?.departmentId?.shortCode || profile?.deptCode || user?.departmentCode || 'CSE';
  const currentBatch = profile?.currentBatchId?.batchCode || profile?.currentBatch || '56';
  const currentSection = (profile?.currentSection || 'A').toUpperCase();

  const enrolledCourses = React.useMemo(() => {
    if (enrolledData?.courses && enrolledData.courses.length > 0) {
      return enrolledData.courses;
    }
    // Check local department course assignments for this batch & section
    const local = getDepartmentCourseAssignments(deptCode);
    const matched = local.filter(
      (a) => a.batchNumber === currentBatch && a.section.toUpperCase() === currentSection
    );
    return matched.map((a) => ({
      registrationId: a.id,
      registrationType: 'REGULAR' as const,
      status: 'APPROVED',
      enrolledAt: a.assignedAt || '',
      courseAssignmentId: a.id,
      courseCode: a.courseCode,
      courseTitle: a.courseTitle,
      credits: a.credits,
      courseType: a.type,
      batchNumber: a.batchNumber,
      batchName: `Batch ${a.batchNumber}`,
      section: a.section,
      academicYear: a.academicYear,
      departmentCode: a.deptCode,
      teacherName: a.teacherName || 'Faculty Member',
      teacherEmail: '',
      teacherInitials: a.teacherCode || '',
    }));
  }, [enrolledData, deptCode, currentBatch, currentSection]);

  const retakeCourses = enrolledCourses.filter((c) => c.registrationType !== 'REGULAR');
  const regularCourses = enrolledCourses.filter((c) => c.registrationType === 'REGULAR');

  const handleOpenCourse = (code: string) => {
    if (onSelectCourse) {
      onSelectCourse(code);
    } else {
      navigate(`/student/courses/${encodeURIComponent(code)}`);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded p-4 md:p-5 space-y-4 shadow-2xs border-t-3 border-t-[#990000]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-red-50 border border-red-200 flex items-center justify-center text-[#990000]">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm md:text-base font-bold text-slate-900">
              My Enrolled Courses & Continuous Assessment
            </h3>
            <p className="text-[11px] text-slate-500 font-mono">
              Academic Year 2026-2027 • Batch {profile?.currentBatch || '56'} ({profile?.currentSection || 'A'})
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/student/courses')}
          className="text-xs font-semibold text-[#990000] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>All Courses</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Retake & Recourse Special Notice Banner (if any) */}
      {retakeCourses.length > 0 && (
        <div className="p-3 rounded bg-purple-50/80 border border-purple-200 space-y-2">
          <div className="flex items-center gap-2 text-purple-900 text-xs font-bold">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span>Special Enrollment (Retake / Recourse Courses):</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {retakeCourses.map((c) => (
              <div
                key={c.registrationId || c.courseCode}
                onClick={() => handleOpenCourse(c.courseCode)}
                className="p-2.5 rounded bg-white border border-purple-200 hover:border-purple-400 transition-all cursor-pointer shadow-2xs group flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono font-bold text-xs text-purple-800 bg-purple-100 px-1.5 py-0.5 rounded">
                      {c.courseCode}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 uppercase">
                      {c.registrationType}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Batch {c.batchNumber} ({c.section})
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 mt-1 truncate group-hover:text-purple-700">
                    {c.courseTitle}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-400" />
                    <span>Faculty: {c.teacherName || 'Faculty Member'}</span>
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-purple-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Regular Courses List */}
      <div className="space-y-2">
        {isLoading ? (
          <div className="p-6 text-center text-xs text-slate-400">Loading enrolled courses...</div>
        ) : enrolledCourses.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 border border-slate-200/80 rounded">
            No courses enrolled yet for Batch {currentBatch} ({currentSection}).
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {regularCourses.map((c) => (
              <div
                key={c.registrationId || c.courseCode}
                onClick={() => handleOpenCourse(c.courseCode)}
                className="p-3 rounded border border-slate-200 hover:border-[#990000] hover:bg-red-50/20 transition-all cursor-pointer group space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-[#990000] bg-red-50 px-1.5 py-0.5 rounded border border-red-200">
                    {c.courseCode}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{c.credits} Credits</span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-[#990000] line-clamp-1">
                  {c.courseTitle}
                </h4>
                <p className="text-[11px] text-slate-500 truncate">
                  Faculty: {c.teacherName || 'Faculty Member'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentEnrolledCoursesCard;
