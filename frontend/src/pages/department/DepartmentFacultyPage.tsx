import React from 'react';
import { useParams } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import { TeachersManagementView } from '../central-admin/components/TeachersManagementView';
import { DepartmentSwitcher, DEPARTMENTS_DATA } from './components/DepartmentSwitcher';

export const DepartmentFacultyPage: React.FC = () => {
  const { deptmentshort, deptCode } = useParams<{ deptmentshort?: string; deptCode?: string }>();
  const { user } = useAppSelector(state => state.auth);
  const isCentralAdmin = user?.role === 'CENTRAL_ADMIN';

  const rawCode = (deptmentshort || deptCode || 'cse').trim();
  const deptUpper = rawCode.toUpperCase();
  const currentDept = DEPARTMENTS_DATA[rawCode.toLowerCase()] || {
    code: rawCode.toLowerCase(),
    shortName: deptUpper,
    name: `${deptUpper} Department`,
  };

  return (
    <div className="space-y-4">
      {isCentralAdmin && (
        <DepartmentSwitcher
          currentDeptCode={currentDept.code}
          activeSubTab="faculty"
        />
      )}
      <TeachersManagementView
        initialDeptFilter={deptUpper}
        isDeptView={true}
        deptShortName={deptUpper}
      />
    </div>
  );
};

export default DepartmentFacultyPage;
