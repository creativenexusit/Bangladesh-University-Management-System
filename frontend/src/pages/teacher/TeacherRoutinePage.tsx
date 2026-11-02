import React from 'react';
import { MyClassRoutineTeacher } from '../../components/campus/views/routine/MyClassRoutineTeacher';
import { TeacherLayout } from './TeacherLayout';

export const TeacherRoutinePage: React.FC = () => {
  return (
    <TeacherLayout>
      <div className="w-full max-w-4xl mx-auto py-2">
        <MyClassRoutineTeacher />
      </div>
    </TeacherLayout>
  );
};

export default TeacherRoutinePage;
