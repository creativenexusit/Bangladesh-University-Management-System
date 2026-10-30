import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import { DepartmentSwitcher } from '../department/components/DepartmentSwitcher';
import {
  useGetDepartmentsQuery,
  useGetAllBatchesQuery,
  useCreateBatchMutation,
  useUpdateBatchMutation,
  useDeleteBatchMutation,
  Department,
  Batch,
  BatchStatus,
} from '../../features/infrastructure/infrastructureApi';
import { useGetStudentsQuery } from '../../features/identity/identityApi';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  LayoutGrid,
  Table as TableIcon,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Users,
  GraduationCap,
  Layers,
  Calendar,
  Check,
  ExternalLink,
  ChevronRight,
  Filter,
  Building,
} from 'lucide-react';

export const SEMESTER_OPTIONS = [
  { value: 1, label: '1st Semester' },
  { value: 2, label: '2nd Semester' },
  { value: 3, label: '3rd Semester' },
  { value: 4, label: '4th Semester' },
  { value: 5, label: '5th Semester' },
  { value: 6, label: '6th Semester' },
  { value: 7, label: '7th Semester' },
  { value: 8, label: '8th Semester' },
  { value: 9, label: '9th Semester' },
  { value: 10, label: '10th Semester' },
  { value: 11, label: '11th Semester' },
  { value: 12, label: '12th Semester' },
];

export const AVAILABLE_SECTIONS = ['A', 'B', 'C', 'D'];

export const BATCH_STATUS_CONFIG: Record<
  BatchStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  ACTIVE: {
    label: 'Active',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  INACTIVE: {
    label: 'Inactive',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    dotClass: 'bg-slate-400',
  },
  GRADUATED: {
    label: 'Graduated',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotClass: 'bg-indigo-500',
  },
};

export const getSemesterLabel = (sem: number): string => {
  const ordinals = [
    '',
    '1st',
    '2nd',
    '3rd',
    '4th',
    '5th',
    '6th',
    '7th',
    '8th',
    '9th',
    '10th',
    '11th',
    '12th',
  ];
  return sem >= 1 && sem <= 12 ? `${ordinals[sem]} Semester` : `Semester ${sem}`;
};

export interface DisplayBatchItem extends Batch {
  displaySection: string;
  uniqueDisplayKey: string;
}

