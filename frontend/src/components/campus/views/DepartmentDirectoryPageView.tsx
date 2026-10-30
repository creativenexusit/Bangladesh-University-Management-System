import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
} from 'lucide-react';
import { BU_DEPARTMENTS_DATA } from '../data/departmentHubData';

interface DepartmentDirectoryPageViewProps {
  role?: string;
  onBack?: () => void;
}

export const DepartmentDirectoryPageView: React.FC<DepartmentDirectoryPageViewProps> = ({
  onBack,
}) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // const categories = [
  //   { id: 'all', label: 'All' },
  //   { id: 'engineering', label: 'Engineering' },
  //   { id: 'business', label: 'Business' },
  //   { id: 'arts_law', label: 'Arts & Law' },
  //   { id: 'health_science', label: 'Science' },
  // ];

  const filteredDepartments = useMemo(() => {
    return BU_DEPARTMENTS_DATA.filter((dept) => {
      const matchesCategory =
        selectedCategory === 'all' || dept.facultyCategory === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        dept.name.toLowerCase().includes(q) ||
        dept.code.toLowerCase().includes(q) ||
        dept.fullName.toLowerCase().includes(q) ||
        dept.headName.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const handleOpenDepartment = (deptId: string) => {
    navigate(`/department/${deptId.toLowerCase()}`);
  };

  const handleBack = onBack || (() => navigate('/'));

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans select-none pb-24">
      {/* 1. CLEAN TOP HEADER */}
      <div className="sticky top-0 sm:top-16 z-30 bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                Programs & Faculty
              </h1>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
            {filteredDepartments.length} Programs
          </span>
        </div>

        {/* Search & Category Filter */}
        <div className="max-w-4xl mx-auto px-4 pb-3 space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search department or head of department..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000] transition-colors"
            />
          </div>

          {/* <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${selectedCategory === cat.id
                  ? 'bg-[#990000] text-white'
                  : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
                  }`}
              >
                {cat.label}
              </button>
            ))}
          </div> */}
        </div>
      </div>

      {/* 2. SIMPLE, PROFESSIONAL DEPARTMENT CARDS */}
      <div className="w-full max-w-4xl mx-auto px-4 py-4 flex-1">
        {filteredDepartments.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-slate-200 text-xs text-slate-400 space-y-2">
            <Search className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="font-semibold text-slate-600">No departments match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filteredDepartments.map((dept) => (
              <div
                key={dept.id}
                onClick={() => handleOpenDepartment(dept.id)}
                className="group bg-white rounded-xl p-4 sm:p-5 border border-slate-200 hover:border-[#990000] hover:shadow-sm transition-all duration-200 cursor-pointer flex items-center justify-center text-center min-h-[72px] sm:min-h-[80px]"
              >
                <span className="text-base sm:text-lg font-bold text-slate-800 group-hover:text-[#990000] group-hover:scale-105 transition-all tracking-wide">
                  {dept.code || dept.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DepartmentDirectoryPageView;
