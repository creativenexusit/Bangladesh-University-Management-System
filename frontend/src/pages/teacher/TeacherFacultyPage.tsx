import React from 'react';
import { TeacherLayout } from './TeacherLayout';
import { TeachersManagementView } from '../central-admin/components/TeachersManagementView';
import { useAppSelector } from '../../app/hooks';
import { Users } from 'lucide-react';

export const TeacherFacultyPage: React.FC = () => {
  const { user, profile } = useAppSelector(state => state.auth);
  const deptCode = (
    profile?.departmentId?.shortCode ||
    profile?.deptCode ||
    user?.departmentCode ||
    'CSE'
  ).toUpperCase().trim();

  return (
    <TeacherLayout>
      <div className="space-y-4">
        {/* <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#990000] tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#990000]" />
            <span>Faculty Members ({deptCode} Department)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Directory of departmental faculty members, academic designations, official contacts, and office rooms.
          </p>
          <div className="h-0.5 w-12 bg-[#990000] mt-2" />
        </div> */}

        <div className="bg-white border border-slate-200 rounded p-3 sm:p-4 shadow-2xs">
          <TeachersManagementView
            initialDeptFilter={deptCode}
            isDeptView={true}
            deptShortName={deptCode}
          />
        </div>
      </div>
    </TeacherLayout>
  );
};

export default TeacherFacultyPage;
