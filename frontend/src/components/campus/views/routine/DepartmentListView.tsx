import React, { useState, useMemo } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { useGetDepartmentsQuery } from '../../../../features/infrastructure/infrastructureApi';
import { CAMPUS_DEPARTMENTS } from '../../data/routineDirectoryData';

export interface DepartmentItem {
  id: string;
  code: string;
  name: string;
  mongoId?: string;
}

interface DepartmentListViewProps {
  onSelectDepartment: (deptCode: string) => void;
  onBack: () => void;
}

export const DepartmentListView: React.FC<DepartmentListViewProps> = ({
  onSelectDepartment,
  onBack,
}) => {
  const [search, setSearch] = useState('');
  const { data: dbDeptsData, isLoading } = useGetDepartmentsQuery();

  // Combine DB departments with static list
  const departments = useMemo<DepartmentItem[]>(() => {
    const list: DepartmentItem[] = [];
    const seen = new Set<string>();

    if (dbDeptsData?.departments && Array.isArray(dbDeptsData.departments)) {
      dbDeptsData.departments.forEach((d) => {
        const code = (d.shortCode || d.name || '').toUpperCase().trim();
        const id = code.toLowerCase();
        if (code && !seen.has(code)) {
          seen.add(code);
          list.push({ id, code, name: d.name || code, mongoId: d._id });
        }
      });
    }

    CAMPUS_DEPARTMENTS.forEach((d) => {
      const code = (d.code || d.name || '').toUpperCase().trim();
      const id = (d.id || code).toLowerCase();
      if (code && !seen.has(code)) {
        seen.add(code);
        list.push({ id, code, name: d.name || code });
      }
    });

    return list;
  }, [dbDeptsData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        d.code.toLowerCase().includes(q) ||
        d.name.toLowerCase().includes(q) ||
        d.id.includes(q)
    );
  }, [departments, search]);

  return (
    <div className="space-y-4">
      {/* Header: Left side Back, Right side Department */}
      <div className="flex items-center justify-between gap-3">
        <div
          onClick={onBack}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-white group-hover:bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors shadow-2xs cursor-pointer shrink-0"
            title="Back to Home"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4 text-slate-700" />
          </button>
          <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">
            Back
          </span>
        </div>

        <h1 className="text-lg sm:text-xl font-semibold text-slate-700 tracking-tight">
          Department
        </h1>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search department (e.g. CSE, EEE, BBA)..."
          className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#990000]/20 focus:border-[#990000] shadow-2xs transition-all"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Department Cards Grid - Just the clean short name, nothing extra */}
      {isLoading ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-xs font-semibold text-slate-500">
          Loading departments...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-10 border border-slate-200 text-center space-y-2">
          <Search className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-xs font-bold text-slate-700">No department found</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {filtered.map((dept) => (
            <button
              key={dept.id}
              onClick={() => onSelectDepartment(dept.code)}
              className="group bg-white rounded-xl p-6 border border-slate-200 hover:border-[#990000] hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 cursor-pointer flex items-center justify-center min-h-[90px] sm:min-h-[105px] text-center"
            >
              <span className="text-2xl sm:text-3xl font-black text-slate-800 group-hover:text-[#990000] font-mono tracking-wider transition-colors">
                {dept.code}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default DepartmentListView;
