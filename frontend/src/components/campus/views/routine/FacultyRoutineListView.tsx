import React, { useState, useMemo } from 'react';
import { Search, X, ChevronRight, ChevronDown, Phone } from 'lucide-react';
import { useGetTeachersQuery } from '../../../../features/identity/identityApi';
import { useGetDepartmentsQuery } from '../../../../features/infrastructure/infrastructureApi';
import { getAdminTeachers } from '../../../../features/admin/adminEntityStore';
import { CAMPUS_DEPARTMENTS } from '../../data/routineDirectoryData';

export interface FacultyListItem {
  id: string;
  name: string;
  initials: string;
  designation: string;
  department: string;
  deptCode: string;
  roomNumber: string;
  email?: string;
  phone?: string;
}

interface FacultyRoutineListViewProps {
  onSelectFaculty: (faculty: FacultyListItem) => void;
}

export const FacultyRoutineListView: React.FC<FacultyRoutineListViewProps> = ({
  onSelectFaculty,
}) => {
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');

  const { data: dbTeachersData, isLoading: isDbLoading } = useGetTeachersQuery();
  const { data: dbDeptsData } = useGetDepartmentsQuery();

  // Combine DB teachers with Admin Store teachers
  const facultyList = useMemo<FacultyListItem[]>(() => {
    const list: FacultyListItem[] = [];
    const seenNames = new Set<string>();

    const extractInitials = (name: string, explicitInitials?: string, facultyCode?: string) => {
      if (explicitInitials && explicitInitials.trim()) {
        return explicitInitials.trim().toUpperCase();
      }
      if (facultyCode && facultyCode.includes('-')) {
        const parts = facultyCode.split('-');
        const lastPart = parts[parts.length - 1];
        if (lastPart && lastPart.length <= 4) {
          return lastPart.toUpperCase();
        }
      }
      const words = (name || '').replace(/^(dr\.|mr\.|mrs\.|ms\.|prof\.|engr\.)\s+/i, '').split(/\s+/);
      const inits = words.map((w) => w[0]).join('').slice(0, 3).toUpperCase();
      return inits || 'FAC';
    };

    // 1. Database teachers
    if (dbTeachersData?.teachers && Array.isArray(dbTeachersData.teachers)) {
      dbTeachersData.teachers.forEach((t: any) => {
        const name = (t.name || t.userId?.name || '').trim();
        if (!name) return;
        const normKey = name.toLowerCase();
        if (seenNames.has(normKey)) return;
        seenNames.add(normKey);

        const deptCode = (t.departmentId?.shortCode || t.departmentId?.code || 'CSE').toUpperCase();
        const deptName = t.departmentId?.name || `${deptCode} Department`;
        const initials = extractInitials(name, t.initials, t.facultyCode);
        const designation = t.designation || 'Faculty Member';
        const roomNumber = t.roomNumber || t.officeRoom || 'Room TBA';
        const email = t.officialEmail || t.userId?.email || '';
        const phone = t.phone || t.userId?.phone || '';

        list.push({
          id: t._id || t.id || `db_${name}`,
          name,
          initials,
          designation,
          department: deptName,
          deptCode,
          roomNumber,
          email,
          phone,
        });
      });
    }

    // 2. Admin Store teachers (fallback / supplement)
    const adminTeachers = getAdminTeachers();
    if (Array.isArray(adminTeachers)) {
      adminTeachers.forEach((t: any) => {
        const name = (t.name || '').trim();
        if (!name) return;
        const normKey = name.toLowerCase();
        if (seenNames.has(normKey)) return;
        seenNames.add(normKey);

        const deptCode = (t.deptCode || 'CSE').toUpperCase();
        const deptName = t.department || `${deptCode} Department`;
        const initials = extractInitials(name, t.initials, t.facultyCode);
        const designation = t.designation || 'Faculty Member';
        const roomNumber = t.officeRoom || t.roomNumber || 'Room TBA';
        const email = t.email || '';
        const phone = t.phone || '';

        list.push({
          id: t.id || `admin_${name}`,
          name,
          initials,
          designation,
          department: deptName,
          deptCode,
          roomNumber,
          email,
          phone,
        });
      });
    }

    // Sort alphabetically by teacher name
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }, [dbTeachersData]);

  // All department codes for dropdown
  const allDeptCodes = useMemo(() => {
    const set = new Set<string>();

    facultyList.forEach((f) => {
      if (f.deptCode) set.add(f.deptCode);
    });

    if (dbDeptsData?.departments && Array.isArray(dbDeptsData.departments)) {
      dbDeptsData.departments.forEach((d) => {
        const code = (d.shortCode || d.name || '').toUpperCase().trim();
        if (code) set.add(code);
      });
    }

    CAMPUS_DEPARTMENTS.forEach((d) => {
      const code = (d.code || d.name || '').toUpperCase().trim();
      if (code) set.add(code);
    });

    return Array.from(set).sort();
  }, [facultyList, dbDeptsData]);

  // Filtered teachers by search and selected department
  const filteredFaculty = useMemo(() => {
    const q = search.trim().toLowerCase();
    return facultyList.filter((f) => {
      // Dept filter
      if (selectedDept !== 'ALL' && f.deptCode !== selectedDept) {
        return false;
      }
      // Search filter
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.initials.toLowerCase().includes(q) ||
        f.designation.toLowerCase().includes(q) ||
        f.deptCode.toLowerCase().includes(q) ||
        (f.phone && f.phone.toLowerCase().includes(q))
      );
    });
  }, [facultyList, search, selectedDept]);

  return (
    <div className="space-y-3">
      {/* Sticky Search Bar (Large) + Dept Dropdown (Short) */}
      <div className="sticky top-0 z-30 bg-[#f8fafc]/95 backdrop-blur-md py-2.5 border-b border-slate-200/80 flex items-center gap-2 sm:gap-2.5">
        {/* Search Input Bar (Large) */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search faculty by name, code or phone..."
            className="w-full pl-10 pr-9 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#990000]/20 focus:border-[#990000] shadow-2xs transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Dept Dropdown (Short) */}
        <div className="relative shrink-0 w-28 sm:w-36">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#990000]/20 focus:border-[#990000] shadow-2xs transition-all cursor-pointer"
          >
            <option value="ALL">All Dept</option>
            {allDeptCodes.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Faculty Cards Grid with compact gap */}
      {isDbLoading && facultyList.length === 0 ? (
        <div className="bg-white rounded-xl p-6 border border-slate-200 text-center text-xs font-semibold text-slate-500">
          Loading faculty list...
        </div>
      ) : filteredFaculty.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-2">
          <Search className="w-7 h-7 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No faculty member found</p>
          <p className="text-xs text-slate-400">
            {search ? `No teacher matching "${search}"` : 'No faculty records available for this department'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5">
          {filteredFaculty.map((teacher) => (
            <div
              key={teacher.id}
              onClick={() => onSelectFaculty(teacher)}
              className="group bg-white rounded-xl p-2.5 sm:p-3 border border-slate-200 hover:border-[#990000] hover:shadow-sm hover:-translate-y-0.5 transition-all duration-150 cursor-pointer flex items-center justify-between gap-2.5"
              title="Click to view class routine"
            >
              {/* Left: Avatar + Details */}
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {/* Initials Avatar Badge */}
                <div className="w-9 h-9 rounded-xl bg-red-50 text-[#990000] border border-red-100 flex items-center justify-center font-bold font-mono text-xs shrink-0 group-hover:bg-[#990000] group-hover:text-white transition-colors">
                  {teacher.initials}
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  {/* Teacher Name */}
                  <h3 className="text-xs sm:text-[13px] font-bold text-slate-900 group-hover:text-[#990000] transition-colors truncate">
                    {teacher.name}
                  </h3>

                  {/* Designation */}
                  <p className="text-[10.5px] text-slate-500 truncate mt-0.5">
                    {teacher.designation}
                  </p>

                  {/* Meta row: Dept Code + Phone Number */}
                  <div className="flex items-center gap-1.5 mt-1 font-mono text-[10px]">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-bold shrink-0">
                      {teacher.deptCode}
                    </span>

                    {teacher.phone ? (
                      <a
                        href={`tel:${teacher.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        title={`Call ${teacher.phone}`}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 transition-colors truncate max-w-[130px]"
                      >
                        <Phone className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                        <span className="truncate">{teacher.phone}</span>
                      </a>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded bg-slate-50 text-slate-400 border border-slate-200">
                        N/A
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Chevron Arrow (View Routine) */}
              <div
                className="w-7 h-7 rounded-lg bg-slate-50 group-hover:bg-red-50 text-slate-400 group-hover:text-[#990000] flex items-center justify-center shrink-0 transition-colors"
                title="View Routine"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FacultyRoutineListView;
