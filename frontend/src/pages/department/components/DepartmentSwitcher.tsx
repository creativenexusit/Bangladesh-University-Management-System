import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../../app/hooks';
import { useGetDepartmentsQuery, Department } from '../../../features/infrastructure/infrastructureApi';

export interface DepartmentInfo {
  code: string;
  name: string;
  shortName: string;
  headName?: string;
  headDesignation?: string;
  batches?: number;
  facultyCount?: number;
  location?: string;
}

export const DEPARTMENTS_DATA: Record<string, DepartmentInfo> = {
  cse: {
    code: 'cse',
    name: 'Department of Computer Science & Engineering',
    shortName: 'CSE',
  },
  bba: {
    code: 'bba',
    name: 'Department of Business Administration',
    shortName: 'BBA',
  },
  eee: {
    code: 'eee',
    name: 'Department of Electrical & Electronic Engineering',
    shortName: 'EEE',
  },
  arch: {
    code: 'arch',
    name: 'Department of Architecture',
    shortName: 'ARCH',
  },
  pharm: {
    code: 'pharm',
    name: 'Department of Pharmacy',
    shortName: 'PHARM',
  },
  law: {
    code: 'law',
    name: 'Department of Law',
    shortName: 'LAW',
  },
  eng: {
    code: 'eng',
    name: 'Department of English',
    shortName: 'ENG',
  },
  eco: {
    code: 'eco',
    name: 'Department of Economics',
    shortName: 'ECO',
  },
  math: {
    code: 'math',
    name: 'Department of Mathematics',
    shortName: 'MATH',
  },
  soc: {
    code: 'soc',
    name: 'Department of Sociology',
    shortName: 'SOC',
  },
};

interface DepartmentSwitcherProps {
  currentDeptCode: string;
  activeSubTab?: string;
}

export const DepartmentSwitcher: React.FC<DepartmentSwitcherProps> = ({
  currentDeptCode,
  activeSubTab = 'home',
}) => {
  const navigate = useNavigate();
  const { user } = useAppSelector(state => state.auth);
  const isAdmin =
    user?.role === 'CENTRAL_ADMIN' ||
    (user?.role as string) === 'ADMIN' ||
    (user?.role as string) === 'SUPER_ADMIN';

  // Only Admin can view or switch departments across department views
  if (!isAdmin) {
    return null;
  }

  const { data: deptsData } = useGetDepartmentsQuery();

  const liveDepartments: { code: string; shortName: string; name: string }[] = React.useMemo(() => {
    const list: Department[] =
      deptsData?.departments ||
      (deptsData as any)?.data ||
      (Array.isArray(deptsData) ? (deptsData as Department[]) : []);

    if (list && list.length > 0) {
      return list.map(d => ({
        code: (d.shortCode || d.code || 'cse').toLowerCase().trim(),
        shortName: (d.shortCode || d.code || 'CSE').toUpperCase().trim(),
        name: d.name,
      }));
    }

    return Object.values(DEPARTMENTS_DATA);
  }, [deptsData]);

  const handleSelectDept = (code: string) => {
    if (activeSubTab && activeSubTab !== 'home') {
      navigate(`/deptment/${code}/${activeSubTab}`);
    } else {
      navigate(`/deptment/${code}`);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-3 flex-wrap shadow-2xs">
      <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-[#8E040D]" />
        <span>Select Department:</span>
      </div>
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
        {liveDepartments.map(dept => {
          const isSelected =
            dept.code.toLowerCase() === currentDeptCode.toLowerCase() ||
            dept.shortName.toUpperCase() === currentDeptCode.toUpperCase();
          return (
            <button
              key={dept.code}
              onClick={() => handleSelectDept(dept.code)}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#8E040D] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
              }`}
              title={dept.name}
            >
              {dept.shortName}
            </button>
          );
        })}
      </div>
    </div>
  );
};
