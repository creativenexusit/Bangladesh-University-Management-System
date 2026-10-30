import React from 'react';
import { useNavigate } from 'react-router-dom';

interface DepartmentItem {
  code: string;
  name: string;
  head: string;
  students: number;
  batches: number;
  faculty: number;
  status: string;
}

interface DepartmentBreakdownTableProps {
  onManageAll?: () => void;
}

export const DepartmentBreakdownTable: React.FC<DepartmentBreakdownTableProps> = ({ onManageAll }) => {
  const navigate = useNavigate();

  const departments: DepartmentItem[] = [
    {
      code: 'CSE',
      name: 'Computer Science & Engineering',
      head: 'Dr. Mahmudul Hasan',
      students: 450,
      batches: 8,
      faculty: 24,
      status: 'Active',
    },
    {
      code: 'EEE',
      name: 'Electrical & Electronic Engineering',
      head: 'Dr. Ashikur Rahman',
      students: 380,
      batches: 6,
      faculty: 18,
      status: 'Active',
    },
    {
      code: 'BBA',
      name: 'Business Administration',
      head: 'Dr. Farhana Sultana',
      students: 310,
      batches: 10,
      faculty: 20,
      status: 'Active',
    },
    {
      code: 'TEXTILE',
      name: 'Textile Engineering',
      head: 'Prof. Kabir Hossain',
      students: 220,
      batches: 4,
      faculty: 12,
      status: 'Active',
    },
    {
      code: 'CIVIL',
      name: 'Civil Engineering',
      head: 'Dr. M. A. Rashid',
      students: 290,
      batches: 5,
      faculty: 15,
      status: 'Active',
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-900">Academic Departments</h3>
        {onManageAll && (
          <button
            onClick={onManageAll}
            className="text-xs text-[#990000] font-bold hover:underline"
          >
            Manage All &rarr;
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-700 font-bold uppercase text-[11px] bg-slate-100">
              <th className="py-2.5 px-3">Dept</th>
              <th className="py-2.5 px-3">Head / Coordinator</th>
              <th className="py-2.5 px-3">Students</th>
              <th className="py-2.5 px-3">Batches</th>
              <th className="py-2.5 px-3">Faculty</th>
              <th className="py-2.5 px-3">Quick Link</th>
              <th className="py-2.5 px-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {departments.map(dept => (
              <tr key={dept.code} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-2.5 px-3">
                  <span className="font-bold text-slate-900">{dept.code}</span>
                  <div className="text-[11px] text-slate-500">{dept.name}</div>
                </td>
                <td className="py-2.5 px-3 text-slate-700 font-medium">{dept.head}</td>
                <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{dept.students}</td>
                <td className="py-2.5 px-3 font-mono text-slate-600">{dept.batches}</td>
                <td className="py-2.5 px-3 font-mono text-slate-600">{dept.faculty}</td>
                <td className="py-2.5 px-3">
                  <button
                    onClick={() => navigate(`/deptment/${dept.code.toLowerCase()}`)}
                    className="text-[11px] font-bold text-[#990000] hover:underline"
                  >
                    View Portal &rarr;
                  </button>
                </td>
                <td className="py-2.5 px-3 text-right">
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {dept.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
