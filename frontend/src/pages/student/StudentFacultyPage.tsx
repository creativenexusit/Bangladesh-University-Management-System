import React from 'react';
import { TeachersManagementView } from '../central-admin/components/TeachersManagementView';
import { useAppSelector } from '../../app/hooks';
import { cleanDeptSlug } from './studentUrlHelper';

export const StudentFacultyPage: React.FC = () => {
  const { user, profile } = useAppSelector((state) => state.auth);

  const deptCode = cleanDeptSlug(
    profile?.departmentId?.shortCode ||
    profile?.deptCode ||
    user?.departmentCode ||
    (typeof user?.departmentId === 'string' ? user.departmentId : '') ||
    'CSE'
  ).toUpperCase();

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded p-3 sm:p-4 shadow-2xs">
        <TeachersManagementView
          initialDeptFilter={deptCode}
          isDeptView={true}
          deptShortName={deptCode}
        />
      </div>
    </div>
  );
};

export default StudentFacultyPage;
