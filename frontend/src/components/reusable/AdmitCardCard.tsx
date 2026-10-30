import React from 'react';
import { CheckCircle2, AlertTriangle, Printer } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

export interface RegisteredCourseExam {
  courseCode: string;
  courseTitle: string;
  credits: number;
  attendancePercentage: number;
  isEligible: boolean;
}

export interface AdmitCardProps {
  institutionName?: string;
  studentName: string;
  studentId: string;
  departmentName: string;
  semesterName: string;
  examTerm: string;
  issueDate?: string;
  courses: RegisteredCourseExam[];
  onPrint?: () => void;
}

export const AdmitCardCard: React.FC<AdmitCardProps> = ({
  institutionName = 'BANGLADESH UNIVERSITY',
  studentName,
  studentId,
  departmentName,
  semesterName,
  examTerm,
  issueDate = new Date().toLocaleDateString(),
  courses,
  onPrint,
}) => {
  const overallEligible = courses.every(c => c.isEligible);

  return (
    <div className="bg-white border border-slate-200 rounded p-5 relative overflow-hidden print:border-none print:shadow-none print:bg-white print:text-black">
      <div className="absolute top-0 left-0 right-0 h-1 bg-[#990000]" />

      {/* Header with logo and title */}
      <div className="text-center pb-3 border-b border-slate-200 print:border-black">
        <div className="flex items-center justify-center gap-2 mb-1">
          <BrandLogo className="w-7 h-7 object-contain" />
          <h1 className="text-xs font-mono tracking-widest text-[#990000] font-bold uppercase print:text-black">
            {institutionName}
          </h1>
        </div>
        <h2 className="text-sm md:text-base font-bold text-slate-900 print:text-black tracking-tight">DIGITAL ADMIT CARD</h2>
        <span className="text-[11px] font-mono text-slate-500">{examTerm}</span>
      </div>

      {/* Profile Overview */}
      <div className="grid grid-cols-2 gap-3 py-3 text-xs border-b border-slate-100 print:border-black">
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-mono block">Student Name</span>
          <span className="font-bold text-slate-900 print:text-black">{studentName}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-mono block">Student ID</span>
          <span className="font-mono font-bold text-[#990000] print:text-black">{studentId}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-mono block">Department</span>
          <span className="text-slate-700 font-semibold print:text-black">{departmentName}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-mono block">Semester</span>
          <span className="text-slate-700 font-semibold print:text-black">{semesterName}</span>
        </div>
      </div>

      {/* 80% Rule Eligibility */}
      <div className="my-3">
        {overallEligible ? (
          <div className="flex items-center gap-2 p-2.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span className="font-bold text-[11px]">Clearance Approved: Eligible for Final Examination (Attendance &ge; 80%)</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 p-2.5 rounded bg-red-50 border border-red-200 text-[#990000] text-xs">
            <AlertTriangle className="w-4 h-4 text-[#990000] flex-shrink-0" />
            <span className="font-bold text-[11px]">Shortage of Attendance (&lt; 80%): Clearance Pending</span>
          </div>
        )}
      </div>

      {/* Courses List */}
      <div className="space-y-1.5 mb-3.5">
        <div className="text-[10px] font-mono uppercase text-slate-500 font-bold tracking-wider">Registered Exam Courses</div>
        {courses.map(course => (
          <div
            key={course.courseCode}
            className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200 text-xs print:bg-white print:border-gray-300"
          >
            <div className="flex-1 min-w-0 pr-2">
              <span className="font-mono font-bold text-[#990000] mr-2 print:text-black">{course.courseCode}</span>
              <span className="text-slate-800 text-xs font-medium print:text-black truncate">{course.courseTitle}</span>
            </div>
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <span className="font-mono font-bold text-slate-600 text-xs print:text-black">
                {course.attendancePercentage.toFixed(0)}%
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                  course.isEligible
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-red-50 text-[#990000] border-red-200'
                }`}
              >
                {course.isEligible ? 'Passed' : 'Hold'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Details & Print Action */}
      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <div>
          <span>Issued: {issueDate}</span>
          <span className="mx-2">•</span>
          <span className="text-emerald-700 font-bold">Digitally Signed</span>
        </div>

        {onPrint && (
          <button
            onClick={onPrint}
            className="print:hidden px-3.5 py-1 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Pass</span>
          </button>
        )}
      </div>
    </div>
  );
};