export const CentralAdminBatchesPage: React.FC = () => {
  const navigate = useNavigate();
  const { deptmentshort, deptCode } = useParams<{ deptmentshort?: string; deptCode?: string }>();
  const { user } = useAppSelector((state) => state.auth);
  const isCentralAdmin = user?.role === 'CENTRAL_ADMIN';

  // 1. Fetch live departments from MongoDB Atlas
  const {
    data: deptsData,
    isLoading: isDeptsLoading,
    refetch: refetchDepts,
  } = useGetDepartmentsQuery();

  const liveDepartments: Department[] = useMemo(() => {
    return (
      deptsData?.departments ||
      (deptsData as any)?.data ||
      (Array.isArray(deptsData) ? (deptsData as Department[]) : [])
    );
  }, [deptsData]);

  // Route-driven or filter-driven department state
  const routeDept = (deptmentshort || deptCode || '').toUpperCase().trim();
  const [selectedDept, setSelectedDept] = useState<string>(routeDept || 'ALL');

  useEffect(() => {
    if (routeDept) {
      setSelectedDept(routeDept);
    }
  }, [routeDept]);

  // 2. Fetch Batches from MongoDB Atlas (All or filtered by Department)
  const queryParams = useMemo(() => {
    if (selectedDept === 'ALL') return undefined;
    return { deptCode: selectedDept };
  }, [selectedDept]);

  const {
    data: batchesData,
    isLoading: isBatchesLoading,
    isFetching: isBatchesFetching,
    refetch: refetchBatches,
  } = useGetAllBatchesQuery(queryParams);

  const normalizedBatches = useMemo<DisplayBatchItem[]>(() => {
    const rawBatches: Batch[] = batchesData?.batches || [];
    const list: DisplayBatchItem[] = [];

    for (const b of rawBatches) {
      const secs =
        b.sections && b.sections.length > 0 ? b.sections : ['A'];
      for (const s of secs) {
        list.push({
          ...b,
          displaySection: s,
          uniqueDisplayKey: `${b._id}_${s}`,
        });
      }
    }

    // Sort by batchCode (numeric if possible), then by displaySection
    return list.sort((a, b) => {
      const numA = parseInt(a.batchCode.replace(/\D/g, ''), 10);
      const numB = parseInt(b.batchCode.replace(/\D/g, ''), 10);
      if (!isNaN(numA) && !isNaN(numB) && numA !== numB) {
        return numA - numB;
      }
      const codeCmp = a.batchCode.localeCompare(b.batchCode);
      if (codeCmp !== 0) return codeCmp;
      return a.displaySection.localeCompare(b.displaySection);
    });
  }, [batchesData]);

  const batches = normalizedBatches;

  // Mutations
  const [createBatchApi, { isLoading: isCreating }] = useCreateBatchMutation();
  const [updateBatchApi, { isLoading: isUpdating }] = useUpdateBatchMutation();
  const [deleteBatchApi, { isLoading: isDeleting }] = useDeleteBatchMutation();

  // Filters & Views
  const [searchQuery, setSearchQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sectionFilter, setSectionFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DisplayBatchItem | null>(null);
  const [deleteConfirmBatch, setDeleteConfirmBatch] = useState<DisplayBatchItem | null>(null);

  // Form State: Department from DB dropdown, Single Section (A/B/C/D), No Batch Title, Status: Active/Inactive/Graduated
  const [formDeptCode, setFormDeptCode] = useState<string>('ARCH');
  const [formBatchCode, setFormBatchCode] = useState('');
  const [formCurrentSemester, setFormCurrentSemester] = useState<number>(1);
  const [formSection, setFormSection] = useState<string>('A');
  const [formStatus, setFormStatus] = useState<BatchStatus>('ACTIVE');

  // Enrolled Students Drawer
  const [inspectBatch, setInspectBatch] = useState<DisplayBatchItem | null>(null);
  const [studentSearchQuery, setStudentSearchQuery] = useState('');

  const inspectBatchDeptCode = useMemo(() => {
    if (!inspectBatch) return '';
    if (typeof inspectBatch.departmentId === 'object' && inspectBatch.departmentId !== null) {
      return inspectBatch.departmentId.shortCode;
    }
    return '';
  }, [inspectBatch]);

  const {
    data: batchStudentsData,
    isLoading: isBatchStudentsLoading,
  } = useGetStudentsQuery(
    inspectBatch
      ? {
          deptCode: inspectBatchDeptCode,
          batch: inspectBatch.batchCode,
        }
      : undefined,
    { skip: !inspectBatch }
  );

  const enrolledStudents = useMemo(() => {
    return batchStudentsData?.students || [];
  }, [batchStudentsData]);

  const filteredEnrolledStudents = useMemo(() => {
    if (!inspectBatch) return [];
    const targetSection = inspectBatch.displaySection?.toUpperCase();

    return enrolledStudents.filter((s) => {
      const matchesSec =
        !targetSection || !s.currentSection || s.currentSection.toUpperCase() === targetSection;
      if (!matchesSec) return false;

      if (!studentSearchQuery.trim()) return true;
      const q = studentSearchQuery.toLowerCase();
      return (
        (s.userId?.name && s.userId.name.toLowerCase().includes(q)) ||
        (s.studentId && s.studentId.toLowerCase().includes(q)) ||
        (s.userId?.email && s.userId.email.toLowerCase().includes(q)) ||
        (s.currentSection && s.currentSection.toLowerCase().includes(q)) ||
        (s.phone && s.phone.includes(q)) ||
        (s.bloodGroup && s.bloodGroup.toLowerCase().includes(q))
      );
    });
  }, [enrolledStudents, studentSearchQuery, inspectBatch]);

  // Toast State
  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'warning';
    message: string;
  } | null>(null);

  const showToast = (type: 'success' | 'error' | 'warning', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setEditingItem(null);
    setFormDeptCode(selectedDept !== 'ALL' ? selectedDept : liveDepartments[0]?.shortCode || 'ARCH');
    setFormBatchCode('');
    setFormCurrentSemester(1);
    setFormSection('A');
    setFormStatus('ACTIVE');
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (item: DisplayBatchItem) => {
    setEditingItem(item);
    const dCode =
      typeof item.departmentId === 'object' && item.departmentId !== null
        ? item.departmentId.shortCode
        : selectedDept !== 'ALL'
        ? selectedDept
        : 'ARCH';
    setFormDeptCode(dCode);
    setFormBatchCode(item.batchCode);
    setFormCurrentSemester(item.currentSemester || 1);
    const existingSection =
      item.displaySection || (item.sections && item.sections.length > 0 ? item.sections[0] : 'A');
    setFormSection(existingSection);
    const itemStatus = (item.status || 'ACTIVE').toUpperCase();
    const resolvedStatus: BatchStatus =
      itemStatus === 'GRADUATED' ? 'GRADUATED' : itemStatus === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setFormStatus(resolvedStatus);
    setIsModalOpen(true);
  };

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanBatchCode = formBatchCode.trim().toUpperCase();
    if (!cleanBatchCode) {
      showToast('warning', 'Please enter a valid Batch Code / Number.');
      return;
    }

    const payload = {
      deptCode: formDeptCode,
      batchCode: cleanBatchCode,
      batchName: `Batch ${cleanBatchCode}`,
      currentSemester: Number(formCurrentSemester) || 1,
      sections: [formSection.toUpperCase()],
      status: formStatus,
    };

    try {
      if (editingItem) {
        const res = await updateBatchApi({ id: editingItem._id, ...payload }).unwrap();
        showToast('success', res.message || `Batch ${cleanBatchCode} updated successfully.`);
      } else {
        const res = await createBatchApi(payload).unwrap();
        showToast('success', res.message || `Batch ${cleanBatchCode} registered successfully.`);
      }
      setIsModalOpen(false);
      refetchBatches();
    } catch (err: any) {
      const errMsg =
        err?.data?.message || err?.message || 'Failed to save batch. Please try again.';
      showToast('error', errMsg);
    }
  };

  // Handle Delete Confirmation
  const handleDeleteConfirm = async () => {
    if (!deleteConfirmBatch) return;

    try {
      const res = await deleteBatchApi(deleteConfirmBatch._id).unwrap();
      showToast('success', res.message || `Batch ${deleteConfirmBatch.batchCode} deleted.`);
      setDeleteConfirmBatch(null);
      refetchBatches();
    } catch (err: any) {
      const errMsg =
        err?.data?.message || err?.message || 'Failed to delete batch.';
      showToast('error', errMsg);
      setDeleteConfirmBatch(null);
    }
  };

  // Filtered Batches
  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        b.batchCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.batchName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.displaySection.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSemester =
        semesterFilter === 'ALL' || String(b.currentSemester) === semesterFilter;

      const matchesStatus =
        statusFilter === 'ALL' || b.status.toUpperCase() === statusFilter.toUpperCase();

      const matchesSection =
        sectionFilter === 'ALL' || b.displaySection.toUpperCase() === sectionFilter.toUpperCase();

      return matchesSearch && matchesSemester && matchesStatus && matchesSection;
    });
  }, [batches, searchQuery, semesterFilter, statusFilter, sectionFilter]);

  return (
    <div className="space-y-5 pb-12">
      {/* ─── Bottom-Right In-App Toast Alert ────────────────────────────────── */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-start gap-3 px-4 py-3 rounded-xl shadow-2xl border transition-all max-w-md animate-in slide-in-from-bottom-5 ${
            toast.type === 'error'
              ? 'bg-red-50/95 border-red-300 text-red-900'
              : toast.type === 'warning'
              ? 'bg-amber-50/95 border-amber-300 text-amber-900'
              : 'bg-emerald-50/95 border-emerald-300 text-emerald-900'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          ) : toast.type === 'warning' ? (
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 text-xs">
            <span
              className={`font-bold block ${
                toast.type === 'error'
                  ? 'text-red-700'
                  : toast.type === 'warning'
                  ? 'text-amber-700'
                  : 'text-emerald-800'
              }`}
            >
              {toast.type === 'error' ? 'Notice Error' : toast.type === 'warning' ? 'Notice' : 'Success'}
            </span>
            <span className="text-slate-700 font-normal leading-relaxed text-[11px] mt-0.5 block">
              {toast.message}
            </span>
          </div>
          <button
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer shrink-0"
            title="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Department Switcher for Central Admin on Department Routes */}
      {routeDept && isCentralAdmin && (
        <DepartmentSwitcher
          currentDeptCode={routeDept.toLowerCase()}
          activeSubTab="batches"
        />
      )}

      {/* ─── Top Header ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg sm:text-xl font-bold text-[#8E040D] tracking-tight">
              {routeDept ? `${routeDept} Department Batches` : 'University Batches Management'}
            </h1>
            <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
              ({batches.length} total)
            </span>
          </div>
          <div className="h-0.5 w-12 bg-[#8E040D] mt-1" />
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Refresh Button */}
          <button
            onClick={() => {
              refetchBatches();
              refetchDepts();
            }}
            disabled={isBatchesFetching}
            className="p-2 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            title="Refresh Batches from MongoDB Atlas"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isBatchesFetching ? 'animate-spin text-[#8E040D]' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5 shadow-2xs">
            <button
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-[#8E040D] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Table View"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-[#8E040D] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
          </div>

          {/* Add Batch Button */}
          <button
            onClick={handleOpenCreateModal}
            className="flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all bg-[#8E040D] hover:bg-[#72030A] text-white shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Batch</span>
          </button>
        </div>
      </div>

      {/* ─── Search & Filters Bar (Department, Semester 1-12, Section, Status) ── */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          {/* Department Filter */}
          <div className="lg:col-span-3">
            {!routeDept ? (
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 font-bold focus:outline-none focus:ring-1 focus:ring-[#8E040D] bg-white cursor-pointer"
              >
                <option value="ALL">All Departments</option>
                {liveDepartments.map((d) => (
                  <option key={d._id} value={d.shortCode}>
                    {d.shortCode} - {d.name}
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800">
                <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{routeDept} Department</span>
              </div>
            )}
          </div>

          {/* Search Box */}
          <div className="lg:col-span-3 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search batch code (e.g. 18, 56)..."
              className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#8E040D] focus:border-[#8E040D] transition-colors"
            />
          </div>

          {/* Semester Filter (1st to 12th Semester without extra parentheses) */}
          <div className="lg:col-span-2">
            <select
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-[#8E040D] focus:border-[#8E040D] transition-colors bg-white cursor-pointer"
            >
              <option value="ALL">All Semesters</option>
              {SEMESTER_OPTIONS.map((sem) => (
                <option key={sem.value} value={String(sem.value)}>
                  {sem.label}
                </option>
              ))}
            </select>
          </div>

          {/* Section Filter (A, B, C, D) */}
          <div className="lg:col-span-2">
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-[#8E040D] focus:border-[#8E040D] transition-colors bg-white cursor-pointer"
            >
              <option value="ALL">All Sections</option>
              {AVAILABLE_SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter (Active, Inactive, Graduated) */}
          <div className="lg:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-[#8E040D] focus:border-[#8E040D] transition-colors bg-white cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="GRADUATED">Graduated</option>
            </select>
          </div>
        </div>
      </div>

      {/* ─── Main Batches Table / Cards ──────────────────────────────────────── */}
      {isBatchesLoading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-2xs">
          <RefreshCw className="w-6 h-6 text-[#8E040D] animate-spin mx-auto mb-2" />
          <div className="text-xs font-semibold text-slate-700">
            Loading batches from MongoDB Atlas...
          </div>
        </div>
      ) : filteredBatches.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-2xs">
          <Layers className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <div className="text-sm font-bold text-slate-800">
            No batches found
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {batches.length === 0
              ? 'Click "Add Batch" to register the first batch into the database.'
              : 'Try clearing the search query or filters.'}
          </div>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600 bg-slate-50/75 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Batch</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Current Semester</th>
                  <th className="py-3 px-4">Section</th>
                  <th className="py-3 px-4">Enrolled Students</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBatches.map((item) => {
                  const deptShort =
                    typeof item.departmentId === 'object' && item.departmentId !== null
                      ? item.departmentId.shortCode
                      : 'N/A';

                  const statusKey = (item.status || 'ACTIVE').toUpperCase() as BatchStatus;
                  const statusCfg =
                    BATCH_STATUS_CONFIG[statusKey] || BATCH_STATUS_CONFIG.ACTIVE;

                  return (
                    <tr key={item.uniqueDisplayKey} className="hover:bg-slate-50/80 transition-colors">
                      {/* Batch Code */}
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        <span className="bg-slate-100 text-slate-900 border border-slate-200 px-2.5 py-1 rounded-md text-xs">
                          Batch {item.batchCode}
                        </span>
                      </td>

                      {/* Dept in Short Form */}
                      <td className="py-3 px-4">
                        <span className="font-bold text-[#8E040D] bg-red-50 border border-red-100 px-2.5 py-1 rounded-md text-[11px] font-mono">
                          {deptShort}
                        </span>
                      </td>

                      {/* Current Semester */}
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-blue-800 border border-blue-200 text-xs font-bold">
                          <Calendar className="w-3 h-3 text-blue-600" />
                          <span>{getSemesterLabel(item.currentSemester)}</span>
                        </div>
                      </td>

                      {/* Section */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <span className="w-6 h-6 flex items-center justify-center bg-slate-100 border border-slate-300 text-slate-900 font-mono font-bold text-xs rounded-md shadow-2xs">
                            {item.displaySection || 'A'}
                          </span>
                        </div>
                      </td>

                      {/* Enrolled Students */}
                      <td className="py-3 px-4">
                        <button
                          onClick={() => {
                            setInspectBatch(item);
                            setStudentSearchQuery('');
                          }}
                          className="inline-flex items-center gap-1.5 font-mono font-bold text-slate-800 hover:text-[#8E040D] hover:underline cursor-pointer group"
                          title="Click to view enrolled students"
                        >
                          <Users className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#8E040D]" />
                          <span>{item.studentCount ?? 0}</span>
                          <span className="text-slate-400 font-sans text-[11px] font-normal">
                            students
                          </span>
                          <ChevronRight className="w-3 h-3 text-slate-400 group-hover:text-[#8E040D]" />
                        </button>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusCfg.badgeClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dotClass}`} />
                          <span>{statusCfg.label}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setInspectBatch(item);
                              setStudentSearchQuery('');
                            }}
                            className="p-1.5 rounded-lg text-blue-700 hover:text-blue-900 hover:bg-blue-50 border border-blue-200 transition-colors cursor-pointer"
                            title="View Enrolled Students"
                          >
                            <Users className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenEditModal(item)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                            title="Edit Batch"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmBatch(item)}
                            className="p-1.5 rounded-lg text-red-600 hover:text-red-800 hover:bg-red-50 border border-red-200 transition-colors cursor-pointer"
                            title="Delete Batch"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBatches.map((item) => {
            const deptShort =
              typeof item.departmentId === 'object' && item.departmentId !== null
                ? item.departmentId.shortCode
                : 'N/A';

            const statusKey = (item.status || 'ACTIVE').toUpperCase() as BatchStatus;
            const statusCfg =
              BATCH_STATUS_CONFIG[statusKey] || BATCH_STATUS_CONFIG.ACTIVE;

            return (
              <div
                key={item.uniqueDisplayKey}
                className="bg-white border border-slate-200 border-l-4 border-l-[#8E040D] rounded-xl p-4 shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                        Batch {item.batchCode}
                      </span>
                      <span className="ml-2 font-bold text-[#8E040D] text-xs font-mono">
                        [{deptShort}]
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusCfg.badgeClass}`}
                    >
                      {statusCfg.label}
                    </span>
                  </div>

                  <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-blue-800 border border-blue-200 text-xs font-bold">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    <span>{getSemesterLabel(item.currentSemester)}</span>
                  </div>

                  <div className="mt-3 text-xs text-slate-600 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-700">Section:</span>
                      <span className="w-5 h-5 flex items-center justify-center bg-slate-100 border border-slate-300 text-slate-900 font-mono font-bold text-xs rounded">
                        {item.displaySection || 'A'}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setInspectBatch(item);
                        setStudentSearchQuery('');
                      }}
                      className="font-mono font-bold text-slate-800 hover:text-[#8E040D] flex items-center gap-1 text-xs cursor-pointer"
                    >
                      <Users className="w-3 h-3 text-slate-400" />
                      <span>{item.studentCount ?? 0}</span>
                      <span className="text-[11px] font-normal text-slate-500">students</span>
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      setInspectBatch(item);
                      setStudentSearchQuery('');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                  >
                    <span>View Students</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEditModal(item)}
                      className="px-2.5 py-1 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteConfirmBatch(item)}
                      className="px-2.5 py-1 border border-red-200 text-red-700 rounded-lg text-xs font-semibold hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─── Drawer / Modal: Enrolled Students for Batch ──────────────────────── */}
      {inspectBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] flex flex-col animate-in zoom-in-95">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-200 text-[#8E040D] flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      Enrolled Students: Batch {inspectBatch.batchCode}
                    </h2>
                    <span className="font-bold text-[#8E040D] bg-red-50 border border-red-100 px-2 py-0.5 rounded text-[11px] font-mono">
                      {inspectBatchDeptCode}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {getSemesterLabel(inspectBatch.currentSemester)} • Section:{' '}
                    {inspectBatch.displaySection || inspectBatch.sections?.[0] || 'A'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    navigate(`/admin/students`);
                  }}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  title="Open Admin Students Roster"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Admin Students Roster</span>
                </button>

                <button
                  onClick={() => setInspectBatch(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search within batch students */}
            <div className="pt-3 pb-2 shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={studentSearchQuery}
                  onChange={(e) => setStudentSearchQuery(e.target.value)}
                  placeholder="Search students by name, ID, email, blood group..."
                  className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#8E040D] focus:border-[#8E040D]"
                />
              </div>
            </div>

            {/* Students Table */}
            <div className="flex-1 overflow-y-auto mt-2 border border-slate-200 rounded-xl">
              {isBatchStudentsLoading ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  <RefreshCw className="w-5 h-5 text-[#8E040D] animate-spin mx-auto mb-2" />
                  Loading students from MongoDB Atlas...
                </div>
              ) : filteredEnrolledStudents.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  <Users className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
                  <div className="font-semibold text-slate-700">No students enrolled in Batch {inspectBatch.batchCode} yet.</div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Register students to Batch {inspectBatch.batchCode} from the Students Roster.
                  </div>
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">Student</th>
                      <th className="py-2.5 px-3">Student ID</th>
                      <th className="py-2.5 px-3">Section</th>
                      <th className="py-2.5 px-3">Blood Group</th>
                      <th className="py-2.5 px-3">Semester</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredEnrolledStudents.map((stu: any) => (
                      <tr key={stu._id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-slate-900">{stu.userId?.name || 'Student'}</div>
                          <div className="text-[11px] text-slate-500">{stu.userId?.email}</div>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                          {stu.studentId}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                          <span className="w-5 h-5 flex items-center justify-center bg-slate-100 border border-slate-200 rounded text-[11px]">
                            {stu.currentSection || 'A'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-red-700">
                          {stu.bloodGroup || '-'}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-700">
                          {stu.currentSemester ? getSemesterLabel(stu.currentSemester) : '-'}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              stu.userId?.status === 'ACTIVE'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            {stu.userId?.status || 'ACTIVE'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between mt-3 shrink-0">
              <span className="text-xs text-slate-500 font-medium">
                Total {filteredEnrolledStudents.length} student(s) displayed
              </span>
              <button
                onClick={() => setInspectBatch(null)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Confirmation Modal ──────────────────────────────────────── */}
      {deleteConfirmBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in zoom-in-95">
            <div className="w-10 h-10 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mb-3">
              <Trash2 className="w-5 h-5 text-red-600" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Confirm Delete Batch {deleteConfirmBatch.batchCode} (Section {deleteConfirmBatch.displaySection})?
            </h3>
            <div className="text-xs text-slate-600 mt-2 leading-relaxed">
              Are you sure you want to delete{' '}
              <span className="font-bold text-slate-800">
                Batch {deleteConfirmBatch.batchCode} (Section {deleteConfirmBatch.displaySection})
              </span>?
              {deleteConfirmBatch.studentCount && deleteConfirmBatch.studentCount > 0 ? (
                <span className="block text-red-600 font-semibold mt-1">
                  Note: This batch has {deleteConfirmBatch.studentCount} enrolled student(s).
                </span>
              ) : null}
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => setDeleteConfirmBatch(null)}
                disabled={isDeleting}
                className="px-3.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-3.5 py-1.5 bg-[#8E040D] hover:bg-[#72030A] text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {isDeleting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                <span>Delete Batch</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Add / Edit Batch Modal ─────────────────────────────────────────── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-50 text-[#8E040D] flex items-center justify-center font-bold">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {editingItem ? `Edit Batch ${editingItem.batchCode}` : 'Register New Batch'}
                  </h2>
                  <div className="text-[11px] text-slate-500 font-mono">
                    Department: {formDeptCode}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              {/* Department Dropdown */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Department *
                </label>
                <select
                  required
                  value={formDeptCode}
                  onChange={(e) => setFormDeptCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#8E040D] focus:border-[#8E040D] bg-white font-bold text-[#8E040D] cursor-pointer"
                >
                  {liveDepartments.map((d) => (
                    <option key={d._id} value={d.shortCode}>
                      {d.shortCode} - {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Batch Code / Number Only */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Batch Number / Code *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-xs">
                    Batch
                  </span>
                  <input
                    type="text"
                    required
                    value={formBatchCode}
                    onChange={(e) => setFormBatchCode(e.target.value)}
                    placeholder="18"
                    className="w-full pl-16 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#8E040D] focus:border-[#8E040D] font-mono font-bold text-slate-900"
                  />
                </div>
              </div>

              {/* Current Semester: Dropdown 1st to 12th Semester */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Current Semester *
                </label>
                <select
                  required
                  value={formCurrentSemester}
                  onChange={(e) => setFormCurrentSemester(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#8E040D] focus:border-[#8E040D] bg-white font-semibold text-slate-900 cursor-pointer"
                >
                  {SEMESTER_OPTIONS.map((sem) => (
                    <option key={sem.value} value={sem.value}>
                      {sem.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Section: Single Select (A, B, C, D) */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Select Section * <span className="text-slate-400 font-normal">(Select one)</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {AVAILABLE_SECTIONS.map((sec) => {
                    const isSelected = formSection === sec;
                    return (
                      <button
                        type="button"
                        key={sec}
                        onClick={() => setFormSection(sec)}
                        className={`h-10 rounded-xl flex items-center justify-center gap-1.5 font-bold text-xs transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-[#8E040D] text-white border-[#8E040D] shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        <span>Section {sec}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status: Active, Inactive, Graduated */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Batch Status *
                </label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as BatchStatus)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#8E040D] focus:border-[#8E040D] bg-white font-medium cursor-pointer"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="GRADUATED">Graduated</option>
                </select>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="px-4 py-2 bg-[#8E040D] hover:bg-[#72030A] text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  {isCreating || isUpdating ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : null}
                  <span>{editingItem ? 'Save Changes' : 'Register Batch'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentralAdminBatchesPage;
