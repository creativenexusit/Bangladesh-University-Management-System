import React from 'react';
import { TeacherRoutineView } from '../../components/campus/views/TeacherRoutineView';
import { TeacherLayout } from './TeacherLayout';

export const TeacherRoutinePage: React.FC = () => {
  return (
    <TeacherLayout>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-[#990000] tracking-tight">
            Teaching Routine & Timetable
          </h1>
          <div className="h-0.5 w-12 bg-[#990000] mt-1" />
        </div>

        <div className="bg-white border border-slate-200 rounded p-4">
          <TeacherRoutineView role="teacher" />
        </div>
      </div>
    </TeacherLayout>
  );
};

export default TeacherRoutinePage;
