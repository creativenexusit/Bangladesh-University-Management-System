import React, { useState, useMemo } from 'react';
import { ArrowLeft, Search, X, ChevronRight } from 'lucide-react';
import {
  useGetDepartmentsQuery,
  useGetAllBatchesQuery,
} from '../../../../features/infrastructure/infrastructureApi';
import { CAMPUS_DEPARTMENTS, makeSections } from '../../data/routineDirectoryData';

export interface BatchSectionItem {
  batchNumber: number;
  batchName: string;
  batchCode: string;
  section: string;
  label: string;
  shift: string;
}

interface BatchSectionListViewProps {
  deptCode: string;
  onSelectBatchSection: (batchNumber: number, section: string) => void;
  onBack: () => void;
}

export const BatchSectionListView: React.FC<BatchSectionListViewProps> = ({
  deptCode,
  onSelectBatchSection,
  onBack,
}) => {
  const [search, setSearch] = useState('');

  const { data: dbDeptsData } = useGetDepartmentsQuery();
  const { data: dbBatchesData, isLoading } = useGetAllBatchesQuery();

  // Find active department mongoId or code
  const activeDept = useMemo(() => {
    const clean = deptCode.trim().toLowerCase();
    const staticDept = CAMPUS_DEPARTMENTS.find(
      (d) => d.id.toLowerCase() === clean || d.code.toLowerCase() === clean
    );
    const dbDept = dbDeptsData?.departments?.find(
      (d) =>
        (d.shortCode || '').toLowerCase() === clean ||
        (d.code || '').toLowerCase() === clean ||
        (d.name || '').toLowerCase() === clean
    );

    return {
      code: (dbDept?.shortCode || staticDept?.code || deptCode).toUpperCase(),
      mongoId: dbDept?._id,
    };
  }, [deptCode, dbDeptsData]);

  // Extract unique batch and section pairs for this department
  const items = useMemo<BatchSectionItem[]>(() => {
    const result: BatchSectionItem[] = [];

    // Filter DB batches strictly by department
    const deptBatches = (dbBatchesData?.batches || []).filter((b: any) => {
      const dId = typeof b.departmentId === 'string'
        ? b.departmentId
        : (b.departmentId?._id || b.departmentId?.toString());
      return activeDept.mongoId && dId === activeDept.mongoId;
    });

    if (deptBatches.length > 0) {
      const map = new Map<string, {
        batchNumber: number;
        batchName: string;
        batchCode: string;
        sections: Set<string>;
      }>();

      deptBatches.forEach((b: any) => {
        const bCode = (b.batchCode || '').trim();
        const bNum = parseInt(bCode.replace(/\D/g, '') || '0', 10);
        const bName = b.batchName || `Batch ${bCode}`;
        const key = bCode || bName;

        if (!map.has(key)) {
          map.set(key, {
            batchNumber: bNum,
            batchName: bName,
            batchCode: bCode,
            sections: new Set<string>(),
          });
        }

        const entry = map.get(key)!;
        const rawSecs = Array.isArray(b.sections) && b.sections.length > 0 ? b.sections : ['A'];
        rawSecs.forEach((s: string) => {
          if (s && typeof s === 'string') {
            entry.sections.add(s.trim().toUpperCase());
          }
        });
      });

      map.forEach((entry) => {
        const sortedSecs = Array.from(entry.sections).sort();
        sortedSecs.forEach((sec) => {
          result.push({
            batchNumber: entry.batchNumber,
            batchName: entry.batchName,
            batchCode: entry.batchCode,
            section: sec,
            label: `Batch ${entry.batchNumber} - Section ${sec}`,
            shift: 'Day Shift',
          });
        });
      });
    } else {
      // Fallback batches for this department if DB has no batch configured yet
      const staticBatches = [68, 67, 66, 65, 64, 63, 62, 61, 60];
      staticBatches.forEach((bNum) => {
        const sections = makeSections(activeDept.code, bNum);
        sections.forEach((s) => {
          result.push({
            batchNumber: bNum,
            batchName: `Batch ${bNum}`,
            batchCode: `${bNum}`,
            section: s.id,
            label: `Batch ${bNum} - Section ${s.id}`,
            shift: 'Day Shift',
          });
        });
      });
    }

    // Sort descending by batch number, then by section
    result.sort((a, b) => {
      if (b.batchNumber !== a.batchNumber) return b.batchNumber - a.batchNumber;
      return a.section.localeCompare(b.section);
    });

    return result;
  }, [activeDept, dbBatchesData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.batchCode.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q) ||
        item.batchName.toLowerCase().includes(q)
    );
  }, [items, search]);

  return (
    <div className="space-y-4">
      {/* Header: Left side Back + Department code, Right side Batch & Section */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors shadow-2xs cursor-pointer shrink-0"
            title="Back to Departments"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4 text-slate-700" />
          </button>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-mono">
            {activeDept.code}
          </h1>
        </div>

        <span className="text-sm sm:text-base font-bold text-slate-700">
          Batch & Section
        </span>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search batch or section (e.g. 68, Batch 68, Section A)..."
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

      {/* Batch & Section Cards Grid */}
      {isLoading ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-xs font-semibold text-slate-500">
          Loading batches...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-10 border border-slate-200 text-center space-y-2">
          <Search className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-xs font-bold text-slate-700">No batch or section found</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filtered.map((item, idx) => (
            <button
              key={`${item.batchCode}-${item.section}-${idx}`}
              onClick={() => onSelectBatchSection(item.batchNumber, item.section)}
              className="group bg-white rounded-xl p-3.5 border border-slate-200 hover:border-[#990000] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center font-mono font-bold text-xs bg-red-50 text-[#990000] border border-red-100 group-hover:bg-[#990000] group-hover:text-white transition-colors shrink-0">
                  {item.batchNumber}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 group-hover:text-[#990000] transition-colors leading-tight">
                    Batch {item.batchNumber}
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-500 font-mono">
                    Section {item.section}
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#990000] group-hover:translate-x-0.5 transition-all" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default BatchSectionListView;
