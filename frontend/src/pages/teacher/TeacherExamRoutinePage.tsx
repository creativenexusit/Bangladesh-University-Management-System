import React, { useMemo } from 'react';
import { TeacherLayout } from './TeacherLayout';
import { TeacherExamRoutine } from '../examination/general/TeacherExamRoutine';
import { useGetExamRoutinesQuery, ExamRoutineSlotItem } from '../../features/examination/examRoutineApi';
import excelExamData from '../../features/admin/excelExamData.json';
import { Clock } from 'lucide-react';

export const TeacherExamRoutinePage: React.FC = () => {
  const { data: apiData } = useGetExamRoutinesQuery();
  const allExams: ExamRoutineSlotItem[] = useMemo(() => {
    if (apiData?.exams && apiData.exams.length > 0) {
      return apiData.exams;
    }
    return excelExamData as unknown as ExamRoutineSlotItem[];
  }, [apiData]);

  return (
    <TeacherLayout>
      <div className="space-y-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#990000] tracking-tight flex items-center gap-2">
            <Clock className="w-6 h-6 text-[#990000]" />
            <span>My Exam Routine & Invigilation Duties</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Official Midterm & Final Examination schedule, room allocations, and invigilation duty timetable.
          </p>
          <div className="h-0.5 w-12 bg-[#990000] mt-2" />
        </div>

        <div className="bg-white border border-slate-200 rounded p-3 sm:p-4 shadow-2xs">
          <TeacherExamRoutine exams={allExams} />
        </div>
      </div>
    </TeacherLayout>
  );
};

export default TeacherExamRoutinePage;
