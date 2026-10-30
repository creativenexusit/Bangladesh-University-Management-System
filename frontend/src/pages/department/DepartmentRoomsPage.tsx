import React from 'react';
import { useParams } from 'react-router-dom';
import { RoomsManagementView } from '../central-admin/components/RoomsManagementView';
import { DepartmentSwitcher, DEPARTMENTS_DATA } from './components/DepartmentSwitcher';

export const DepartmentRoomsPage: React.FC = () => {
  const { deptmentshort, deptCode } = useParams<{ deptmentshort?: string; deptCode?: string }>();
  const normalizedDeptCode = (deptmentshort || deptCode || 'cse').toLowerCase();
  const currentDept = DEPARTMENTS_DATA[normalizedDeptCode] || DEPARTMENTS_DATA.cse;

  return (
    <div className="space-y-4">
      <DepartmentSwitcher
        currentDeptCode={currentDept.code}
        activeSubTab="rooms"
      />
      <RoomsManagementView
        initialDeptFilter={currentDept.shortName}
        isDeptView={true}
        deptShortName={currentDept.shortName}
      />
    </div>
  );
};

export default DepartmentRoomsPage;
